// C7 headless smoke test — proves the calibrated/derived formula-layer
// override WINS over static bank weights for bank-generated exercise names.
// Closes C7 (Code Contradictions DB) per Kerwin's 2026-07-06 call:
// "Headless smoke test (Recommended)" instead of device verify.
//
// What it does:
//   1. Extracts the formula layer (PROGRESSION → computeWeekTargets) straight
//      out of tandem.html and evals it in a vm — no copy-paste drift.
//   2. Loads programs.js the same way scripts/validate-programs.mjs does.
//   3. Replicates buildDayHTML's dayCompound1RMs registration (C7
//      COMPOUND_PATTERNS canonicalization) and startW override logic verbatim.
//   4. Asserts, using REAL bank exercise names:
//      - calibrated path: logged 1RM × weekFactor overrides ex.w
//      - C7 canonical registration: 'Flat Barbell Press' → 'Bench Press'
//      - derived path: 'Tricep Rope Pushdown' derives from that canonical key
//      - ACCESSORY_ALIASES: 'Lying Leg Curl' → 'Leg Curl' row
//      - guardrails: 'default'/'none' sources do NOT override ex.w
//      - weekFactor: 8-week reproduces authored table; 12-week interpolates;
//        burn_fat normalizes to fat_burn
//
// Run: node scripts/c7-smoke.mjs   (exit 0 = C7 verified)

import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(path.join(root, 'tandem.html'), 'utf8');
const programsSrc = readFileSync(path.join(root, 'programs.js'), 'utf8');

// ── 1. Extract the formula layer from tandem.html (live source, no drift) ──
const start = html.indexOf('const PROGRESSION = {');
// Anchored on an explicit sentinel in tandem.html, NOT on a neighbouring function. The
// previous anchor was `async function persistWeekTargets`, which had nothing to do with the
// formula layer; BUG-202 deleted it and this gate failed with a confusing "could not locate".
const end = html.indexOf('// ── END OF THE FORMULA LAYER');
if (start === -1 || end === -1 || end <= start) {
  console.error('FAIL: could not locate formula layer in tandem.html');
  process.exit(1);
}
const formulaSrc = html.slice(start, end);

const ctx = { console };
vm.createContext(ctx);
vm.runInContext(formulaSrc, ctx, { filename: 'formula-layer(tandem.html)' });
vm.runInContext(programsSrc, ctx, { filename: 'programs.js' });
const {
  PROGRESSION, ACCESSORY_FACTORS, COMPOUND_PATTERNS, ACCESSORY_ALIASES,
  roundTo5, weekFactor, getWeekTarget, EXERCISE_BANK, bankEntryByName, CARDIO_MACHINES
} = vm.runInContext(
  '({ PROGRESSION, ACCESSORY_FACTORS, COMPOUND_PATTERNS, ACCESSORY_ALIASES, roundTo5, weekFactor, getWeekTarget, EXERCISE_BANK, bankEntryByName, CARDIO_MACHINES })',
  ctx
);

let failures = 0;
function check(label, actual, expected) {
  const ok = Object.is(actual, expected) ||
    (typeof expected === 'number' && Math.abs(actual - expected) < 1e-9);
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}  →  ${JSON.stringify(actual)}${ok ? '' : `  (expected ${JSON.stringify(expected)})`}`);
  if (!ok) failures++;
}

// ── 2. weekFactor sanity ──
check('weekFactor build_muscle wk5 / 8wk == authored anchor', weekFactor('build_muscle', 5, 8), PROGRESSION.build_muscle[5]);
check('weekFactor burn_fat wk2 normalizes to fat_burn anchor', weekFactor('burn_fat', 2, 8), PROGRESSION.fat_burn[2]);
// D13: wk8 of a 12wk build_muscle program is a MID-program deload week (deloadWeeks(12)
// = {4,8,12}) — it correctly returns the goal-specific deload-intensity override (0.65)
// instead of climbing to the top-of-curve anchor. wk11 (non-deload) still clamps
// toward the final anchor as before.
{
  const wk11 = weekFactor('build_muscle', 11, 12);
  const ok = wk11 > PROGRESSION.build_muscle[7] && wk11 <= PROGRESSION.build_muscle[8];
  console.log(`${ok ? 'PASS' : 'FAIL'}  weekFactor build_muscle wk11 / 12wk (non-deload) is between anchors 7 and 8  →  ${wk11}`);
  if (!ok) failures++;
}
check('weekFactor build_muscle wk8 / 12wk (mid-program deload) applies D13 override', weekFactor('build_muscle', 8, 12), 0.65);
// D14: wk12 of a 12wk program is the FINAL week, which is ALSO in deloadWeeks(12) —
// that makes it a REALIZATION week (D14), not a D13 hypertrophy deload. weekFactor
// must return REALIZATION_INTENSITY (0.90) there, overriding D13 entirely.
check('weekFactor build_muscle wk12 / 12wk (realization, final week) overrides D13', weekFactor('build_muscle', 12, 12), 0.90);

// ── 3. Calibrated path ──
const cal = getWeekTarget('Barbell Squat', 3, 'build_muscle', 200, 'male', {}, 8);
check('calibrated source', cal.source, 'calibrated');
check('calibrated weight = roundTo5(200 × 0.68)', cal.weight, roundTo5(200 * PROGRESSION.build_muscle[3]));

// ── 4. C7 canonical registration + derived path, with REAL bank names ──
// Verify the variant names actually exist in EXERCISE_BANK (the "REAL bank names"
// requirement this test is named for), rather than requiring the live GENERATOR
// to place both in the same day. It used to rely on getProgram('build_muscle', 5,
// 12, 'male') happening to select both — that was never this test's actual
// subject (it exists to prove Math.max canonical-registration, not slot
// selection) and broke as an intended side effect of the 2026-09-14 fix (Kerwin,
// live report — "two pressing sets back to back makes no sense"): a compound
// slot's candidate must now match the requested muscle group as its OWN PRIMARY
// tag, not a mere secondary/synergist tag, so Day 1's shoulder slot no longer
// accepts a second chest-press variant that only decorated the slot's canon
// pattern incidentally. Bank membership is the right fixture: it doesn't care
// which slot a name would or wouldn't be selected for.
check("'Flat Barbell Press' is a real bank entry matching COMPOUND_PATTERNS['Bench Press']",
  !!EXERCISE_BANK['flat-barbell-press'] && COMPOUND_PATTERNS['Bench Press'].test('Flat Barbell Press'), true);
check("'Low Incline Barbell Press' is a real bank entry matching COMPOUND_PATTERNS['Bench Press']",
  !!EXERCISE_BANK['low-incline-barbell-press'] && COMPOUND_PATTERNS['Bench Press'].test('Low Incline Barbell Press'), true);

// Replicate buildDayHTML's dayCompound1RMs registration verbatim (L2841-2854),
// against a SYNTHETIC day carrying both real bank names directly — the actual
// subject under test is the Math.max canonicalization, not the generator's slot
// selection (which is exercised in full by validate-programs.mjs/persona-matrix.mjs
// elsewhere, and is not this file's job to re-assert).
const _dayWorking = { 'Flat Barbell Press': { rm: 150 }, 'Low Incline Barbell Press': { rm: 130 } };
const syntheticDay = [{ blocks: [{ exs: [{ name: 'Flat Barbell Press' }, { name: 'Low Incline Barbell Press' }] }] }];
const dayCompound1RMs = {};
syntheticDay.forEach(day => day.blocks.forEach(b => (b.exs || []).forEach(e => {
  const _rm = e && _dayWorking[e.name]?.rm;
  if (!_rm) return;
  dayCompound1RMs[e.name] = _rm;
  for (const [canon, rx] of Object.entries(COMPOUND_PATTERNS)) {
    if (rx.test(e.name)) dayCompound1RMs[canon] = Math.max(dayCompound1RMs[canon] || 0, _rm);
  }
})));
check("C7: canonical 'Bench Press' = max(Flat 150, Low Incline 130)", dayCompound1RMs['Bench Press'], 150);

const der = getWeekTarget('Tricep Rope Pushdown', 3, 'build_muscle', null, 'male', dayCompound1RMs, 8);
check('derived source (via ACCESSORY_ALIASES → Tricep Pushdown)', der.source, 'derived');
check("derived from 'Bench Press'", der.from, 'Bench Press');
check('derived weight = roundTo5(150 × 0.35)', der.weight, roundTo5(150 * ACCESSORY_FACTORS['Tricep Pushdown'].factor));

const alias = getWeekTarget('Lying Leg Curl', 3, 'build_muscle', null, 'male', { 'Romanian Deadlift': 185 }, 8);
check("alias 'Lying Leg Curl' derives from RDL", alias.source, 'derived');
check('alias weight = roundTo5(185 × 0.45)', alias.weight, roundTo5(185 * ACCESSORY_FACTORS['Leg Curl'].factor));

// ── 5. Override precedence — replicate buildDayHTML startW logic (L2898-2912) ──
function resolveStartW(ex, recWeight, pr1rm, compound1RMs) {
  let startW = recWeight || ex.w;
  if (recWeight == null && !ex.isCore) {
    const tgt = getWeekTarget(ex.name, 3, 'build_muscle', pr1rm || null, 'male', compound1RMs, 8);
    if (tgt.weight != null && (tgt.source === 'calibrated' || tgt.source === 'derived')) startW = tgt.weight;
  }
  return startW;
}
// (a) calibrated override WINS over bank seed (weekFactor read live from PROGRESSION)
check('startW: calibrated 1RM=200 overrides bank ex.w=95',
  resolveStartW({ name: 'Barbell Squat', w: 95, isCore: false }, null, 200, {}), roundTo5(200 * PROGRESSION.build_muscle[3]));
// (b) derived override WINS over bank seed
check('startW: derived (Bench 150) overrides bank ex.w=40',
  resolveStartW({ name: 'Tricep Rope Pushdown', w: 40, isCore: false }, null, null, dayCompound1RMs),
  roundTo5(150 * 0.35));
// (c) default source does NOT override — curated ex.w kept
check('startW: default source keeps curated ex.w=80',
  resolveStartW({ name: 'Lat Pulldown', w: 80, isCore: false }, null, null, {}), 80);
// (d) core exercise never overridden
check('startW: isCore keeps ex.w even with 1RM present',
  resolveStartW({ name: 'Barbell Squat', w: 95, isCore: true }, null, 200, {}), 95);
// (e) logged history (rec.weight) always wins over everything
check('startW: rec.weight=105 (logged history) beats formula',
  resolveStartW({ name: 'Barbell Squat', w: 95, isCore: false }, 105, 200, {}), 105);

// BUG-281 — a cardio name linked to its machine carries no starting weight, even with a dumbbell-type
// machine ("KB Swing — Intervals"); the machine's own name keeps whatever it had.
check('cardio links resolve to their machine', bankEntryByName('Rower — Intervals')?.name, 'Rower');
for (const n of Object.keys(CARDIO_MACHINES)) check(`cardio link '${n}' gets no weight`, getWeekTarget(n, 3, 'build_muscle', null, 'male', {}, 8).weight, null);

console.log(failures === 0
  ? '\nC7 SMOKE TEST: ALL PASS — calibrated/derived override verified headlessly.'
  : `\nC7 SMOKE TEST: ${failures} FAILURE(S).`);
process.exit(failures === 0 ? 0 : 1);
