#!/usr/bin/env node
// ═══════════════════════════════════════════════════════
// related-lift-smoke.mjs — REGRESSION GUARD for BUG-290 (Kerwin ruling 2026-12-06, "2. B":
// "rework it so no muscle drops below its floor").
//
// THE RULE (the SHOULD). D35: a weekly volume floor is met by SPREADING across exercises, never
// by stacking one lift past PER_EXERCISE_SET_CEILING (6; Ratamess 2009 ACSM position stand,
// doi:10.1249/MSS.0b013e3181915670; Krieger 2010, doi:10.1519/JSC.0b013e3181d4d436; Hackett 2018,
// doi:10.3390/sports6010007). D6b: every major muscle meets the goal's weekly MEV. The standing
// D33/D6d ruling: where a week has too few lifts for a muscle, the engine adds a RELATED LIFT,
// not more sets on the one lift present.
//
// THE DEFECT (measured on c536747, rotation weeks 1-12 x every experience/duration value): 2-day
// weeks put all lateral_delt volume on one overhead press at 8-10 sets (Band Overhead Press at
// home; Barbell/DB at the other tiers) in 15552 program-weeks; the same shape stacked chest,
// hamstring and glute lifts wherever the bank had an unused related isolation. The first fix
// (one named build2 slot) was held because trim-to-fit then dropped hamstring below MEV in 6
// combos. The shipped mechanism is addRelatedLifts() in programs.js, run on the final week of every
// day count, with every trim and short-session DECISION made on the pass-free build.
//
// MUTATION-TESTED before registration (SC-38/SC-45; each on a COPY via RELATED_LIFT_SRC or
// RELATED_LIFT_FIXTURE, every anchor matched exactly once and its landed line printed; the
// commit body lists the counts):
//   addRelatedLifts() returns its input            => R1 8560, R2 1370
//   the untrimmed DECISION build made with the pass => R2 60
//   pair search removed                            => R2 36
//   `shortfall` tie-break removed                  => R2 326
//   short-session seed loop removed                => R2 190
//   short-session `reference` floors ignored       => R2 36
//   accessory rotation made weekly                 => R0 750 (and R2 234)
//   D8 MAV guard removed                           => R2 8 (scripts/doctrine.mjs's D8 is the
//                                                     cap's owner; this only sees the floor it costs)
//   fixture `count` edited                         => R3
//   one pinned below-MEV muscle deleted            => R2 1
// R1 has no mutation that fails it ALONE: every way found to break the spread also moves a
// floor. It is proven by the first line above and by c536747 itself (R1 8,560, R2 1,370 against the BUG-290 pin).
// BUG-294 (R4), each on a copy of the fixed engine with this fixture:
//   the shoulder rule also bans "single-arm band"  => R4 556
//   the new lift's tier moved off home             => R4 556
//   the related picker cannot reach relatedOnly    => R1 422, R4 556
//   relatedOnly ignored by the template slots      => R2 70 (the 30-minute lat_dorsi loss)
// R4 is RED on c536747 (R4 4,222) and on the BUG-290 commit alone (R4 556).
//
// SWEEP. combos() (scripts/lib/persona-combos.mjs, the one matrix) x the training weeks that
// represent every accessory-rotation state of a WEEKS-long program x experience {unset, beginner}
// x duration {unset, 30, 60}. The week list is DERIVED from ACC1_PHASE_WEEKS / ACC_PHASE_WEEKS /
// deloadWeeks() (first training week of each distinct rotation block), never typed in, and R0
// proves on a sample that every other training week equals its representative. Experience
// 'intermediate'/'advanced' normalize to the same selection as unset (normalizeExperience) and
// were measured identical in sets and credit on all 151,200 sweep programs (2026-12-06); beginner
// drops a slot (D28), so it is swept. Deload weeks are NOT in the floor ratchet: D4 halves
// volume on purpose, so MEV is not that week's floor (base c536747 is below MEV on most muscles
// in every deload week).
//
// ASSERTIONS.
//   R0  representative weeks really represent: on every 7th combo, each training week 1..WEEKS
//       produces the same program as its block's representative. Fails closed if rotation
//       cadence changes and the derived list stops covering it.
//   R1  no RELIEVABLE stack: a lift above the ceiling fails when some muscle t it trains as a
//       primary mover cannot reach MEV with the week's own primary-t lifts held at the ceiling AND
//       the bank holds an isolation that trains t as a primary mover, is legal at the tier, passes
//       makeInjuryBlocked() for the profile, and is not already in the week. Computed from
//       EXERCISE_BANK tags + VOLUME_LANDMARKS only, never from addRelatedLifts() itself, so the
//       gate does not rubber-stamp the code under test.
//       NOT asserted for a goal with a cited MAV cap (maintenance, D8): there a related lift can
//       push another muscle past MAV (measured: a glute bridge relieving a 9-set maintenance DB RDL
//       put quad over 15), the cap outranks the plateau, and this oracle cannot see the cap without
//       running the volume pass. Those stacks are counted and printed, not failed.
//   R2  FLOOR RATCHET: per program, the set of major muscles below MEV must be a subset of the
//       set pinned in scripts/fixtures/bug290-floor-ratchet.json. The fixture was written from
//       the fixed engine; its below-MEV set is a subset of c536747's on every key (measured, see
//       the BUG-290 commit). A muscle may come up to its floor; none may fall off it.
//       Regenerate ONLY with --write-fixture, and only when the set shrank or a growth has a
//       written justification.
//   R4  BUG-294: no lift that trains lateral_delt as a primary mover is above the ceiling, for
//       ANY goal (maintenance included, no MAV exemption). Before BUG-294 the home tier held one
//       lateral-delt isolation (Band Lateral Raise); the related-lift pass had nothing to add when
//       the shoulder profile banned the band overhead press and the rotation put rear-delt work in
//       the push day's acc3, so 3/4/5-day home shoulder programs still stacked one raise at 8-10
//       sets. Single-Arm Band Lateral Raise is the second home-tier choice the pass can reach.
//   R3  fixture integrity: the fixture parses, its count matches its keys, and it was pinned for
//       this sweep (same program count and week list).
//
// Runs on worker threads (one per CPU, at most 4) because the sweep is 25,200 getProgram calls.
// RELATED_LIFT_SRC=<path> reads a copy of programs.js instead, RELATED_LIFT_FIXTURE=<path> a copy of
// the fixture (mutation tests run on copies, never on the working tree — SC-40).
// ═══════════════════════════════════════════════════════
import vm from 'vm';
import os from 'os';
import { readFileSync, writeFileSync } from 'fs';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { Worker, isMainThread, parentPort, workerData } from 'worker_threads';
import { combos, WEEKS, TIER_ORDER } from './lib/persona-combos.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = process.env.RELATED_LIFT_SRC || join(root, 'programs.js');
const FIXTURE = process.env.RELATED_LIFT_FIXTURE || join(root, 'scripts', 'fixtures', 'bug290-floor-ratchet.json');
const EXPERIENCES = [null, 'beginner'];
const DURATIONS = [null, 30, 60];

const load = () => vm.runInNewContext(
  `(function() { ${readFileSync(SRC, 'utf8')}; return { getProgram, EXERCISE_BANK, MAJOR_MUSCLE_GROUP_TOKENS,
     VOLUME_LANDMARKS, PER_EXERCISE_SET_CEILING, makeInjuryBlocked, ACC_PHASE_WEEKS, ACC1_PHASE_WEEKS, deloadWeeks }; })()`,
  { console: { log() {}, warn() {}, error: console.error } });

const repWeeks = (C) => {
  const dl = C.deloadWeeks(WEEKS), seen = new Map();
  for (let w = 1; w <= WEEKS; w++) {
    if (dl.has(w)) continue;
    const k = `${Math.floor((w - 1) / C.ACC1_PHASE_WEEKS)}|${Math.floor((w - 1) / C.ACC_PHASE_WEEKS)}`;
    if (!seen.has(k)) seen.set(k, w);
  }
  return { reps: [...seen.values()], repOf: (w) => seen.get(`${Math.floor((w - 1) / C.ACC1_PHASE_WEEKS)}|${Math.floor((w - 1) / C.ACC_PHASE_WEEKS)}`), dl };
};

if (!isMainThread) {
  const C = load();
  const CAP = C.PER_EXERCISE_SET_CEILING;
  const byName = {}; for (const e of Object.values(C.EXERCISE_BANK)) if (e && e.name) byName[e.name] = e;
  const hit = (m, t) => m === t || m.startsWith(t + '_');
  const weightOf = (name, t) => { const g = byName[name]?.muscleGroups || {};
    return (g.primary || []).filter(m => hit(m, t)).length + 0.5 * (g.secondary || []).filter(m => hit(m, t)).length; };
  const isos = Object.values(C.EXERCISE_BANK).filter(e => e.category === 'isolation');
  const { reps, repOf, dl } = repWeeks(C);
  const all = [...combos()];
  const out = { r0: [], r1: [], r4: [], below: {}, n: 0, over: 0, latOver: 0, latOver2d: 0, mavHeld: 0 };
  const sig = (p) => JSON.stringify(p.map(d => d.blocks.map(b => (b.exs || []).map(e => e && `${e.name}x${e.sets}`))));
  for (let i = workerData.from; i < workerData.to; i++) {
    const c = all[i];
    const lm = C.VOLUME_LANDMARKS[c.goal];
    const blocked = C.makeInjuryBlocked(c.injury.value);
    const tierIdx = TIER_ORDER.indexOf(c.tier);
    if (i % 7 === 0) {   // R0
      const repSig = {};
      for (const w of reps) repSig[w] = sig(C.getProgram(...c.args.slice(0, 8), { week: w, phase: 0 }));
      for (let w = 1; w <= WEEKS; w++) if (!dl.has(w) && !reps.includes(w)
        && sig(C.getProgram(...c.args.slice(0, 8), { week: w, phase: 0 })) !== repSig[repOf(w)]) out.r0.push(`${c.combo}/wk${w} != wk${repOf(w)}`);
    }
    for (const w of reps) for (const exp of EXPERIENCES) for (const dur of DURATIONS) {
      const key = `${c.combo}/exp=${exp ?? 'unset'}/min=${dur ?? 'unset'}/wk=${w}`;
      const p = C.getProgram(...c.args.slice(0, 8), { week: w, phase: 0 }, exp, null, dur);
      out.n++;
      const lifts = p.flatMap(d => (d.blocks || []).filter(b => !b.cardio).flatMap(b => b.exs || [])).filter(e => e && !e.isCore && !e.cardioOnly);
      const names = new Set(lifts.map(e => e.name));
      const weekly = {};
      for (const e of lifts) for (const t of C.MAJOR_MUSCLE_GROUP_TOKENS) weekly[t] = (weekly[t] || 0) + e.sets * weightOf(e.name, t);
      const below = C.MAJOR_MUSCLE_GROUP_TOKENS.filter(t => (weekly[t] || 0) < lm.mev);
      if (below.length) out.below[key] = below;
      for (const L of lifts) {
        if (L.sets <= CAP) continue;
        out.over++;
        if (weightOf(L.name, 'lateral_delt') >= 1) { out.latOver++; if (c.days === 2) out.latOver2d++; out.r4.push(`${key} — ${L.sets}x ${L.name}`); }
        if (lm.mav) { out.mavHeld++; continue; }
        for (const t of C.MAJOR_MUSCLE_GROUP_TOKENS) {
          if (weightOf(L.name, t) < 1) continue;
          if (CAP * lifts.filter(e => weightOf(e.name, t) >= 1).length >= lm.mev) continue;
          const rel = isos.find(e => TIER_ORDER.indexOf(e.tier) <= tierIdx && !blocked(e.name) && !names.has(e.name)
            && (e.muscleGroups.primary || []).some(m => hit(m, t)));
          if (rel) { out.r1.push(`${key} — ${L.sets}x ${L.name}: ${t} could take ${rel.name}`); break; }
        }
      }
    }
  }
  parentPort.postMessage(out);
} else {
  const C = load();
  const { reps } = repWeeks(C);
  const all = [...combos()];
  const N = Math.max(1, Math.min(4, (os.availableParallelism ? os.availableParallelism() : os.cpus().length)));
  const size = Math.ceil(all.length / N);
  const parts = await Promise.all(Array.from({ length: N }, (_, k) => new Promise((res, rej) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { from: k * size, to: Math.min(all.length, (k + 1) * size) } });
    w.once('message', res); w.once('error', rej);
    w.once('exit', code => { if (code !== 0) rej(new Error(`worker exited ${code}`)); });
  })));
  const agg = { r0: [], r1: [], r4: [], below: {}, n: 0, over: 0, latOver: 0, latOver2d: 0, mavHeld: 0 };
  for (const p of parts) { agg.r0.push(...p.r0); agg.r1.push(...p.r1); agg.r4.push(...p.r4); Object.assign(agg.below, p.below);
    agg.n += p.n; agg.over += p.over; agg.mavHeld += p.mavHeld; agg.latOver += p.latOver; agg.latOver2d += p.latOver2d; }
  const expected = all.length * reps.length * EXPERIENCES.length * DURATIONS.length;
  const fail = [];
  const must = (cond, msg) => { if (!cond) fail.push(msg); };
  must(agg.n === expected, `sweep ran ${agg.n} programs, expected ${expected} — a worker dropped its share`);
  must(agg.r0.length === 0, `R0: ${agg.r0.length} training week(s) differ from their rotation block's representative, `
    + `so the derived week list (${reps.join(',')}) no longer covers the program:\n` + agg.r0.slice(0, 10).map(s => `      ${s}`).join('\n'));
  must(agg.r1.length === 0, `R1: ${agg.r1.length} lift(s) above the ${C.PER_EXERCISE_SET_CEILING}-set ceiling while the bank `
    + `held a legal related isolation for the muscle they were stacked to carry (BUG-290 — spread, don't stack):\n`
    + agg.r1.slice(0, 15).map(s => `      ${s}`).join('\n'));
  must(agg.r4.length === 0, `R4: ${agg.r4.length} lateral_delt-primary lift(s) above the ${C.PER_EXERCISE_SET_CEILING}-set `
    + `ceiling (BUG-294 — every tier and injury profile has two legal lateral raises to spread over):\n`
    + agg.r4.slice(0, 15).map(s => `      ${s}`).join('\n'));
  if (process.argv.includes('--write-fixture')) {
    const keys = Object.keys(agg.below).sort();
    writeFileSync(FIXTURE, JSON.stringify({
      _comment: 'BUG-290 floor ratchet. Key: combo/exp/min/wk from scripts/related-lift-smoke.mjs\'s sweep; value: the major muscles below the goal\'s weekly MEV in that program. Keys with no muscle below MEV are listed in `clean`. The gate fails if a live program has a muscle below MEV that is not listed here (a muscle fell off its floor). Regenerate ONLY with `node scripts/related-lift-smoke.mjs --write-fixture`, and only when the set shrank or a growth is justified in writing.',
      generated: new Date().toLocaleDateString('en-CA'),
      weeks: reps, experiences: EXPERIENCES.map(e => e ?? 'unset'), durations: DURATIONS.map(d => d ?? 'unset'),
      programs: agg.n, count: keys.length,
      below: Object.fromEntries(keys.map(k => [k, agg.below[k]])),
    }) + '\n');
    console.log(`--write-fixture: pinned ${keys.length} program(s) with a muscle below MEV, of ${agg.n}`);
  } else {
    let pinned = null;
    try { pinned = JSON.parse(readFileSync(FIXTURE, 'utf8')); } catch (err) {
      fail.push(`R3: could not read ${FIXTURE} (${err.message}); regenerate deliberately with --write-fixture`);
    }
    if (pinned) {
      must(pinned.count === Object.keys(pinned.below || {}).length && pinned.programs === expected
        && JSON.stringify(pinned.weeks) === JSON.stringify(reps),
        `R3: fixture inconsistent (count ${pinned.count}, programs ${pinned.programs}, weeks ${pinned.weeks}) vs `
        + `${Object.keys(pinned.below || {}).length} keys, ${expected} programs, weeks ${reps}`);
      const fell = [];
      for (const [k, b] of Object.entries(agg.below)) {
        const pin = new Set(pinned.below[k] || []);
        for (const t of b) if (!pin.has(t)) fell.push(`${k} — ${t}`);
      }
      must(fell.length === 0, `R2: ${fell.length} muscle-week(s) fell BELOW the goal's MEV floor that the pinned `
        + `program met (Kerwin 2026-12-06: no muscle drops below its floor):\n` + fell.slice(0, 15).map(s => `      ${s}`).join('\n'));
      const rose = Object.entries(pinned.below).reduce((n, [k, b]) => n + b.filter(t => !(agg.below[k] || []).includes(t)).length, 0);
      if (rose) console.log(`  ratchet: ${rose} pinned muscle-week(s) now meet MEV — re-run with --write-fixture to lock it in`);
    }
  }
  console.log(`Related lift (BUG-290): ${agg.n} programs = ${all.length} combos x weeks ${reps.join(',')} x experience `
    + `{unset, beginner} x duration {unset, 30, 60}`);
  console.log(`  lifts above the ${C.PER_EXERCISE_SET_CEILING}-set ceiling: ${agg.over} (lateral_delt-primary: ${agg.latOver}, `
    + `of which 2-day: ${agg.latOver2d}); relievable: ${agg.r1.length}; under a MAV cap, not judged: ${agg.mavHeld}; programs with a muscle below MEV: ${Object.keys(agg.below).length}`);
  if (fail.length) {
    console.error('\nRELATED LIFT: FAIL');
    for (const f of fail) console.error('  ✗ ' + f);
    process.exit(1);
  }
  console.log('Related lift: PASS — no stack the bank could have spread, and no muscle fell below its MEV floor.');
}
