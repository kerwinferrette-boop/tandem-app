#!/usr/bin/env node
/**
 * injury-vocabulary-smoke.mjs — BUG-199: the injury words Kerwin approved change the workout.
 *
 * Ruling 2026-12-25, card bug-199-areas, option A: "low back", "back pain", "ACL" and "meniscus"
 * reach the back and knee rules; neck loses overhead pressing; hamstring loses deadlift-type lifts
 * and Nordic curls (Good Morning is one: its own cue says "same pattern as RDL"), and Glute-Ham
 * Raise too (card bug-199-hamstring, option A, 2026-12-28). Ankle and
 * Achilles are held until home has a replacement, so they must still block nothing here and the
 * field must keep saying it does not understand them.
 *
 * Expected lift names are written out below. Runs the real programs.js from the working tree.
 */
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const code = readFileSync(join(root, 'programs.js'), 'utf8');
const P = vm.runInNewContext(`(function(){ ${code}; return { EXERCISE_BANK, makeInjuryBlocked, injuryTextUnderstood, getProgram, getSingleDay, getExerciseSubstitutes }; })()`, { console });

const fails = [];
const KNEE = ['Walking Lunge'];
const BACK = ['Barbell Deadlift', 'Barbell Row', 'Good Morning'];
const NECK = ['Barbell Overhead Press', 'Arnold Press', 'Push Press', 'Z-Press', 'Seated DB Shoulder Press', 'Band Overhead Press'];
const HAM = ['Barbell Deadlift', 'Romanian Deadlift', 'DB RDL', 'Single-Leg Romanian Deadlift', 'Good Morning', 'Nordic Curl', 'Glute-Ham Raise'];
const CASES = [
  [['ACL', 'torn ACL', 'meniscus', 'meniscus tear'], KNEE],
  [['low back', 'low-back pain', 'lower-back', 'back pain'], BACK],
  [['neck', 'Neck pain', 'cervical disc'], NECK],
  [['hamstring', 'Hamstrings', 'pulled hammy'], HAM],
];
for (const [words, lifts] of CASES) for (const w of words) {
  if (!P.injuryTextUnderstood(w)) fails.push(`"${w}" is not understood`);
  const blocked = P.makeInjuryBlocked(w);
  for (const n of lifts) if (!blocked(n)) fails.push(`"${w}" does not block ${n}`);
}
// lifts that must survive: the rules are narrow
for (const [w, n] of [['neck', 'Flat Barbell Press'], ['neck', 'Landmine Press'], ['hamstring', 'Reverse Nordic'], ['hamstring', 'Slider Leg Curl'], ['upper back pain', 'Barbell Deadlift']])
  if (P.makeInjuryBlocked(w)(n)) fails.push(`"${w}" wrongly blocks ${n}`);
// the words match as words, not inside others
for (const w of ['slow back', 'below back', 'shallow back', 'yellow background', 'upperback pain'])
  if (P.makeInjuryBlocked(w)('Barbell Deadlift')) fails.push(`"${w}" wrongly reads as a back injury`);
// held by the ruling
for (const w of ['ankle', 'achilles']) {
  if (P.injuryTextUnderstood(w)) fails.push(`"${w}" reads as understood, but no rule was approved for it`);
}

// no banned lift reaches a weekly plan, a one-off or a swap list
let days = 0;
for (const [w, lifts] of [['neck', NECK], ['hamstring', HAM]]) {
  const see = (day) => {
    days++;
    const names = day.blocks.flatMap(b => b.exs.map(e => e.name));
    if (!names.length) fails.push(`${w}: a day came out empty`);
    for (const n of names) if (lifts.includes(n)) fails.push(`${w}: ${n} was still programmed`);
  };
  for (const goal of ['build_muscle', 'fat_burn', 'transform', 'strength', 'maintenance'])
    for (const d of [2, 3, 4, 5, 6]) for (const sex of ['male', 'female']) for (const tier of ['full_gym', 'hotel_gym', 'home'])
      P.getProgram(goal, d, 8, sex, tier, 'balanced', w, null, null).forEach(see);
  for (const tier of ['full_gym', 'hotel_gym', 'home']) for (const focus of ['push', 'pull', 'legs', 'upper', 'lower', 'full_body', 'chest', 'back', 'shoulders', 'arms', 'glutes', 'core']) {
    const day = P.getSingleDay(focus, { tier, injuries: w });
    if (day?.blocks) see(day);
  }
  for (const e of Object.values(P.EXERCISE_BANK)) for (const s of P.getExerciseSubstitutes(e.name, 'full_gym', w, 50))
    if (lifts.includes(s.name)) fails.push(`${w}: ${s.name} offered as a swap for ${e.name}`);
}

if (fails.length) {
  console.error(`BUG-199 injury vocabulary: ${fails.length} FAILURE(S)`);
  for (const f of [...new Set(fails)].slice(0, 20)) console.error('  ✗ ' + f);
  process.exit(1);
}
console.log(`BUG-199 injury vocabulary: all approved words block their lifts; ${days} generated days carry none ✓`);
