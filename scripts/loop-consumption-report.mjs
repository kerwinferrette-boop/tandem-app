#!/usr/bin/env node
// loop-consumption-report.mjs — what LANDED on main, which tracker rows each landing cites, and
// (given a dated snapshot of authored rows) which authored rows were cited and which were not.
//
// ORIGIN (BUG-224, authorized by Kerwin 2026-10-02, Decision Queue card loop_throughput =
// file_it_as_its_own_row). BUG-85/108/109 carried authored Claude Code Prompts for weeks while every
// tracker sweep called them "stalls needing a loop cycle". Nothing measured whether the 9am loop
// was reaching authored work at all. This script is that measurement, read-only, and nothing else.
//
// WHAT GIT CAN AND CANNOT TELL YOU (said first, because it bounds everything below):
//   - Git records OUTPUTS, not INVOCATIONS. A cycle that fired and produced nothing is
//     indistinguishable from a cycle that never fired. This script CANNOT measure "did the loop
//     run". It measures what landed on the ref and which ids each landing's messages cite.
//   - A landing's date is the COMMITTER date of the first-parent commit that brought it onto the
//     ref (a merge's date for everything the merge introduced). Git does not record push time: a
//     rebase rewrites the committer date, and a fast-forward push of old local commits lands later
//     than its date says. Days are UTC calendar days.
//   - "Cited" is not "resolved". A commit that says "Related: BUG-129" cites BUG-129. Each picked
//     row says whether the citation is in a commit SUBJECT or only in a BODY, so a reader can
//     weigh it. A citation inside a git revert landing (subject starts `Revert "`) is listed as a revert and
//     never counts as picked; a subject like "Revert to the old flow" is NOT a revert.
//   - The tracker is not in the repo. The authored-and-available set comes from an INPUT FILE
//     produced by a human or an already-authorized task. This script never reads or writes Notion
//     or Supabase, and has no network access.
//   - No throughput target, SLA or "healthy" number is defined here, because none is cited. The
//     report prints the measurement; what is acceptable is Kerwin's call.
//
// CITED IDS. BUG-n and EPIC-n (tracker rows, joinable), SC-n and Dn (self-corrections and doctrine
// invariants, reported separately: they are never tracker rows, so they can never be "authored").
// Leading zeros are normalised (BUG-018 = BUG-18, EPIC-031 = EPIC-31); an EPIC letter suffix is kept
// (EPIC-8a is not EPIC-8); a BUG letter suffix folds into its row (BUG-119b cites BUG-119: Bug IDs are
// integers); a hyphenated word tail is dropped (EPIC-27-WAVE cites EPIC-27). Slash shorthand expands (BUG-59/60 cites BUG-59 and BUG-60), as does a
// comma list WITHOUT spaces (BUG-273,274,275). KNOWN LIMITS, not covered: a comma-SPACE list
// ("BUG-277, 288" is indistinguishable from "BUG-16, 2026" by syntax, so the second number is not
// read), lowercase or spaced spellings (bug290 in a branch name, "Bug 12"), and ids written only in
// a PR title that no commit carries.
//
// AGE OF THE NEVER-PICKED SET, labelled by construction (BUG-224 step 4):
//   EXACT  — measured from the row's Status Changed On, as recorded in the input, to the window's
//            end. Caveat carried from BUG-225 (2026-10-03): that property was reset on nine rows
//            whose Status did not change, which makes an old row look new, so an EXACT age can
//            UNDERSTATE the true wait. A row the input marks status_changed_on_reset_suspected is
//            therefore printed as FLOOR, never EXACT.
//   FLOOR  — Status Changed On is empty (measured from Date Reported instead), or it is marked as
//            reset-suspected. Always printed with the word FLOOR and ">=", never as a bare figure.
//
// INPUT FILE (optional, JSON):
//   { "as_of": "YYYY-MM-DD",                 // the date the authored set was read
//     "until": "YYYY-MM-DD",                 // optional; window end; default = the ref tip's UTC day
//     "source": "free text: who produced this snapshot and how",
//     "rows": [ { "id": "BUG-85", "prompt_length": 3880, "date_reported": "YYYY-MM-DD",
//                 "status_changed_on": "YYYY-MM-DD" | null,
//                 "status_changed_on_reset_suspected": true | false (optional),
//                 "unavailable_from": "YYYY-MM-DD" (optional: the row left the authored-and-available set,
//                                    e.g. closed by a ruling with no citing landing; its age stops there) } ] }
//   The join window is [as_of, until], inclusive, by landing day. Every malformed field fails the
//   run (exit 1) with the reason; nothing is guessed or defaulted except as stated here.
//
// FAIL CLOSED. A shallow clone exits 2 (its history is cut, so landings and dates before the cut are
// unknowable — fix: `git fetch --unshallow`, or `fetch-depth: 0` in CI). Git output that does not
// parse to the validated record shape, or whose record count disagrees with `git rev-list --count`,
// exits 1. The self-test fails if fewer assertions ran than it declares.
//
// Usage:
//   node scripts/loop-consumption-report.mjs [--ref origin/main] [--repo DIR] [--authored FILE]
//        [--since YYYY-MM-DD] [--until YYYY-MM-DD] [--json]
//   node scripts/loop-consumption-report.mjs --self-test     (synthetic repo; no network, no Notion)

import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const SELF = fileURLToPath(import.meta.url);
const scriptsDir = dirname(SELF);

class InputError extends Error {}
class ShallowError extends Error {}

// ── ids ─────────────────────────────────────────────────────────────────────────────────────────
const TRACKER_RE = /\b(BUG|EPIC)-(\d+)([a-z]?)((?:[/,]\d+[a-z]?)*)(?!\w)/g;
const OTHER_RE = /\b(SC-\d+|D\d+[a-z]?)(?!\w)/g;

function normTracker(kind, digits, suffix) {
  const n = String(parseInt(digits, 10));
  return kind === 'EPIC' ? `EPIC-${n}${suffix}` : `BUG-${n}`;
}
function normOther(tok) {
  if (tok.startsWith('SC-')) return `SC-${parseInt(tok.slice(3), 10)}`;
  const m = /^D(\d+)([a-z]?)$/.exec(tok);
  return `D${parseInt(m[1], 10)}${m[2]}`;
}
export function citedIds(text) {
  const tracker = new Set();
  const other = new Set();
  for (const m of text.matchAll(TRACKER_RE)) {
    tracker.add(normTracker(m[1], m[2], m[3]));
    if (m[4]) for (const part of m[4].split(/[/,]/).filter(Boolean)) {
      const p = /^(\d+)([a-z]?)$/.exec(part);
      tracker.add(normTracker(m[1], p[1], p[2]));
    }
  }
  for (const m of text.matchAll(OTHER_RE)) other.add(normOther(m[1]));
  return { tracker, other };
}

// ── git ─────────────────────────────────────────────────────────────────────────────────────────
function git(repo, args, env) {
  return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env: env || process.env });
}

const SHA = /^[0-9a-f]{40}$/;
// Parse `git log --format=%H%x1f%P%x1f%cI%x1f%B%x1e`. Every record must validate; anything else throws.
export function parseLog(raw) {
  const records = raw.split('\x1e').map(r => r.replace(/^\n/, '')).filter(r => r.length > 0);
  return records.map((rec, i) => {
    const f = rec.split('\x1f');
    if (f.length !== 4) throw new Error(`git log record ${i}: expected 4 fields, got ${f.length}`);
    const [sha, parentsRaw, date, body] = f;
    if (!SHA.test(sha)) throw new Error(`git log record ${i}: bad sha ${JSON.stringify(sha)}`);
    const parents = parentsRaw === '' ? [] : parentsRaw.split(' ');
    for (const p of parents) if (!SHA.test(p)) throw new Error(`git log record ${i}: bad parent ${JSON.stringify(p)}`);
    const t = Date.parse(date);
    if (!/^\d{4}-\d\d-\d\dT/.test(date) || Number.isNaN(t)) throw new Error(`git log record ${i}: bad date ${JSON.stringify(date)}`);
    return { sha, parents, date, day: new Date(t).toISOString().slice(0, 10), body: body.replace(/\n+$/, '') };
  });
}

export function readHistory(repo, ref) {
  let shallowOut;
  try { shallowOut = git(repo, ['rev-parse', '--is-shallow-repository']).trim(); }
  catch (e) { throw new ShallowError(`could not determine whether ${repo} is shallow (${e.message.split('\n')[0]}); refusing rather than assuming full history`); }
  if (shallowOut !== 'false') throw new ShallowError(`${repo} is a SHALLOW clone (is-shallow-repository = ${JSON.stringify(shallowOut)}): history before the cut is missing, so landings and dates are unknowable. Fix: git fetch --unshallow (CI: actions/checkout fetch-depth: 0).`);
  const tip = git(repo, ['rev-parse', '--verify', `${ref}^{commit}`]).trim();
  const commits = parseLog(git(repo, ['log', '--format=%H%x1f%P%x1f%cI%x1f%B%x1e', tip]));
  const count = parseInt(git(repo, ['rev-list', '--count', tip]).trim(), 10);
  if (!(count > 0) || commits.length !== count) throw new Error(`parsed ${commits.length} commits but git rev-list --count says ${count}; refusing a partial read`);
  const firstParent = git(repo, ['rev-list', '--first-parent', tip]).trim().split('\n');
  for (const s of firstParent) if (!SHA.test(s)) throw new Error(`bad first-parent sha ${JSON.stringify(s)}`);
  return { tip, commits, firstParent };
}

// Each first-parent commit is one LANDING; it carries every commit it introduced onto the ref
// (itself, plus a merge's side-branch commits not already reachable from earlier landings).
export function landings({ commits, firstParent }) {
  const bySha = new Map(commits.map(c => [c.sha, c]));
  const seen = new Set();
  const out = [];
  for (const sha of [...firstParent].reverse()) {
    const introduced = [];
    const stack = [sha];
    while (stack.length) {
      const s = stack.pop();
      if (seen.has(s)) continue;
      const c = bySha.get(s);
      if (!c) throw new Error(`commit ${s} reachable but not in the parsed log`);
      seen.add(s);
      introduced.push(c);
      for (const p of c.parents) stack.push(p);
    }
    const head = bySha.get(sha);
    const tracker = new Set(), other = new Set(), subjectTracker = new Set();
    for (const c of introduced) {
      const ids = citedIds(c.body);
      ids.tracker.forEach(x => tracker.add(x));
      ids.other.forEach(x => other.add(x));
      citedIds(c.body.split('\n')[0]).tracker.forEach(x => subjectTracker.add(x));
    }
    out.push({
      sha, day: head.day, subject: head.body.split('\n')[0], introduced: introduced.length,
      revert: /^Revert "/.test(head.body.split('\n')[0]),
      tracker: [...tracker].sort(idSort), subjectTracker: [...subjectTracker].sort(idSort), other: [...other].sort(idSort),
    });
  }
  return out;
}

function idSort(a, b) {
  const ka = /^([A-Z]+)-?(\d+)(.*)$/.exec(a), kb = /^([A-Z]+)-?(\d+)(.*)$/.exec(b);
  if (!ka || !kb) return a < b ? -1 : a > b ? 1 : 0;
  return ka[1].localeCompare(kb[1]) || (+ka[2] - +kb[2]) || ka[3].localeCompare(kb[3]);
}

// ── authored input ──────────────────────────────────────────────────────────────────────────────
const DAY = /^\d{4}-\d\d-\d\d$/;
function isDay(s) { return typeof s === 'string' && DAY.test(s) && new Date(`${s}T00:00:00Z`).toISOString().slice(0, 10) === s; }
function dayDiff(from, to) { return Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86400000); }

export function validateAuthored(doc) {
  const bad = m => { throw new InputError(`authored input: ${m}`); };
  if (!doc || typeof doc !== 'object' || Array.isArray(doc)) bad('top level must be an object');
  if (!isDay(doc.as_of)) bad(`as_of must be a YYYY-MM-DD date, got ${JSON.stringify(doc.as_of)}`);
  if (doc.until !== undefined && !isDay(doc.until)) bad(`until must be a YYYY-MM-DD date, got ${JSON.stringify(doc.until)}`);
  if (!Array.isArray(doc.rows) || doc.rows.length === 0) bad('rows must be a non-empty array');
  const ids = new Set();
  doc.rows.forEach((r, i) => {
    const at = `rows[${i}]`;
    const known = new Set(['id', 'prompt_length', 'date_reported', 'status_changed_on', 'status_changed_on_reset_suspected', 'unavailable_from', 'note']);
    for (const k of Object.keys(r || {})) if (!known.has(k)) bad(`${at}: unknown field ${JSON.stringify(k)}`);
    if (typeof r.id !== 'string' || !/^(BUG|EPIC)-\d+[a-z]?$/.test(r.id)) bad(`${at}: id must look like BUG-12 or EPIC-8a, got ${JSON.stringify(r.id)}`);
    const m = /^(BUG|EPIC)-(\d+)([a-z]?)$/.exec(r.id);
    const id = normTracker(m[1], m[2], m[3]);
    if (ids.has(id)) bad(`${at}: duplicate id ${id}`);
    ids.add(id);
    if (!Number.isInteger(r.prompt_length) || r.prompt_length <= 0) bad(`${at} (${id}): prompt_length must be a positive integer — a row with an empty prompt is not authored`);
    if (!isDay(r.date_reported)) bad(`${at} (${id}): date_reported must be YYYY-MM-DD`);
    if (!('status_changed_on' in r)) bad(`${at} (${id}): status_changed_on must be present (null when the property is empty)`);
    if (r.status_changed_on !== null && !isDay(r.status_changed_on)) bad(`${at} (${id}): status_changed_on must be YYYY-MM-DD or null`);
    if (r.status_changed_on_reset_suspected !== undefined && typeof r.status_changed_on_reset_suspected !== 'boolean') bad(`${at} (${id}): status_changed_on_reset_suspected must be boolean`);
    if (r.unavailable_from !== undefined && (!isDay(r.unavailable_from) || r.unavailable_from < doc.as_of)) bad(`${at} (${id}): unavailable_from must be a YYYY-MM-DD date on or after as_of`);
    if (r.date_reported > doc.as_of) bad(`${at} (${id}): date_reported ${r.date_reported} is after as_of ${doc.as_of}`);
    if (r.status_changed_on && r.status_changed_on > doc.as_of) bad(`${at} (${id}): status_changed_on ${r.status_changed_on} is after as_of ${doc.as_of}`);
  });
  return doc;
}

export function age(row, until) {
  // A row that stopped being authored-and-available inside the window (closed by a ruling with no
  // citing landing, prompt withdrawn) stopped waiting then, not at the window's end.
  const to = row.unavailable_from && row.unavailable_from < until ? row.unavailable_from : until;
  const stop = to === until ? {} : { to_date: to, to: 'unavailable_from' };
  if (row.status_changed_on && !row.status_changed_on_reset_suspected) {
    return { basis: 'EXACT', days: dayDiff(row.status_changed_on, to), from: 'status_changed_on', from_date: row.status_changed_on, ...stop };
  }
  if (row.status_changed_on) {
    return { basis: 'FLOOR', days: dayDiff(row.status_changed_on, to), from: 'status_changed_on (reset suspected, BUG-225)', from_date: row.status_changed_on, ...stop };
  }
  return { basis: 'FLOOR', days: dayDiff(row.date_reported, to), from: 'date_reported (Status Changed On empty)', from_date: row.date_reported, ...stop };
}

// ── the report ──────────────────────────────────────────────────────────────────────────────────
export function buildReport({ history, ref, authored, since, until }) {
  const all = landings(history);
  const tipDay = all[all.length - 1].day;
  const end = until || (authored && authored.until) || tipDay;
  const start = authored ? authored.as_of : (since || all[0].day);
  if (!isDay(end) || !isDay(start)) throw new InputError(`window bounds must be YYYY-MM-DD (got ${start}..${end})`);
  if (start > end) throw new InputError(`window start ${start} is after window end ${end}`);
  const win = all.filter(l => l.day >= start && l.day <= end);

  const perDay = {};
  for (const l of win) (perDay[l.day] ||= []).push(l);
  const days = Object.keys(perDay).sort().map(d => ({
    day: d, landings: perDay[d].length,
    commits: perDay[d].reduce((s, l) => s + l.introduced, 0),
    uncited: perDay[d].filter(l => l.tracker.length === 0 && l.other.length === 0).length,
  }));

  const cites = new Map(); // id -> { subject: bool, landings: [sha] } over NON-revert landings
  const reverts = [];
  const other = new Set();
  for (const l of win) {
    if (l.revert) { reverts.push({ sha: l.sha, day: l.day, subject: l.subject, cites: l.tracker }); continue; }
    l.other.forEach(x => other.add(x));
    for (const id of l.tracker) {
      const e = cites.get(id) || { subject: false, landings: [] };
      if (l.subjectTracker.includes(id)) e.subject = true;
      e.landings.push(l.sha);
      cites.set(id, e);
    }
  }

  const report = {
    ref, tip: history.tip, window: { start, end, basis: authored ? 'authored.as_of .. until' : (since ? '--since .. until' : 'first commit .. until') },
    totals: { landings: win.length, commits: win.reduce((s, l) => s + l.introduced, 0), uncited_landings: win.filter(l => l.tracker.length === 0 && l.other.length === 0).length, days_with_landings: days.length },
    per_day: days,
    uncited: win.filter(l => l.tracker.length === 0 && l.other.length === 0).map(l => ({ sha: l.sha, day: l.day, subject: l.subject })),
    cited_tracker_ids: [...cites.keys()].sort(idSort),
    other_cited_ids: [...other].sort(idSort),
    reverts,
  };

  if (authored) {
    const rows = authored.rows.map(r => {
      const m = /^(BUG|EPIC)-(\d+)([a-z]?)$/.exec(r.id);
      return { ...r, id: normTracker(m[1], m[2], m[3]) };
    });
    const authoredIds = new Set(rows.map(r => r.id));
    report.authored = { as_of: authored.as_of, source: authored.source || null, rows: rows.length };
    report.picked = rows.filter(r => cites.has(r.id)).map(r => ({ id: r.id, via: cites.get(r.id).subject ? 'subject' : 'body', landings: cites.get(r.id).landings.length, first_landing: cites.get(r.id).landings[0] })).sort((a, b) => idSort(a.id, b.id));
    report.never_picked = rows.filter(r => !cites.has(r.id)).map(r => ({ id: r.id, prompt_length: r.prompt_length, age: age(r, end) })).sort((a, b) => idSort(a.id, b.id));
    report.landed_not_authored = [...cites.keys()].filter(id => !authoredIds.has(id)).sort(idSort);
  }
  return report;
}

export function renderText(r) {
  const L = [];
  L.push(`LOOP CONSUMPTION REPORT — ${r.ref} @ ${r.tip.slice(0, 7)}  window ${r.window.start} .. ${r.window.end} (UTC days, ${r.window.basis})`);
  L.push('What git shows: landings and the ids their messages cite. NOT shown: whether any loop cycle ran (git records outputs, not invocations). No throughput target is defined.');
  L.push(`Landings ${r.totals.landings} (commits ${r.totals.commits}) on ${r.totals.days_with_landings} day(s); landings citing no id: ${r.totals.uncited_landings}`);
  for (const d of r.per_day) L.push(`  ${d.day}  landings ${d.landings}  commits ${d.commits}  uncited ${d.uncited}`);
  L.push(`Tracker ids cited by non-revert landings (${r.cited_tracker_ids.length}): ${r.cited_tracker_ids.join(' ') || '(none)'}`);
  L.push(`Other ids cited, never tracker rows (${r.other_cited_ids.length}): ${r.other_cited_ids.join(' ') || '(none)'}`);
  if (r.reverts.length) L.push(`Revert landings (citations NOT counted as picked): ${r.reverts.map(x => `${x.sha.slice(0, 7)} [${x.cites.join(' ')}]`).join('; ')}`);
  L.push(`Uncited landings (${r.uncited.length}):`);
  for (const u of r.uncited) L.push(`  ${u.day} ${u.sha.slice(0, 7)} ${u.subject}`);
  if (r.authored) {
    L.push(`Authored-and-available snapshot: as_of ${r.authored.as_of}, ${r.authored.rows} row(s)${r.authored.source ? ` — source: ${r.authored.source}` : ''}`);
    L.push(`PICKED (cited by a non-revert landing in the window; cited is not resolved) ${r.picked.length}: ${r.picked.map(p => `${p.id}(${p.via})`).join(' ') || '(none)'}`);
    L.push(`AUTHORED, NEVER PICKED ${r.never_picked.length}:`);
    for (const n of r.never_picked) {
      const a = n.age;
      const stopped = a.to_date ? `, until it stopped being available ${a.to_date}` : '';
      L.push(a.basis === 'EXACT'
        ? `  ${n.id}  ${a.days} days EXACT, from Status Changed On ${a.from_date}${stopped} (BUG-225: that property has been reset forward on rows whose Status did not change; if so, this understates)`
        : `  ${n.id}  >= ${a.days} days FLOOR, from ${a.from} ${a.from_date}${stopped}`);
    }
    L.push(`LANDED, NOT AUTHORED ${r.landed_not_authored.length}: ${r.landed_not_authored.join(' ') || '(none)'}`);
  }
  return L.join('\n');
}

// ── CLI ─────────────────────────────────────────────────────────────────────────────────────────
function parseArgs(argv) {
  const o = { ref: 'origin/main', repo: process.cwd(), json: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const val = () => { if (i + 1 >= argv.length) throw new InputError(`${a} needs a value`); return argv[++i]; };
    if (a === '--ref') o.ref = val();
    else if (a === '--repo') o.repo = val();
    else if (a === '--authored') o.authored = val();
    else if (a === '--since') o.since = val();
    else if (a === '--until') o.until = val();
    else if (a === '--json') o.json = true;
    else if (a === '--self-test') o.selfTest = true;
    else if (a === '--fixture') o.fixture = val();
    else throw new InputError(`unknown argument ${a}`);
  }
  for (const k of ['since', 'until']) if (o[k] !== undefined && !isDay(o[k])) throw new InputError(`--${k} must be YYYY-MM-DD`);
  return o;
}

function main(argv) {
  const o = parseArgs(argv);
  if (o.selfTest) return selfTest(o.fixture || join(scriptsDir, 'fixtures', 'loop-consumption-selftest.json'));
  let authored = null;
  if (o.authored) {
    let doc;
    try { doc = JSON.parse(readFileSync(o.authored, 'utf8')); } catch (e) { throw new InputError(`cannot read authored input ${o.authored}: ${e.message}`); }
    authored = validateAuthored(doc);
    if (o.since) throw new InputError('--since conflicts with --authored (the window starts at the input\'s as_of)');
  }
  const history = readHistory(o.repo, o.ref);
  const report = buildReport({ history, ref: o.ref, authored, since: o.since, until: o.until });
  process.stdout.write((o.json ? JSON.stringify(report, null, 2) : renderText(report)) + '\n');
  return 0;
}

// ── self-test (synthetic repo, known answer) ────────────────────────────────────────────────────
function selfTest(fixturePath) {
  const fx = JSON.parse(readFileSync(fixturePath, 'utf8'));
  const tmp = mkdtempSync(join(tmpdir(), 'loop-consumption-'));
  const repo = join(tmp, 'repo');
  const env = { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1', GIT_AUTHOR_NAME: 'fixture', GIT_AUTHOR_EMAIL: 'fixture@example.invalid', GIT_COMMITTER_NAME: 'fixture', GIT_COMMITTER_EMAIL: 'fixture@example.invalid' };
  const g = (args, extra = {}) => execFileSync('git', ['-C', repo, '-c', 'commit.gpgsign=false', ...args], { encoding: 'utf8', env: { ...env, ...extra } });
  const results = [];
  const check = (name, ok, detail) => { results.push({ name, ok }); console.log(`  ${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `\n        ${detail}`}`); };
  try {
    execFileSync('git', ['init', '-q', repo], { env });
    g(['symbolic-ref', 'HEAD', 'refs/heads/main']);
    for (const step of fx.history) {
      const dates = { GIT_AUTHOR_DATE: step.date, GIT_COMMITTER_DATE: step.date };
      if (step.op === 'commit') {
        if (step.branch) g(['checkout', '-q', step.branch]);
        g(['commit', '-q', '--allow-empty', '-m', step.message], dates);
        if (step.branch) g(['checkout', '-q', 'main']);
      } else if (step.op === 'branch') g(['branch', step.name]);
      else if (step.op === 'merge') g(['merge', '-q', '--no-ff', '-m', step.message, step.name], dates);
      else throw new Error(`fixture: unknown op ${step.op}`);
    }
    const authoredPath = join(tmp, 'authored.json');
    writeFileSync(authoredPath, JSON.stringify(fx.authored));
    const run = (args, cwdRepo = repo) => spawnSync(process.execPath, [SELF, '--repo', cwdRepo, '--ref', 'main', ...args], { encoding: 'utf8', env });

    const ok = run(['--authored', authoredPath, '--json']);
    let r = null;
    try { r = JSON.parse(ok.stdout); } catch { /* r stays null and every assertion below fails */ }
    const E = fx.expected;
    const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);
    const have = (path) => { try { return path(r); } catch { return undefined; } };
    if (ok.status !== 0 || !r) check('[T0] report runs on the synthetic repo and emits JSON', false, `exit ${ok.status}: ${ok.stderr.trim()}`);
    else check('[T0] report runs on the synthetic repo and emits JSON', true);
    const pick = have(x => x.picked.map(p => `${p.id}:${p.via}`));
    check('[T1] picked = authored rows cited by a non-revert landing in the window (merge-introduced commits dated by the merge, UTC days, slash shorthand), with subject/body', eq(pick, E.picked), `got ${JSON.stringify(pick)} want ${JSON.stringify(E.picked)}`);
    const never = have(x => x.never_picked.map(n => n.id));
    check('[T2] authored-never-picked set', eq(never, E.never_picked.map(n => n.id)), `got ${JSON.stringify(never)}`);
    const lna = have(x => x.landed_not_authored);
    check('[T3] landed-not-authored set (slash and no-space comma lists expanded, comma-space list not read, leading zeros normalised, EPIC suffix kept, BUG suffix and -WORD tail folded)', eq(lna, E.landed_not_authored), `got ${JSON.stringify(lna)}`);
    const ages = have(x => x.never_picked.map(n => `${n.id}:${n.age.basis}:${n.age.days}`));
    check('[T4] never-picked ages and EXACT/FLOOR basis (reset-suspected and empty Status Changed On are FLOOR)', eq(ages, E.never_picked.map(n => `${n.id}:${n.basis}:${n.days}`)), `got ${JSON.stringify(ages)}`);
    const text = run(['--authored', authoredPath]);
    const lines = text.stdout.split('\n');
    const textOk = text.status === 0 && E.never_picked.every(n => {
      const line = lines.find(l => l.trim().startsWith(`${n.id} `));
      if (!line) return false;
      return n.basis === 'FLOOR' ? (line.includes(`>= ${n.days} days FLOOR`) && !line.includes('EXACT')) : (line.includes(`${n.days} days EXACT`) && !line.includes('FLOOR') && !line.includes('>='));
    });
    check('[T5] text output: every FLOOR age printed as ">= N days FLOOR", every EXACT as "N days EXACT", never mixed', textOk, `exit ${text.status}; lines:\n${lines.filter(l => /^\s+(BUG|EPIC)-/.test(l)).join('\n')}`);
    const unc = have(x => x.uncited.map(u => u.subject));
    check('[T6] uncited landings are their own bucket', eq(unc, E.uncited), `got ${JSON.stringify(unc)}`);
    const per = have(x => x.per_day.map(d => `${d.day}:${d.landings}:${d.commits}:${d.uncited}`));
    check('[T7] per-day landings/commits/uncited, first-parent landing days, window bounds inclusive', eq(per, E.per_day), `got ${JSON.stringify(per)}`);
    const oth = have(x => x.other_cited_ids);
    check('[T8] SC/D ids reported separately, never joined', eq(oth, E.other_cited_ids), `got ${JSON.stringify(oth)}`);
    const rev = have(x => x.reverts.map(v => v.cites.join(',')));
    check('[T9] revert landings listed, their citations not counted', eq(rev, E.reverts), `got ${JSON.stringify(rev)}`);

    // [T10] shallow clone fails closed (SC-53: CI's checkout is shallow)
    const shallowDir = join(tmp, 'shallow');
    execFileSync('git', ['clone', '-q', '--depth', '1', '--branch', 'main', `file://${repo}`, shallowDir], { env });
    const sh = run(['--json'], shallowDir);
    check('[T10] a shallow clone exits 2 with the fix named and prints no report', sh.status === 2 && /SHALLOW/.test(sh.stderr) && /--unshallow/.test(sh.stderr) && sh.stdout.trim() === '', `exit ${sh.status}; stdout ${JSON.stringify(sh.stdout.slice(0, 120))}; stderr ${JSON.stringify(sh.stderr.slice(0, 200))}`);

    // [T11] malformed input fails closed, one case per validated field
    const badCases = fx.malformed_inputs;
    const badResults = badCases.map(bc => {
      const p = join(tmp, 'bad.json');
      writeFileSync(p, JSON.stringify(bc.doc));
      const b = run(['--authored', p, '--json']);
      return { why: bc.why, ok: b.status === 1 && b.stdout.trim() === '' && b.stderr.includes(bc.stderr_includes), status: b.status, err: b.stderr.trim().split('\n')[0] };
    });
    check(`[T11] malformed authored input exits 1 with no report (${badCases.length} cases)`, badCases.length > 0 && badResults.every(x => x.ok), JSON.stringify(badResults.filter(x => !x.ok)));

    // [T12] the git-log parser rejects records that are not the validated shape
    const goodSha = 'a'.repeat(40);
    const parserCases = [
      `${goodSha}\x1f\x1f2026-10-01T00:00:00Z\x1fmsg\x1e`.replace(goodSha, 'z'.repeat(40)),
      `${goodSha}\x1fnotasha\x1f2026-10-01T00:00:00Z\x1fmsg\x1e`,
      `${goodSha}\x1f\x1fyesterday\x1fmsg\x1e`,
      `${goodSha}\x1f\x1f2026-10-01T00:00:00Z\x1e`,
    ];
    const parserOk = parserCases.every(raw => { try { parseLog(raw); return false; } catch { return true; } })
      && (() => { try { return parseLog(`${goodSha}\x1f\x1f2026-10-01T00:00:00Z\x1fmsg\x1e`).length === 1; } catch { return false; } })();
    check('[T12] git-log parse fails closed on a bad sha, bad parent, bad date or missing field (and accepts a good record)', parserOk, 'a malformed record parsed, or the good one did not');
  } catch (e) {
    check('[T-setup] self-test fixture repo could be built', false, e.stack || e.message);
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
  const declared = 13; // T0..T12
  const failed = results.filter(x => !x.ok);
  if (results.length < declared) {
    console.error(`FAIL — only ${results.length} of ${declared} declared assertions ran; refusing to report a pass.`);
    return 1;
  }
  console.log(failed.length === 0 ? `loop-consumption self-test: all ${results.length} assertions pass` : `loop-consumption self-test: ${failed.length}/${results.length} FAILED`);
  return failed.length === 0 ? 0 : 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  try {
    process.exitCode = main(process.argv.slice(2));
  } catch (e) {
    if (e instanceof ShallowError) { console.error(`REFUSED — ${e.message}`); process.exitCode = 2; }
    else { console.error(`FAIL — ${e instanceof InputError ? '' : 'unexpected: '}${e.message}`); process.exitCode = 1; }
  }
}
