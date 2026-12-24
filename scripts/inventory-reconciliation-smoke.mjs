#!/usr/bin/env node
// ═══════════════════════════════════════════════════════
// inventory-reconciliation-smoke.mjs — BUG-108 (owner), covering BUG-161 and BUG-130.
//
// THE DEFECT. programs.js has MORE THAN ONE inventory of exercises and, before this gate,
// nothing reconciled them. EXERCISE_BANK is what the generator selects from and what
// bankIndexByName() (tandem.html) / bankEntryByName() (programs.js) resolve by EXACT name, plus the cardio links in CARDIO_MACHINES (D20
// recovery, D27 continuity, D31 variety, per-exercise set counts, muscle tags). The app ALSO
// prescribes from these hard-coded inventories, all covered here:
//   programs          getProgram()-local static library (male)
//   femalePrograms    getProgram()-local static library (female) — chosen by
//                     `const activePrograms = isFemale ? femalePrograms : programs;`
//   SUBSTITUTIONS     getProgram()-local pool, consumed by the dedupeConsecutiveDays backfill
//                     (NOT the injury path; that is getExerciseSubstitutes(), bank-drawn)
//   PRESS_ALTERNATES  getProgram()-local swap list for dedupePressingBuild5
//   build5_fallback   build5's inline hard-coded Shoulders + Arms day (`base4.shouldersArmsDay || {...}`)
//   TEMPLATES         buildDynamicProgram()-local slot templates (groups only, no names)
// The BUG-108 prompt named the first three + TEMPLATES; the independent verifier found the other two
// (2026-11-21) and they were added rather than left as a scope note. NOT covered: any exercise list
// in tandem.html (follow-up, stated so nobody reads this gate as covering it).
//
// HOW IT READS THEM (runtime values, not a text grep). They are function-LOCAL consts, unreachable
// from a vm context, so this script injects one capture statement into an in-memory copy of
// programs.js, asserts every anchor matched EXACTLY once (exit 2 with "update the anchor" if not),
// runs getProgram() and buildDynamicProgram() once each, and walks the captured objects. The build5
// fallback is an inline literal and is evaluated from its own source text. Nothing on disk changes.
//
// THE SETS (BUG-108 prompt, step 1):
//   (A) PRESCRIBED-BUT-UNBANKED — every exercise name in ANY of the four inventories that is
//       not an EXERCISE_BANK name, with a per-inventory hit count.
//   (D) LIBRARY DIVERGENCE — every exercise name in `programs` but not `femalePrograms`, or the
//       reverse. Reported both directions.
//   (B) BANKED-BUT-UNSELECTED and (C) TAG-REACHABLE-BUT-NEVER-RETURNED are deliberately NOT
//       re-derived here: scripts/selection-reachability-smoke.mjs already sweeps getProgram()
//       over the 1050-combo persona matrix x weeks 1-24 and ratchets the never-selected set,
//       and scripts/reachability-smoke.mjs asserts every bank entry is tag-reachable, so its
//       never-selected set IS set (C). A second sweep here would be a second home for the same
//       rule (CLAUDE.md "one rule, one home"). R6 below asserts that owner stays registered.
//   TEMPLATES carries slot `groups`, not exercise names; R5 asserts that stays true, so a
//       future name added to a template cannot slip past set (A) unseen.
//
// THE RATCHET (mirrors selection-reachability-smoke's S1/S2; fixture is the one home):
//   R1  (A) may not GROW: an unbanked name absent from the baseline fails.
//   R2  (A) stale: a baseline (A) name that is now banked or no longer prescribed fails —
//       ratchet it down with --write-baseline so the improvement is locked in.
//   R3  (D) may not grow / R3s (D) stale, same rules, per direction.
//   R4  every baseline entry carries a tracker row id and a one-line reason.
//   R4v BUG-280 VERDICT (2026-12-09). Every (D) entry filed under the sex-divergence row BUG-280 must
//       say whether that divergence is cited sex-specific programming, as structured fields, not prose:
//         verdict   'CITED' or 'UNCITED' (nothing else), and the reason must begin with that same word
//                   followed by a space, so the prose cannot open by claiming the opposite of the field
//                   (later words are not read);
//         cites     CITED: a non-empty list, every item a citation the script can check the shape of —
//                   'notion:<id>' where <id> is one of the Source-of-truth Notion docs listed in
//                   DOCTRINE.md, 'doi:10.<registrant>/<suffix>', 'pmid:<6-9 digits>', or 'repo:<path>' to
//                   a file that exists in the repo. A locator may follow: ' <text>' after a notion/doi/pmid
//                   token, ' §<text>' after a repo path (paths may contain spaces).
//                   UNCITED: absent or empty (an uncited entry that carries a citation contradicts itself);
//         searched  BOTH verdicts: what was checked, every item in the same token grammar, and it must contain at
//                   least one canonical Notion doc AND at least one doi:/pmid: item, i.e. SC-16's two
//                   steps (canonical sources, then live research) both on the record.
//       It checks token shape, that a notion: id is in DOCTRINE.md's list and that a repo: file exists, and no
//       more. It cannot open Notion or a DOI, so it cannot prove that a cited page says what the reason
//       claims; that stays a reviewer's job. Since 2026-12-14 (D) is empty (see R12), so R4v has no
//       entry to check; it stays so that any divergence re-admitted under BUG-280 must carry a verdict.
//       The 2026-12-09 verdicts themselves are in the fixture as of commit 1a89299.
//   R5  TEMPLATES slots carry no `name` field (see above).
//   R6  scripts/verify.mjs still registers selection-reachability-smoke.mjs (owner of B/C), on a
//       non-comment line, as a join(scriptsDir, ...) argument.
//   R7  anti-vacuity: each inventory yielded >= its committed floor of exercise objects, TEMPLATES
//       >= its floor of slots, the bank is non-empty; a MISSING floor fails (never defaults).
//   R8  fail-closed shape: every object with a string `name` in an inventory must have an `id` or a
//       `badge`; anything else fails instead of going uncounted (the first draft counted only
//       objects with `sets`/`r` and silently missed all 24 cardio entries — verifier, 2026-11-21).
//   R9  source cross-check: per inventory, named objects walked == `name:` keys in its source text.
//   R10 whole-file accounting: programs.js `name:` keys outside the bank, PHASES and the covered
//       inventories must equal the committed count (3 bank-derived sites at 2026-11-21).
//   R11 SAME NAME, SAME MUSCLE GROUP (BUG-280 follow-up, 2026-12-14). Every exercise object in the five
//       inventories above whose name is an EXERCISE_BANK name is resolved by the app through that name
//       (bankEntryByName, bankIndexByName, applyGoalVolume's set accounting, getExerciseSubstitutes;
//       ACCESSORY_FACTORS and the set/PR/note stores are keyed by the same text), so it must train what
//       that bank entry trains. Static objects carry no muscle data of their own; the
//       only signal is their why and cues, and this script does not read that text. It was read (first
//       by Claude, 2026-12-14) and recorded, per name, as the group the entries train and the
//       inventory:id entries that were read, in scripts/fixtures/static-library-trained-groups.json.
//       R11 fails when:
//         R11a  a banked name has no record there, or one of its entries is not listed (fail closed:
//               a new entry, even under an old name, has to be read before it is listed);
//         R11b  the record's `trains` is not one of the groups below;
//         R11c  the bank entry of that name has no PRIMARY muscle in that group (the defect it exists
//               for: three triceps kickbacks named 'Cable Kickback' resolved to the glute entry);
//         R11d  a record names an entry or a name that no longer exists (stale);
//         R11e  a primary muscle tag, on a bank entry R11 looks up, that maps to no group (fail closed).
//       Groups come from the bank's own primary tags by the same exact-or-'prefix_' rule groupsMatch
//       uses (so 'quad' never matches quadratus_lumborum); a cardio-category entry also counts as 'cardio'.
//       Limits, stated: it is only as good as the person's reading of the copy; it compares GROUPS, so a
//       head-level contradiction inside one group (a fly the copy calls sternal, the bank calls
//       clavicular) passes; and names not in the bank are set (A)'s business, not this rule's.
//   R12 SAME EXERCISE IN EVERY SLOT (BUG-280, Kerwin's ruling 2026-12-14: the women's backup library uses
//       the same lifts as the men's). Set (D) and R3 compare name SETS, so a reorder, a swap between days,
//       or a second copy of a name already in both libraries leaves them green. R12 compares SLOTS: both
//       libraries must have the same goals; femalePrograms must have every goal's [4] (the only day key
//       getProgram()'s fallback reads); and for every day key femalePrograms has, programs must have the
//       same number of days, blocks per day and exercises per block, and the same exercise name, exact
//       string, at every (day, block, position). Cardio entries are compared too. It compares NAMES only:
//       sets, reps, rest, load and copy may differ by sex (the ruling covers selection). Day keys only
//       `programs` has (fat_burn 3 and 5, which the fallback never reads) are printed, not failed.
//       Fails if it compared no slot (anti-vacuity).
//
// Regenerate ONLY with `node scripts/inventory-reconciliation-smoke.mjs --write-baseline`, and
// only when a set SHRANK. --write-baseline refuses to add an entry unless --allow-growth is
// also passed, and never invents a reason: new entries get reason 'UNREVIEWED' and fail R4
// until a human writes one. Never hand-edit to make it green. Set MEMBERSHIP changes only
// through --write-baseline; an entry's row, reason and R4v fields (verdict, cites, searched) are
// written by a human in the fixture, and --write-baseline carries every one of them forward.
//
// MUTATION RECORD (each assertion individually, every mutation shown to have LANDED) is in
// the commit body that introduced this file; R4v's is in the BUG-280 commit body (2026-12-09).
// ═══════════════════════════════════════════════════════
import vm from 'vm';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const here = fileURLToPath(import.meta.url);
const root = join(dirname(here), '..');
const PROGRAMS = process.env.INVENTORY_PROGRAMS_JS || join(root, 'programs.js');
const BASELINE = process.env.INVENTORY_BASELINE || join(root, 'scripts', 'fixtures', 'inventory-reconciliation-baseline.json');
const VERIFY = process.env.INVENTORY_VERIFY || join(root, 'scripts', 'verify.mjs');   // env overrides exist for mutation tests only
const DOCTRINE = process.env.INVENTORY_DOCTRINE || join(root, 'DOCTRINE.md');
const GROUPS = process.env.INVENTORY_GROUPS || join(root, 'scripts', 'fixtures', 'static-library-trained-groups.json');
const WRITE = process.argv.includes('--write-baseline');
const ALLOW_GROWTH = process.argv.includes('--allow-growth');

const fails = [];
const fail = m => fails.push(m);

// ── 1. instrument an in-memory copy ────────────────────────────────────────────────────
const SRC = readFileSync(PROGRAMS, 'utf8');
let code = SRC;
const ANCHOR_HELP = 'An anchor is a literal line of programs.js this gate hooks into. If you renamed or ' +
  'reformatted it, UPDATE THE ANCHOR in scripts/inventory-reconciliation-smoke.mjs to match; do not delete the check.';
function anchorAt(src, anchor) {
  const n = src.split(anchor).length - 1;
  if (n !== 1) { console.error(`FATAL: anchor matched ${n} times (need exactly 1): ${anchor}\n  ${ANCHOR_HELP}`); process.exit(2); }
  return src.indexOf(anchor);
}
// end index of the bracketed literal that starts at `open` (string/comment aware)
function literalEnd(src, open) {
  let depth = 0, i = open;
  for (; i < src.length; i++) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '/') { i = src.indexOf('\n', i); continue; }
    if (c === '/' && src[i + 1] === '*') { i = src.indexOf('*/', i) + 1; continue; }
    if (c === "'" || c === '"' || c === '`') {
      for (i++; i < src.length && src[i] !== c; i++) if (src[i] === '\\') i++;
      continue;
    }
    if (c === '[' || c === '{' || c === '(') depth++;
    else if (c === ']' || c === '}' || c === ')') { depth--; if (depth === 0) return i; }
  }
  return -1;
}
// source text of the literal opened by the last char of `anchor` (used by R9's cross-check)
function literalText(src, anchor) {
  const open = anchorAt(src, anchor) + anchor.length - 1;
  const end = literalEnd(src, open);
  if (end < 0) { console.error(`FATAL: could not find the end of the literal at: ${anchor}\n  ${ANCHOR_HELP}`); process.exit(2); }
  return src.slice(open, end + 1);
}
// `name:` keys in a piece of source text (R9, R10)
const NAME_KEY = /[{,]\s*name\s*:/g;
const keyCount = t => (t.match(NAME_KEY) || []).length;
// Declaration ORDER is load-bearing: programs, SUBSTITUTIONS, PRESS_ALTERNATES and femalePrograms are
// all getProgram()-local consts declared BEFORE the activePrograms line, so they are in scope there.
// Moving one below that line makes the capture throw and this gate fail (it does not pass silently).
anchorAt(code, 'const activePrograms = isFemale ? femalePrograms : programs;');
code = code.replace('const activePrograms = isFemale ? femalePrograms : programs;',
  'const activePrograms = isFemale ? femalePrograms : programs; __inv.programs = programs; __inv.femalePrograms = femalePrograms; ' +
  '__inv.SUBSTITUTIONS = SUBSTITUTIONS; __inv.PRESS_ALTERNATES = PRESS_ALTERNATES;');
{
  const anchor = 'const TEMPLATES = [';
  const start = anchorAt(code, anchor) + anchor.length - 1;
  const end = literalEnd(code, start);
  if (end < 0 || code[end + 1] !== ';') { console.error(`FATAL: could not find the end of the TEMPLATES literal\n  ${ANCHOR_HELP}`); process.exit(2); }
  code = code.slice(0, end + 2) + ' __inv.TEMPLATES = TEMPLATES;' + code.slice(end + 2);
}
const __inv = {};
const ctx = vm.runInNewContext(
  `(function() { ${code}; return { getProgram, buildDynamicProgram, EXERCISE_BANK, bankEntryByName }; })()`, { console, __inv });
// One call captures every library: all four are unconditional literals (no early return precedes
// them, verified 2026-11-21); only the activePrograms SELECTION depends on sex.
try { ctx.getProgram('build_muscle', 4, 12, 'male', 'full_gym', 'balanced', [], null, { week: 1, phase: 0 }); }
catch (e) { fail(`getProgram() threw while capturing inventories: ${e.message}`); }
try { ctx.buildDynamicProgram('build_muscle', 4, 12, 'male', 'full_gym', 'balanced', [], null, { week: 1, phase: 0 }); }
catch (e) { fail(`buildDynamicProgram() threw while capturing TEMPLATES: ${e.message}`); }
for (const k of ['programs', 'femalePrograms', 'SUBSTITUTIONS', 'PRESS_ALTERNATES', 'TEMPLATES'])
  if (!__inv[k]) { console.error(`FATAL: ${k} was not captured — the injected statement never ran`); process.exit(2); }
// build5's hard-coded Shoulders + Arms day is an inline literal (`base4.shouldersArmsDay || {...}`),
// not a named const, so it is evaluated from its source text. It is the emergency fallback when the
// bank cannot fill the day, i.e. it is reachable exactly when the bank is thin.
const SRC_TEXT = {
  programs: literalText(SRC, 'const programs = {'),
  femalePrograms: literalText(SRC, 'const femalePrograms = {'),
  SUBSTITUTIONS: literalText(SRC, 'const SUBSTITUTIONS = ['),
  PRESS_ALTERNATES: literalText(SRC, 'const PRESS_ALTERNATES = ['),
  build5_fallback: literalText(SRC, 'base4.shouldersArmsDay || {'),
};
try { __inv.build5_fallback = vm.runInNewContext('(' + SRC_TEXT.build5_fallback + ')', {}); }
catch (e) { console.error(`FATAL: build5 fallback literal did not evaluate standalone: ${e.message}`); process.exit(2); }

// ── 2. walk ────────────────────────────────────────────────────────────────────────────
// FAIL-CLOSED classification (R8). Every object carrying a string `name` inside these inventories must
// be an exercise object (it has an `id` or a `badge`); anything else is an unrecognised shape and fails,
// so a new exercise shape cannot go uncounted. (The first draft counted only objects with `sets`/`r`
// and silently missed every cardio entry — they carry `duration` — caught by the independent verifier.)
const bankNames = new Set(Object.values(ctx.EXERCISE_BANK).map(e => e.name));
const bankByName = new Map(Object.values(ctx.EXERCISE_BANK).map(e => [e.name, e]));
const exerciseObjects = [];   // { inv, id, name } for R11
function exerciseNames(root, inv) {
  const out = new Map(); let objs = 0, named = 0; const seen = new Set();
  (function walk(v) {
    if (!v || typeof v !== 'object' || seen.has(v)) return;
    seen.add(v);
    if (typeof v.name === 'string') {
      named++;
      if ('id' in v || 'badge' in v) { objs++; out.set(v.name, (out.get(v.name) || 0) + 1); exerciseObjects.push({ inv, id: v.id, name: v.name }); }
      else fail(`R8 ${inv}: object named '${v.name}' has neither id nor badge — unrecognised shape; classify it in this script`);
    }
    for (const x of Array.isArray(v) ? v : Object.values(v)) walk(x);
  })(root);
  return { names: out, objs, named };
}
const INV = ['programs', 'femalePrograms', 'SUBSTITUTIONS', 'PRESS_ALTERNATES', 'build5_fallback'];
const scanned = Object.fromEntries(INV.map(k => [k, exerciseNames(__inv[k], k)]));
// R9 — source cross-check: the captured name-bearing object count equals the number of `name:` keys in
// that declaration's source text. A capture or walk that drops objects cannot match the text.
for (const k of INV) {
  const lit = keyCount(SRC_TEXT[k]);
  if (lit !== scanned[k].named) fail(`R9 ${k}: source has ${lit} name: keys but the walk saw ${scanned[k].named} named objects`);
}

// R10 — whole-file accounting: every `name:` key in programs.js is inside the bank, PHASES, or one of
// the covered inventories, except a committed count of OTHER keys (bank-derived sites such as
// makeEx's `name: entry.name`). A new hard-coded pool this script does not list changes that count and
// fails, instead of being invisible (second verifier, 2026-11-21, G1: an added EXTRA_POOL passed).
const otherNameKeys = keyCount(SRC) - keyCount(literalText(SRC, 'const EXERCISE_BANK = {'))
  - keyCount(literalText(SRC, 'const PHASES = {')) - INV.reduce((n, k) => n + keyCount(SRC_TEXT[k]), 0);

const setA = {};   // name -> {inventory: hits}
for (const k of INV) for (const [n, c] of scanned[k].names)
  if (!ctx.bankEntryByName(n)) (setA[n] ||= {})[k] = c;
const male = scanned.programs.names, female = scanned.femalePrograms.names;
const setD = {
  programs_only: [...male.keys()].filter(n => !female.has(n)).sort(),
  femalePrograms_only: [...female.keys()].filter(n => !male.has(n)).sort(),
};

// R5 — TEMPLATES must not prescribe names
let slots = 0;
for (const t of __inv.TEMPLATES) for (const s of t.slots || []) {
  slots++;
  if ('name' in s) fail(`R5 TEMPLATES ${t.key} slot carries a name ('${s.name}') — set (A) does not walk TEMPLATES names; extend this script before adding one`);
}

// ── 3. report ──────────────────────────────────────────────────────────────────────────
console.log(`inventory reconciliation — bank ${bankNames.size} names; exercise objects scanned: ` +
  INV.map(k => `${k} ${scanned[k].objs} (${scanned[k].names.size} names)`).join(', ') + `; TEMPLATES ${slots} slots`);
console.log(`  (A) prescribed-but-unbanked: ${Object.keys(setA).length}`);
for (const [n, by] of Object.entries(setA).sort()) console.log(`      ${n}: ` + Object.entries(by).map(([k, c]) => `${k} x${c}`).join(', '));
console.log(`  (D) library divergence: programs-only ${setD.programs_only.length}, femalePrograms-only ${setD.femalePrograms_only.length}`);
for (const d of ['programs_only', 'femalePrograms_only']) for (const n of setD[d]) console.log(`      ${d}: ${n}`);
console.log(`  name: keys outside bank/PHASES/covered inventories: ${otherNameKeys}`);
console.log('  (B)/(C) owned by scripts/selection-reachability-smoke.mjs (not re-derived here)');

// ── 4. baseline / ratchet ──────────────────────────────────────────────────────────────
const prev = existsSync(BASELINE) ? JSON.parse(readFileSync(BASELINE, 'utf8')) : null;
if (WRITE) {
  const growth = [];
  const keepReason = (sec, n) => prev?.[sec]?.find?.(e => e.name === n);
  const mk = (sec, names) => names.map(n => {
    const p = keepReason(sec, n);
    if (!p) growth.push(`${sec}:${n}`);
    // carry every human-written field forward (R4v's verdict/cites/searched included); hits is recomputed
    const { name: _n, row: _r, reason: _s, hits: _h, ...kept } = p || {};
    return { name: n, row: p?.row || 'UNREVIEWED', reason: p?.reason || 'UNREVIEWED', ...kept };
  });
  const out = {
    _comment: 'BUG-108 inventory reconciliation baseline. Set membership changes only via --write-baseline (see scripts/inventory-reconciliation-smoke.mjs header); row, reason and the BUG-280 verdict/cites/searched fields are written by hand and carried forward. Never hand-edit to go green.',
    floors: prev?.floors || {},
    other_name_keys: prev?.other_name_keys ?? otherNameKeys,
    A: mk('A', Object.keys(setA).sort()).map(e => ({ ...e, hits: setA[e.name] })),
    D_programs_only: mk('D_programs_only', setD.programs_only),
    D_femalePrograms_only: mk('D_femalePrograms_only', setD.femalePrograms_only),
  };
  if (growth.length && prev && !ALLOW_GROWTH) { console.error(`REFUSED: --write-baseline would ADD ${growth.join(', ')}; pass --allow-growth with a written reason`); process.exit(1); }
  writeFileSync(BASELINE, JSON.stringify(out, null, 2) + '\n');
  console.log(`wrote ${BASELINE}`);
  process.exit(0);
}
if (!prev) { fail(`no baseline at ${BASELINE}`); }
else {
  const cmp = (sec, live, label) => {
    const base = new Set((prev[sec] || []).map(e => e.name));
    for (const n of live) if (!base.has(n)) fail(`${label} GREW: '${n}' is new (fix it, or record it with a tracker row and reason)`);
    for (const n of base) if (!live.includes(n)) fail(`${label} STALE: '${n}' is no longer in the set — ratchet down with --write-baseline`);
    for (const e of prev[sec] || []) if (!/^(BUG|EPIC)-\d+/.test(e.row || '') || !e.reason || e.reason === 'UNREVIEWED')
      fail(`R4 ${sec} '${e.name}' has no tracker row id / reason`);
  };
  cmp('A', Object.keys(setA), 'R1/R2 (A) prescribed-but-unbanked');
  cmp('D_programs_only', setD.programs_only, 'R3 (D) programs-only');
  cmp('D_femalePrograms_only', setD.femalePrograms_only, 'R3 (D) femalePrograms-only');
  // R4v — see the header. Canonical Notion docs = the backticked 32-hex ids in DOCTRINE.md's
  // "Source-of-truth Notion docs" section; if that section yields none, this fails (never defaults).
  const doctrineSrc = existsSync(DOCTRINE) ? readFileSync(DOCTRINE, 'utf8') : '';
  const srcSection = (doctrineSrc.split(/^## Source-of-truth Notion docs.*$/m)[1] || '').split(/^## /m)[0];
  const canonicalNotion = new Set([...srcSection.matchAll(/`([0-9a-f]{32})`/g)].map(m => m[1]));
  if (canonicalNotion.size === 0) fail(`R4v found no Source-of-truth Notion ids in ${DOCTRINE} (a missing list must fail)`);
  // a token's kind, or null when it is not a well-formed citation token
  const tokenKind = t => {
    if (typeof t !== 'string') return null;
    const [tok] = t.split(' ');
    let m;
    if ((m = /^notion:([0-9a-f]{32})$/.exec(tok))) return canonicalNotion.has(m[1]) ? 'notion' : null;
    if (/^doi:10\.\d{4,9}\/\S+$/.test(tok)) return 'research';
    if (/^pmid:\d{6,9}$/.test(tok)) return 'research';
    if ((m = /^repo:(.+)$/.exec(t)) && m[1].split(' §')[0] && existsSync(join(root, m[1].split(' §')[0]))) return 'repo';
    return null;
  };
  for (const sec of ['D_programs_only', 'D_femalePrograms_only']) for (const e of prev[sec] || []) {
    if (e.row !== 'BUG-280') continue;
    const tag = `R4v ${sec} '${e.name}'`;
    if (e.verdict !== 'CITED' && e.verdict !== 'UNCITED') { fail(`${tag}: verdict must be CITED or UNCITED (got ${JSON.stringify(e.verdict)})`); continue; }
    if (typeof e.reason !== 'string' || !e.reason.startsWith(e.verdict + ' ')) fail(`${tag}: reason must begin with '${e.verdict} ' so the prose agrees with the verdict field`);
    const cites = e.cites ?? [];
    if (!Array.isArray(cites)) fail(`${tag}: cites must be a list`);
    else if (e.verdict === 'CITED') {
      if (cites.length === 0) fail(`${tag}: verdict CITED with no cites`);
      for (const c of cites) if (!tokenKind(c)) fail(`${tag}: cite ${JSON.stringify(c)} is not notion:<DOCTRINE.md source id> / doi:10.x/y / pmid:n / repo:<existing file>`);
    } else if (cites.length) fail(`${tag}: verdict UNCITED but cites ${cites.length} source(s) — an uncited entry cannot carry a citation`);
    const searched = Array.isArray(e.searched) ? e.searched : [];
    for (const s of searched) if (!tokenKind(s)) fail(`${tag}: searched item ${JSON.stringify(s)} is not a valid token (notion: must be a DOCTRINE.md Source-of-truth id, repo: an existing file, or doi:10.x/y, pmid:n)`);
    const kinds = new Set(searched.map(tokenKind));
    if (!kinds.has('notion')) fail(`${tag}: searched names no canonical Notion doc from DOCTRINE.md (SC-16 step 1)`);
    if (!kinds.has('research')) fail(`${tag}: searched names no doi:/pmid: item, so no live research is on the record (SC-16 step 2)`);
  }
  const fl = prev.floors || {};
  for (const k of [...INV, 'TEMPLATES_slots']) {
    const got = k === 'TEMPLATES_slots' ? slots : scanned[k].objs;
    if (!Number.isInteger(fl[k]) || fl[k] < 1) fail(`R7 no committed floor for ${k} (a missing floor must fail, never default)`);
    else if (got < fl[k]) fail(`R7 ${k} yielded ${got} < floor ${fl[k]}`);
  }
  if (bankNames.size === 0) fail('R7 EXERCISE_BANK is empty');
  if (!Number.isInteger(prev.other_name_keys)) fail('R10 baseline has no other_name_keys count (a missing count must fail)');
  else if (otherNameKeys !== prev.other_name_keys) fail(`R10 programs.js has ${otherNameKeys} name: keys outside the bank, PHASES and the covered inventories; baseline says ${prev.other_name_keys}. A new hard-coded exercise pool must be added to INV, not left uncovered`);
}
// R11 — see the header. Not run under --write-baseline (that path exits above); reads its own fixture.
{
  const GROUP_OF_TAG = [   // [group, exact tags or 'prefix_' stems]; matched exact-or-startsWith(stem + '_')
    ['chest', ['pec_major']], ['back', ['lat_dorsi', 'rhomboid', 'upper_trap', 'middle_trap', 'lower_trap']],
    ['lower_back', ['erector_spinae']], ['shoulders', ['anterior_delt', 'lateral_delt', 'posterior_delt', 'external_rotator']],
    ['biceps', ['bicep_brachii', 'brachialis', 'brachioradialis']], ['triceps', ['tricep']],
    ['quads', ['quad']], ['hamstrings', ['hamstring']], ['glutes', ['glute_max', 'glute_medius', 'glute_minimus']],
    ['adductors', ['adductor']], ['calves', ['calf', 'gastrocnemius', 'soleus']],
    ['core', ['rectus_abdominis', 'oblique_internal', 'oblique_external', 'transverse_abdominis', 'quadratus_lumborum', 'hip_flexor']],
  ];
  const KNOWN = new Set([...GROUP_OF_TAG.map(([g]) => g), 'cardio']);
  const groupOfTag = t => (GROUP_OF_TAG.find(([, stems]) => stems.some(st => t === st || t.startsWith(st + '_'))) || [])[0] || null;
  const bankGroups = e => {
    const g = new Set();
    if (e.category === 'cardio') g.add('cardio');
    for (const t of (e.muscleGroups && e.muscleGroups.primary) || []) {
      const k = groupOfTag(t);
      if (k) g.add(k); else fail(`R11e bank '${e.name}' primary tag '${t}' maps to no muscle group; add it to GROUP_OF_TAG in this script`);
    }
    return g;
  };
  const rec = existsSync(GROUPS) ? JSON.parse(readFileSync(GROUPS, 'utf8')) : null;
  const names = (rec && rec.names) || {};
  if (!rec || !Object.keys(names).length) fail(`R11 no trained-group record at ${GROUPS} (a missing record must fail)`);
  const seenEntries = new Set(), seenNames = new Set();
  let checked = 0;
  for (const o of exerciseObjects) {
    const e = bankByName.get(o.name);
    if (!e) continue;                      // unbanked: set (A)'s business
    checked++;
    const r = names[o.name], key = `${o.inv}:${o.id}`;
    seenNames.add(o.name); seenEntries.add(`${o.name}\u0000${key}`);
    if (!r) { fail(`R11a ${key} '${o.name}' resolves to bank '${e.name}' but nobody has recorded what it trains — read its why/cues and add it to ${GROUPS}`); continue; }
    if (!Array.isArray(r.entries) || !r.entries.includes(key)) fail(`R11a ${key} '${o.name}' is not among the entries read for that name — read its why/cues and list it`);
    if (!KNOWN.has(r.trains)) { fail(`R11b '${o.name}' trains ${JSON.stringify(r.trains)}, not one of ${[...KNOWN].join(', ')}`); continue; }
    const bg = bankGroups(e);
    if (!bg.has(r.trains)) fail(`R11c ${key} '${o.name}' trains ${r.trains}, but the bank entry of that name has primary group(s) ${[...bg].join(', ') || '(none)'}: every lookup by this name resolves to a different exercise`);
  }
  for (const [n, r] of Object.entries(names)) {
    if (!seenNames.has(n)) { fail(`R11d '${n}' is recorded but no inventory object with that banked name exists — remove the record`); continue; }
    for (const k of (Array.isArray(r.entries) ? r.entries : [])) if (!seenEntries.has(`${n}\u0000${k}`)) fail(`R11d '${n}' lists ${k}, which no longer carries that name — remove it`);
  }
  if (checked === 0) fail('R11 checked no banked inventory object (anti-vacuity)');
  console.log(`  R11 same-name/same-group: ${checked} banked inventory objects across ${seenNames.size} names checked against ${GROUPS.split('/').slice(-2).join('/')}`);
}
// R12 — see the header. Reads the two libraries captured in step 1.
{
  const Mp = __inv.programs, Fp = __inv.femalePrograms;
  const gm = Object.keys(Mp).sort(), gf = Object.keys(Fp).sort();
  if (JSON.stringify(gm) !== JSON.stringify(gf)) fail(`R12 goals differ: programs [${gm}] vs femalePrograms [${gf}]`);
  let compared = 0; const maleOnly = [];
  for (const g of gf) {
    if (!Mp[g]) continue;
    if (!Array.isArray(Fp[g][4])) fail(`R12 femalePrograms.${g} has no [4], the day key the fallback reads`);
    for (const d of Object.keys(Mp[g])) if (!(d in Fp[g])) maleOnly.push(`${g}[${d}]`);
    for (const d of Object.keys(Fp[g])) {
      const md = Mp[g][d], fd = Fp[g][d], at = `${g}[${d}]`;
      if (!Array.isArray(md) || !Array.isArray(fd)) { fail(`R12 ${at}: ${Array.isArray(md) ? 'femalePrograms' : 'programs'} has no day list there`); continue; }
      if (md.length !== fd.length) { fail(`R12 ${at}: programs has ${md.length} days, femalePrograms ${fd.length}`); continue; }
      md.forEach((mday, i) => {
        const mb = mday.blocks || [], fb = fd[i].blocks || [];
        if (mb.length !== fb.length) { fail(`R12 ${at} day ${i + 1}: programs has ${mb.length} blocks, femalePrograms ${fb.length}`); return; }
        mb.forEach((b, j) => {
          const me = b.exs || [], fe = fb[j].exs || [];
          if (me.length !== fe.length) fail(`R12 ${at} day ${i + 1} block ${j} '${b.label}': programs has ${me.length} exercises, femalePrograms ${fe.length}`);
          for (let k = 0; k < Math.min(me.length, fe.length); k++) {
            compared++;
            if (me[k].name !== fe[k].name) fail(`R12 ${at} day ${i + 1} block ${j} '${b.label}' slot ${k}: programs selects '${me[k].name}', femalePrograms selects '${fe[k].name}' (Kerwin 2026-12-14: same lifts in both libraries)`);
          }
        });
      });
    }
  }
  if (compared === 0) fail('R12 compared no slot (anti-vacuity)');
  console.log(`  R12 same exercise per slot: ${compared} slots compared; day keys only programs has (not read by the fallback): ${maleOnly.join(', ') || 'none'}`);
}
if (!readFileSync(VERIFY, 'utf8').split('\n').some(l => !/^\s*\/\//.test(l) && /join\(scriptsDir, 'selection-reachability-smoke\.mjs'\)/.test(l)))
  fail('R6 scripts/verify.mjs no longer registers selection-reachability-smoke.mjs, the owner of sets (B)/(C)');

if (fails.length) { console.error(`\nINVENTORY RECONCILIATION FAILED (${fails.length}):`); for (const f of fails) console.error('  ✗ ' + f); process.exit(1); }
console.log('inventory reconciliation PASS');
