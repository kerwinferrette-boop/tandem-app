#!/usr/bin/env node
/**
 * cadence-smoke.mjs — REGRESSION GUARD for the weekly training-day cadence (BUG-30).
 *
 * WHY THIS EXISTS (Kerwin, 2026-07-23): "put the stops in play... I'm tired of going
 * backwards." BUG-30 ("4-day plan schedules consecutive days instead of mapping to
 * weekdays") was fixed 2026-06-29 with a science-based cadence engine
 * (computeWeekCadence in tandem.html). Nothing tested that it STAYS fixed — a revert
 * or an EXERCISE_BANK/label change could silently bring back the consecutive-days
 * defect or the phantom "Day 5/6/7". This gate makes that impossible: it re-runs the
 * live cadence engine every ship and asserts the BUG-30 guarantees hold.
 *
 * HARD (fails the gate) for ALL day counts 2-6, every goal:
 *   - all N training days are placed (no dropped day) — 6-day fixed 2026-07-23
 *     (Kerwin: "6 on / 1 off"; high-frequency plans relax the consecutive cap)
 *   - never more than the allowed consecutive training days (goal cap; = N for ≥6-day)
 *   - a 4-day plan is NOT 4 consecutive days (>=1 rest interspersed) — BUG-30 headline
 *   - every plan has ≥1 rest slot; every scheduled slot is a real program day
 *     (no phantom Day 5/6/7 — the BUG-30 root defect)
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const scriptsDir = dirname(fileURLToPath(import.meta.url));
const root = dirname(scriptsDir);
const html = readFileSync(join(root, 'tandem.html'), 'utf8');
const programsSrc = readFileSync(join(root, 'programs.js'), 'utf8');

const grab = (name, re) => { const m = html.match(re); if (!m) throw new Error(`could not locate ${name} in tandem.html`); return m[0]; };
const recov = grab('RECOVERY_PARAMS', /const RECOVERY_PARAMS = \{[\s\S]*?\};/);
const mgfl = grab('muscleGroupFromLabel', /function muscleGroupFromLabel\(label\) \{[\s\S]*?\n\}/);
// optional here so a missing reader fails the BUG-164 assertions below instead of crashing
const dta = (html.match(/function dayTrainingAreas\(day\) \{[\s\S]*?\n\}/) || [''])[0];
const cpd = grab('canPlaceDay', /function canPlaceDay\([\s\S]*?\n\}/);
const cwc = grab('computeWeekCadence', /function computeWeekCadence\([\s\S]*?\n\}/);

const ctx = {};
vm.createContext(ctx);
vm.runInContext(programsSrc, ctx);
vm.runInContext(`${recov}\n${mgfl}\n${dta}\n${cpd}\n${cwc}\nthis.computeWeekCadence = computeWeekCadence; this.RECOVERY_PARAMS = RECOVERY_PARAMS; this.muscleGroupFromLabel = muscleGroupFromLabel;`, ctx);
const { getProgram, computeWeekCadence, RECOVERY_PARAMS, muscleGroupFromLabel } = ctx;

// All 5 first-class goals (strength + maintenance added 2026-09-24, D8 promotion) — the
// cadence mechanism branches on goal, so the sweep must cover every value of that axis.
const GOALS = ['build_muscle', 'fat_burn', 'transform', 'strength', 'maintenance'];
const failures = [];
let checked = 0;

// BUG-73 regression guard: non-canonical lower-body labels ("Quad Focus", "Glutes +
// Hamstrings") must classify as 'lower', not fall through to the gap-exempt 'full' default —
// otherwise canPlaceDay() lets same-emphasis lower-body days stack with zero recovery gap.
{
  const nonCanonicalLowerLabels = ['Quad Focus', 'Glutes + Hamstrings', 'Hip Thrust Day'];
  for (const label of nonCanonicalLowerLabels) {
    if (muscleGroupFromLabel(label) !== 'lower') {
      failures.push(`muscleGroupFromLabel("${label}") returned "${muscleGroupFromLabel(label)}", expected "lower" (BUG-73 regression)`);
    }
  }
  // Feed a 3-day build_muscle cadence entirely through non-canonical lower-body labels —
  // it must respect the same sameGroupHours/maxConsecutive gap as canonical "Lower"/"Legs" labels.
  const rec = RECOVERY_PARAMS.build_muscle;
  const sameGroupMinGap = Math.ceil(rec.sameGroupHours / 24);
  const program = [
    { key: 'day1', label: 'Quad Focus' },
    { key: 'day2', label: 'Glutes + Hamstrings' },
    { key: 'day3', label: 'Quad Focus' },
  ];
  const cadence = computeWeekCadence(3, 'build_muscle', program);
  let maxRun = 0, run = 0;
  for (const s of cadence) { if (s !== 'rest') { run++; maxRun = Math.max(maxRun, run); } else run = 0; }
  if (maxRun > rec.maxConsecutive) {
    failures.push(`BUG-73: non-canonical lower-body labels scheduled ${maxRun} consecutive days > cap ${rec.maxConsecutive} — recovery gap not enforced`);
  }
  checked++;
}

for (const goal of GOALS) {
  const baseCap = (RECOVERY_PARAMS[goal] || RECOVERY_PARAMS.build_muscle).maxConsecutive;
  for (const days of [2, 3, 4, 5, 6]) {
    // mirror computeWeekCadence's derived feasible cap (BUG-159): circularly, (7−N) rest
    // days allow at most (7−N) training runs, so min achievable max-run = ceil(N/(7−N)).
    // Subsumes the old ≥6-day special case (ceil(6/1) = 6 = "6 on / 1 off", 2026-07-23).
    const cap = days >= 7 ? days : Math.max(baseCap, Math.ceil(days / (7 - days)));
    const program = getProgram(goal, days, 12, 'male', 'full_gym', 'balanced', null, null, { week: 1, phase: 0 });
    if (!program?.length) { failures.push(`${goal}/${days}d: getProgram returned nothing`); continue; }
    const validKeys = new Set(program.map(d => d.key));
    const cadence = computeWeekCadence(days, goal, program);
    checked++;

    // length is always a 7-slot week
    if (cadence.length !== 7) failures.push(`${goal}/${days}d: cadence length ${cadence.length} !== 7`);

    // no phantom day — every scheduled slot is a real program day (BUG-30 root defect)
    for (const slot of cadence) {
      if (slot !== 'rest' && !validKeys.has(slot)) failures.push(`${goal}/${days}d: phantom day "${slot}" not in program (BUG-30 regression)`);
    }

    // max consecutive training days
    let maxRun = 0, run = 0;
    for (const s of cadence) { if (s !== 'rest') { run++; maxRun = Math.max(maxRun, run); } else run = 0; }
    if (maxRun > cap) failures.push(`${goal}/${days}d: ${maxRun} consecutive training days > cap ${cap}`);

    // BUG-159 regression guards (2026-09-24):
    // (a) WRAP-AROUND: getWeekSchedule() repeats this same 7-slot pattern every week
    //     (startDate-anchored, diffDays % 7), so consecutive runs must be measured
    //     CIRCULARLY — a run spanning slot 7 → next week's slot 1 is real training with
    //     no rest between. Cap is the derived feasible cap max(goalCap, ceil(N/(7-N))):
    //     (7-N) rest days can split the circle into at most (7-N) runs, so a 5-day week
    //     mathematically cannot keep every run ≤ 2 (min feasible = 3).
    const feasibleCap = days >= 7 ? days : Math.max(baseCap, Math.ceil(days / (7 - days)));
    let cMax = 0, cRun = 0;
    for (const s of cadence.concat(cadence)) { if (s !== 'rest') { cRun++; cMax = Math.max(cMax, cRun); } else cRun = 0; }
    cMax = Math.min(cMax, 7);
    if (cMax > feasibleCap) failures.push(`${goal}/${days}d: ${cMax} consecutive training days ACROSS THE WEEK SEAM > feasible cap ${feasibleCap} (BUG-159: cadence repeats weekly — the wrap is real)`);
    // (b) A plan with ≥2 rest days (N ≤ 5) closes the week on rest — Kerwin 2026-09-24
    //     (BUG-159): the slot-7 training day is why "Day 7 of 7" looked broken, and it is
    //     what creates the hidden 3-day run across the seam for 5-day build/transform.
    if (days <= 5 && cadence[6] !== 'rest') failures.push(`${goal}/${days}d: slot 7 is "${cadence[6]}", expected rest (BUG-159: ≤5-day weeks must close on rest — no seam run, no "Day 7 of 7")`);

    const training = cadence.filter(s => s !== 'rest').length;

    // HARD (all day counts 2-6): every training day is placed, none dropped.
    // 6-day fixed 2026-07-23 (Kerwin: "6 on / 1 off") — no longer a soft flag.
    if (training !== days) failures.push(`${goal}/${days}d: scheduled ${training} training days, expected ${days} (a day was dropped)`);
    // HARD: a 4-day plan is not 4 consecutive days — BUG-30 headline
    if (days === 4 && !cadence.includes('rest')) failures.push(`${goal}/4d: no rest day interspersed (BUG-30: 4-day must not be 4 consecutive days)`);
    // HARD: every plan has at least one rest slot in the 7-day week
    if (!cadence.includes('rest')) failures.push(`${goal}/${days}d: no rest day in the 7-day week`);
  }
}

// [C-inert] BUG-162 — a RECOVERY_PARAMS hour value the weekly cadence cannot see.
// computeWeekCadence turns sameGroupHours into day slots with Math.ceil(h/24), so different
// hour values can schedule identically (transform 36h lands on build_muscle/strength's 48h
// gap). Changing no value or rounding (BUG-162's prompt), this pins what each goal's hours
// ARE and what weekly gap they PRODUCE, so every hours change is a deliberate edit here:
//   - hours changed, gap unchanged  -> fails as INERT: no weekly schedule shows it (single
//     goal or several moved together — the joint fat_burn+maintenance re-tune the 12-06
//     verifier found is caught because each goal is pinned, not each pair);
//   - hours changed, gap changed    -> fails as VISIBLE: update the pin and the table comment;
//   - a goal added to or removed from RECOVERY_PARAMS -> fails until pinned (no hard-coded
//     goal list: the table's own keys are iterated).
// The gap is MEASURED: two same-group days ('Upper' + 'Upper') go through the real
// computeWeekCadence and the slot distance is read back. LIMIT: that distance is the
// combined effect of the gap and maxConsecutive; with maxConsecutive 1 a 1-slot gap reads
// as 2, and above 72h the second day cannot be placed (gap null). Both fail loudly here,
// with the measured value printed, rather than pass.
// Scope: weekly cadence only. D20's recency read uses sameGroupHours in raw hours (and the
// one-off modal shows that window to the user), so an "inert" value here is still live there:
// inert means "no weekly schedule shows it". LIMIT: only the RECOVERY_PARAMS object literal
// is read; a later runtime assignment to it would not be seen (none exists today).
let inertLine = '';
const CADENCE_PIN = {   // goal: [sameGroupHours, measured same-group gap in day slots]
  build_muscle: [48, 2],
  fat_burn:     [24, 1],
  transform:    [36, 2],
  strength:     [48, 2],
  maintenance:  [24, 1],
};
{
  const gapOf = goal => {
    const c = computeWeekCadence(2, goal, [{ key: 'a', label: 'Upper' }, { key: 'b', label: 'Upper' }]);
    const ia = c.indexOf('a'), ib = c.indexOf('b');
    return ia < 0 || ib < 0 ? null : ib - ia;
  };
  const goals = Object.keys(RECOVERY_PARAMS);
  for (const g of Object.keys(CADENCE_PIN)) if (!goals.includes(g)) failures.push(`[C-inert] CADENCE_PIN names '${g}', which RECOVERY_PARAMS no longer has — remove it from the pin and the table comment`);
  const collapses = [];
  const rows = [];
  for (const g of goals) {
    const h = RECOVERY_PARAMS[g].sameGroupHours, gap = gapOf(g);
    rows.push({ g, h, gap });
    const pin = CADENCE_PIN[g];
    if (!pin) { failures.push(`[C-inert] RECOVERY_PARAMS.${g} (${h}h, measured gap ${gap}) is not in CADENCE_PIN — pin it, and document any goal it schedules identically to`); continue; }
    const [ph, pgap] = pin;
    if (gap !== pgap && h === ph) failures.push(`[C-inert] ${g}: ${h}h now measures a ${gap}-slot same-group gap, pinned ${pgap} — the cadence code changed (or maxConsecutive < 2 is masking the gap), not the table`);
    else if (h !== ph && gap === pgap) failures.push(`[C-inert] ${g}: sameGroupHours ${ph} -> ${h} is INERT in the weekly cadence (gap stays ${gap} slot(s)) — no weekly schedule changes; only D20's recency read (and the one-off modal's recovery window) sees it (BUG-162). If intended, update CADENCE_PIN and the RECOVERY_PARAMS comment`);
    else if (h !== ph) failures.push(`[C-inert] ${g}: sameGroupHours ${ph} -> ${h} changes the weekly gap ${pgap} -> ${gap} — a visible schedule change; update CADENCE_PIN and the RECOVERY_PARAMS comment`);
  }
  for (let i = 0; i < rows.length; i++) for (let j = i + 1; j < rows.length; j++) {
    const [a, b] = [rows[i], rows[j]].sort((x, y) => x.g.localeCompare(y.g));
    if (a.h !== b.h && a.gap === b.gap) collapses.push(`${a.g}:${a.h}|${b.g}:${b.h}`);
  }
  inertLine = `  [C-inert] ${goals.length} goals pinned (hours -> measured gap); different-hours/same-gap pairs: ${collapses.join(', ') || 'none'}`;
}

// BUG-164 — 2-3 day weeks are judged by what the big lifts train, not by the day's name.
// Expected strings are written out here, not derived from the app's own area reader.
let areaLine = '';
{
  const day = (key, label, ...exs) => ({ key, label, blocks: [{ exs: exs.map(([name, compound]) => ({ name, compound })) }] });
  const week = (goal, a, b) => computeWeekCadence(2, goal, [a, b]).map(x => x === 'rest' ? '-' : x).join('');
  const C = n => [n, true], I = n => [n, false];
  const expect = (what, got, want) => { if (got !== want) failures.push(`BUG-164 ${what}: cadence ${got}, expected ${want}`); };
  const APART = 'a-b----', TOGETHER = 'ab-----';
  // one fixture per area, on two labels that both read 'full' (the exempt bucket)
  for (const [area, lift] of [['push', 'Flat Barbell Press'], ['pull', 'Barbell Row'], ['legs', 'Barbell Back Squat']])
    expect(`two days sharing a ${area} lift`, week('build_muscle', day('a', 'Push + Pull', C(lift)), day('b', 'Pull + Push', C(lift))), APART);
  expect('two same-named days with no shared area', week('build_muscle', day('a', 'Full Body', C('Flat Barbell Press')), day('b', 'Full Body', C('Barbell Back Squat'))), TOGETHER);
  expect('a shared ISOLATION lift does not count', week('build_muscle', day('a', 'Full Body', C('Flat Barbell Press'), I('Leg Extension')), day('b', 'Full Body', C('Barbell Back Squat'), I('Cable Lateral Raise'))), TOGETHER);
  expect('a day with no big lift keeps its label bucket', week('build_muscle', day('a', 'Upper', I('Cable Lateral Raise')), day('b', 'Upper', I('Cable Lateral Raise'))), APART);
  // the live generator, per goal: 48/36h goals spread the two full-body days, 24h goals do not
  for (const [goal, want] of [['build_muscle', 'day1-day2----'], ['transform', 'day1-day2----'], ['strength', 'day1-day2----'], ['fat_burn', 'day1day2-----'], ['maintenance', 'day1day2-----']])
    for (const sex of ['male', 'female']) for (const tier of ['full_gym', 'hotel_gym', 'home'])
      expect(`generated ${goal}/2d/${sex}/${tier}`, computeWeekCadence(2, goal, getProgram(goal, 2, 12, sex, tier, 'balanced', null, null, { week: 1, phase: 0 })).map(x => x === 'rest' ? '-' : x).join(''), want);
  // 4+ days are unchanged: two 'full' hybrid days may still sit next to each other
  const four = [1, 2, 3, 4].map(n => day('d' + n, 'Push + Pull', C('Flat Barbell Press')));
  expect('a 4-day week keeps the label buckets', computeWeekCadence(4, 'build_muscle', four).map(x => x === 'rest' ? '-' : x).join(''), 'd1d2-d3d4--');
  areaLine = '  [BUG-164] 2-3 day weeks: areas from big lifts (push/pull/legs fixtures, 30 generated 2-day weeks, 4-day unchanged)';
}

console.log('CADENCE REGRESSION GUARD — BUG-30 weekday spread stays fixed\n');
console.log(`  ${checked} goal×day-count cadences checked (2-6 day, all hard — 6-day fixed 2026-07-23)`);
console.log(inertLine);
console.log(areaLine);
if (failures.length) {
  console.log(`\n${failures.length} CADENCE REGRESSION(S) — BUG-30 cadence guarantees or the BUG-162 [C-inert] pin:`);
  for (const f of failures) console.log(`  ✗ ${f}`);
  process.exit(1);
}
console.log('\nAll BUG-30 cadence guarantees hold (no consecutive-days regression, no phantom days). ✓');
process.exit(0);
