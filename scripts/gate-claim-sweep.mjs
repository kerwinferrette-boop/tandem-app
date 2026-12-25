#!/usr/bin/env node
/**
 * gate-claim-sweep.mjs — BUG-227. Do commit messages claim gate results, and are they true?
 *
 * Kerwin ruled 2026-10-05 that commit messages carry no gate counts (point at the artifact),
 * and 2026-10-08 that this covers EVERY tally. Nothing checked it. A linter would reject a
 * true claim and a false one alike, so this re-runs the suite at the claiming commit.
 *
 * Usage: node scripts/gate-claim-sweep.mjs [<rev-range>] [--since <date>] [--rerun]
 *   default: commits on HEAD since the ruling. --rerun checks out each full-suite claim in a
 *   throwaway worktree, runs `npm install` then `npm run verify`, and compares (minutes each).
 *
 * Buckets: A = full-suite `verify` tally, B = any other tally, C = none. A and B are violations.
 * Verdicts: TRUE / FALSE / NOT RE-RUN (B claims are never re-run: a message does not say
 * reliably which script a sub-tally came from).
 * Exit: 1 if a claim is measured FALSE or HEAD's own message carries a tally; 2 if the sweep
 * could not look (git failed, or a clone that stays shallow); else 0.
 *
 * NOT part of `npm run verify` (its guard is): a history-reading check would turn CI red on a
 * message nobody can amend, and CI's clone is shallow (SC-53).
 *
 * KNOWN LIMITS: a tally is recognised by shape ("8/8", "ALL 45 CHECKS PASS", "45 of 45
 * passed"); other phrasings are missed. Words with no number ("all checks pass") are not
 * counted. "ALL 94 PASS" not directly after "verify" is missed, "10 of 97 failed" is read as a
 * pass count (so it is never marked FALSE, only NOT RE-RUN), and a lone all-pass claim quoted
 * from another commit is judged against this one. A date or ratio written as N/M with N <= M and M >= 4 reads as a tally. FALSE
 * means the suite failed HERE against an all-pass claim: read the failed check names before
 * blaming the commit, since a machine without Chromium fails the browser checks.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const SINCE = '2026-10-05T14:22:43Z';
const args = process.argv.slice(2);
const rerun = args.includes('--rerun');
const sinceAt = args.indexOf('--since');
const since = sinceAt >= 0 ? args[sinceAt + 1] : SINCE;
const range = args.find((a, i) => !a.startsWith('--') && (sinceAt < 0 || i !== sinceAt + 1));

const git = (...a) => execFileSync('git', a, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'], maxBuffer: 1 << 26 }).trim();
const cannot = why => { console.log(`GATE CLAIM SWEEP — could not look: ${why}`); process.exit(2); };

/** The tally a message claims: { bucket, claims: [text], suites: [{passed,total}] } */
export function classify(message) {
  // A claim can wrap across lines, so match on one normalised line.
  const text = message.replace(/\s+/g, ' ').replace(/`/g, '');
  const claims = [];
  const suites = [];
  // Full suite, most specific first. Each match is blanked so it is not counted again as B.
  let rest = text;
  const take = (re, read) => {
    rest = rest.replace(re, (m, ...g) => {
      claims.push(m.trim());
      suites.push(read(g.map(Number)));
      return ' | ';
    });
  };
  const all = ([n]) => ({ passed: n, total: n });
  const of = ([a, b]) => ({ passed: a, total: b });
  const red = ([x, n]) => ({ passed: n - x, total: n });
  const V = String.raw`\b(?:npm run )?verify\b(?!:\w)(?: green)?[ :=(]*(?:(?:->|→|=>|[-–—])\s*)?`;
  take(/\bALL (\d+) (?:REGISTERED )?CHECKS PASS(?:ED)?\b/gi, all);
  take(/\b(\d+)\/(\d+) CHECK\(S\) FAILED\b/gi, red);
  take(new RegExp(V + String.raw`(\d+)\/(\d+) (?:checks )?(?:FAIL(?:ED)?|RED)\b`, 'gi'), red);
  take(new RegExp(V + String.raw`ALL (\d+) (?:checks )?(?:PASS(?:ED)?|green)`, 'gi'), all);
  // "verify 45/45", "verify = 44/44", "npm run verify → 37/38", "verify 97 of 97", "verify green (97/97)".
  take(new RegExp(V + String.raw`(\d+)(?:\/| of )(\d+)(?!\d)\)?(?: (?:checks )?(?:PASS(?:ED)?|green))?`, 'gi'), of);
  const full = claims.length;
  const word = String.raw`(?:PASS(?:ED)?|FAIL(?:ED)?|RED|green)`;
  const other = [
    new RegExp(String.raw`(?<![\w./-])\d+\/\d+ ${word}\b`, 'gi'),
    /\b\d+ of \d+ (?:checks )?(?:pass(?:ed)?|green)\b/gi,
    /\b\d+ (?:registered )?checks,? (?:all )?(?:pass(?:ed)?|green)\b/gi,
    /\b\d+ passed,? \d+ failed\b/gi,
  ];
  for (const re of other) rest = rest.replace(re, m => { claims.push(m); return ' | '; });
  for (const m of rest.matchAll(/(?<![\w./-])(\d+)\/(\d+)(?![\d/]|\.\d|-\d)/g)) {
    const [, a, b] = m.map(Number);
    if (a <= b && b >= 4) claims.push(m[0]);
  }
  return { bucket: full ? 'A' : claims.length ? 'B' : 'C', claims, suites };
}

/**
 * FALSE is only said of an all-pass claim. A red tally in a message is often a quote of an
 * earlier state ("at base 3/97 failed"), so a mismatch there proves nothing about this commit,
 * and two different suite tallies cannot both describe it.
 */
function judge(suites, m) {
  const distinct = [...new Set(suites.map(x => `${x.passed}/${x.total}`))];
  if (distinct.length !== 1) return 'NOT RE-RUN';
  const c = suites[0];
  if (m.passed === c.passed && m.total === c.total) return 'TRUE';
  return c.passed === c.total ? 'FALSE' : 'NOT RE-RUN';
}

/** Run the whole suite at a commit in a throwaway worktree. */
function measure(sha) {
  const dir = mkdtempSync(join(tmpdir(), 'gate-claim-'));
  const wt = join(dir, 'wt');
  try {
    git('worktree', 'add', '-q', '--detach', wt, sha);
    // npm install FIRST: several checks import a devDependency; a bare checkout is falsely red.
    const inst = spawnSync('npm', ['install', '--no-audit', '--no-fund'], { cwd: wt, encoding: 'utf8' });
    if (inst.status !== 0) return { why: 'npm install failed' };
    const run = spawnSync('npm', ['run', 'verify'], { cwd: wt, encoding: 'utf8', maxBuffer: 1 << 28 });
    const out = `${run.stdout}${run.stderr}`;
    const pass = out.match(/^ALL (\d+) CHECKS PASS/m);
    const fail = out.match(/^(\d+)\/(\d+) CHECK\(S\) FAILED/m);
    if (pass && run.status === 0) return { passed: +pass[1], total: +pass[1], exit: 0 };
    // Name what failed here: a red run can be this machine's fault (no browser), not the claim's.
    const failing = [...out.matchAll(/^\s+FAIL\s{2}(.{1,60})/gm)].map(x => x[1].trim()).slice(0, 5);
    if (fail) return { passed: fail[2] - fail[1], total: +fail[2], exit: run.status, failing };
    return { why: `no summary line (exit ${run.status})` };
  } catch (e) {
    return { why: String(e.message).split('\n')[0] };
  } finally {
    try { git('worktree', 'remove', '--force', wt); } catch { /* never added */ }
    rmSync(dir, { recursive: true, force: true });
  }
}

let commits, head;
try {
  if (git('rev-parse', '--is-shallow-repository') === 'true') {
    try { git('fetch', '-q', '--unshallow'); } catch { /* judged below */ }
    if (git('rev-parse', '--is-shallow-repository') === 'true') cannot('this clone is shallow and could not be deepened, so the range is incomplete');
  }
  head = git('rev-parse', 'HEAD');
  const log = git('log', '--format=%H%x1f%cs%x1f%B%x1e', ...(range ? [range] : [`--since=${since}`, 'HEAD']));
  commits = log.split('\x1e').map(r => r.trim()).filter(Boolean).map(r => {
    const [sha, date, message] = r.split('\x1f');
    return { sha, date, message: message || '' };
  });
} catch (e) {
  cannot(String(e.stderr || e.message).trim().split('\n')[0]);
}

const count = { A: 0, B: 0, C: 0 };
let falseClaims = 0;
const rows = [];
for (const c of commits) {
  const r = classify(c.message);
  count[r.bucket]++;
  if (r.bucket === 'C') continue;
  let measured = '-', verdict = 'NOT RE-RUN';
  if (rerun && r.suites.length) {
    const m = measure(c.sha);
    if (m.why) measured = m.why;
    else {
      measured = `${m.passed}/${m.total}`;
      verdict = judge(r.suites, m);
      if (verdict === 'FALSE') falseClaims++;
      if (m.failing?.length) measured += ` (failed here: ${m.failing.join('; ')})`;
    }
  }
  rows.push(`  ${c.sha.slice(0, 7)}  ${c.date}  ${r.bucket}  claimed: ${r.claims.join(', ')}  measured: ${measured}  ${verdict}`);
}

const headCommit = commits.find(c => c.sha === head);
const headBucket = headCommit ? classify(headCommit.message).bucket : classify(git('log', '-1', '--format=%B', head)).bucket;

console.log(`GATE CLAIM SWEEP (BUG-227) — ${range || `since ${since}`}`);
console.log(`  commits ${commits.length}: A (full-suite tally) ${count.A}, B (other tally) ${count.B}, C (none) ${count.C}`);
for (const row of rows) console.log(row);
if (headBucket !== 'C') console.log('  HEAD\'s own message carries a tally.');
if (falseClaims) console.log(`  ${falseClaims} claim(s) measured FALSE.`);
process.exit(falseClaims || headBucket !== 'C' ? 1 : 0);
