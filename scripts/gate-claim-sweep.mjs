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
 * KNOWN LIMITS: a tally is recognised by shape ("8/8", "ALL 45 CHECKS PASS", "45 checks
 * passed"). Words ("all checks pass") and "both gates green" are not counted. A date or ratio
 * written as N/M with N <= M and M >= 4 reads as a tally.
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

/** The tally a message claims: { bucket, claims: [text], suite: {passed,total}|null } */
export function classify(message) {
  // A claim can wrap across lines, so match on one normalised line.
  const text = message.replace(/\s+/g, ' ').replace(/`/g, '');
  const claims = [];
  let suite = null;
  // Full suite, most specific first. Each match is blanked so it is not counted again as B.
  let rest = text;
  const take = (re, read) => {
    rest = rest.replace(re, (m, ...g) => {
      claims.push(m.trim());
      suite ??= read(g.map(Number));
      return ' | ';
    });
  };
  take(/\bALL (\d+) (?:REGISTERED )?CHECKS PASS(?:ED)?\b/gi, ([n]) => ({ passed: n, total: n }));
  take(/\b(\d+)\/(\d+) CHECK\(S\) FAILED\b/gi, ([x, n]) => ({ passed: n - x, total: n }));
  // "verify 45/45", "verify = 44/44", "npm run verify → 37/38", "npm run verify: 39/40".
  take(/\b(?:npm run )?verify\b(?!:)[ :=]*(?:(?:->|→|=>|[-–—])\s*)?(\d+)\/(\d+)(?!\d)(?: (?:checks )?(?:PASS(?:ED)?|green))?/gi,
    ([a, b]) => ({ passed: a, total: b }));
  take(/\b(?:npm run )?verify:\s*(\d+)\/(\d+)(?!\d)/gi, ([a, b]) => ({ passed: a, total: b }));
  const full = claims.length;
  for (const m of rest.matchAll(/(?<![\w./-])(\d+)\/(\d+)(?![\d/]|\.\d|-\d)/g)) {
    const [, a, b] = m.map(Number);
    if (a <= b && b >= 4) claims.push(m[0]);
  }
  for (const m of rest.matchAll(/\b(\d+) (?:registered )?checks (?:all )?pass(?:ed)?\b/gi)) claims.push(m[0]);
  return { bucket: full ? 'A' : claims.length ? 'B' : 'C', claims, suite };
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
    if (fail) return { passed: fail[2] - fail[1], total: +fail[2], exit: run.status };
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
  if (rerun && r.suite) {
    const m = measure(c.sha);
    if (m.why) measured = m.why;
    else {
      measured = `${m.passed}/${m.total}`;
      verdict = m.passed === r.suite.passed && m.total === r.suite.total ? 'TRUE' : 'FALSE';
      if (verdict === 'FALSE') falseClaims++;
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
