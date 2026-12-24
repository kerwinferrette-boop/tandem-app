#!/usr/bin/env node
// ═══════════════════════════════════════════════════════
// snapshot-copy-channel-smoke.mjs — BUG-306.
//
// THE DEFECT. program-snapshot.mjs keeps coaching copy (why/cues) out of its
// structural hash, but it stringified buildDynamicProgram's `.shouldersArmsDay`
// side output whole, so that day's why/cues counted as STRUCTURE: a copy-only
// edit to one exercise read as 300 changed programs. The copy hash, meanwhile,
// read getProgram() only, so copy that lives only on the engine side was on
// neither channel the moment the structural half was fixed. Both are held here.
//
// HOW. program-snapshot.mjs exports nothing and exits at module scope, so this
// runs the WORKING TREE's copy of it as a subprocess in a scratch directory,
// against programs.js plus one appended statement (the mutation). Nothing in the
// repo is written. Each run's per-combo hashes are diffed against an unmutated run.
//
// ASSERTIONS
//   C1/C2  a bank why / cues edit moves no structural hash, and moves copyHash on
//          exactly the combos that emit that exercise (counted here, from the
//          generator's own output, not from the snapshot script)
//   C3     a why edit that exists ONLY on the side output: structure still, copyHash moves
//   C5     a why edit that exists ONLY on getProgram()'s days: same, copyHash moves
//   C4     the reviewer's view of C1: check mode exits 0 and prints the copy note
//   S1     the side output's own decisions STILL move the structural hash. One sweep,
//          one field per goal: name, r, w, sets, block label
//   S2/S3  so do the cardio finisher's duration and the day rationale
//   D1-D6  BUG-312: a change to a day-array field the lists used to miss (cardio
//          duration, rest, authoredRest, supersetGroup, tier, block superset), one
//          sweep each, moves the getProgram structural hash on exactly the combos
//          that emit it
//
//   U1-U3  a new, unlisted day, block or exercise field fails the run by name
//
// DOES NOT COVER: a new field that only appears on combos outside the sweep, an
// array-valued side output (none exists today), or whether any program is correct — see program-snapshot.mjs.
// Run: node scripts/snapshot-copy-channel-smoke.mjs
// ═══════════════════════════════════════════════════════
import vm from 'node:vm';
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { combos, GOALS } from './lib/persona-combos.mjs';

const scripts = dirname(fileURLToPath(import.meta.url));
const code = readFileSync(resolve(scripts, '..', 'programs.js'), 'utf8');
const BANK_KEY = 'ez-bar-curl';   // emitted on the side output, and on getProgram() days for fewer combos

// Wraps the engine so `edit(day)` runs on the side output only.
const onSideDay = (edit) => `
buildDynamicProgram = (function (orig) { return function () {
  const out = orig.apply(this, arguments);
  if (out && out.shouldersArmsDay) (${edit})(out.shouldersArmsDay, [].slice.call(arguments));
  return out;
}; })(buildDynamicProgram);`;
const everyEx = (body) => `function (day) { for (const b of day.blocks) for (const ex of b.exs) { ${body} } }`;

const MUTATIONS = {
  base:       '',
  bankWhy:    `\nEXERCISE_BANK['${BANK_KEY}'].why += ' PROBE';`,
  bankCues:   `\nEXERCISE_BANK['${BANK_KEY}'].cues.push('PROBE');`,
  sideWhy:    onSideDay(everyEx(`ex.why = ex.why + ' PROBE';`)),
  daysWhy:    `
getProgram = (function (orig) { return function () {
  const out = orig.apply(this, arguments);
  for (const day of out) for (const b of day.blocks) for (const ex of b.exs) ex.why = ex.why + ' PROBE';
  return out;
}; })(getProgram);`,
  sideFields: onSideDay(`function (day, args) {
    const goal = ${JSON.stringify(GOALS)}.find(g => args.includes(g));
    const b = day.blocks[0], ex = b.exs[0];
    ({ fat_burn() { ex.name += ' PROBE'; }, build_muscle() { ex.r += 1; }, transform() { ex.w = 999; },
       strength() { ex.sets += 1; }, maintenance() { b.label += ' PROBE'; } })[goal]();
  }`),
  sideDur:    onSideDay(everyEx(`if (ex.duration) ex.duration = ex.duration + 1;`)),
  sideReason: onSideDay(`function (day) { day.rationale = day.rationale + ' PROBE'; }`),
};

// BUG-312: one mutation per field, on getProgram()'s day arrays.
const DAY_FIELDS = [['D1', 'duration'], ['D2', 'rest'], ['D3', 'authoredRest'], ['D4', 'supersetGroup'], ['D5', 'tier']];
const onDays = (body) => `
getProgram = (function (orig) { return function () {
  const out = orig.apply(this, arguments);
  for (const day of out) for (const b of day.blocks) { ${body} }
  return out;
}; })(getProgram);`;
for (const [, f] of DAY_FIELDS) MUTATIONS[`day_${f}`] = onDays(`for (const ex of b.exs) if (ex.${f} !== undefined) ex.${f} = ex.${f} + 'x';`);
MUTATIONS.day_blockSuperset = onDays('if (b.superset) b.superset = false;');

const work = mkdtempSync(join(tmpdir(), 'snapshot-copy-'));
let failures = 0;
const check = (id, ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${msg}`); if (!ok) failures++; };

function run(dir, args) {
  return new Promise((done) => {
    const p = spawn(process.execPath, [join(dir, 'scripts', 'program-snapshot.mjs'), ...args]);
    let out = '';
    p.stdout.on('data', d => { out += d; }); p.stderr.on('data', d => { out += d; });
    p.on('error', e => done({ status: -1, out: String(e) }));
    p.on('close', status => done({ status, out }));
  });
}
const baselineOf = (dir) => join(dir, 'scripts', 'snapshots', 'program-snapshot.json');

async function sweep(name) {
  const dir = join(work, name);
  mkdirSync(join(dir, 'scripts', 'snapshots'), { recursive: true });
  cpSync(join(scripts, 'program-snapshot.mjs'), join(dir, 'scripts', 'program-snapshot.mjs'));
  cpSync(join(scripts, 'lib'), join(dir, 'scripts', 'lib'), { recursive: true });
  writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
  writeFileSync(join(dir, 'programs.js'), code + MUTATIONS[name]);
  const r = await run(dir, ['--update']);
  if (r.status !== 0) throw new Error(`snapshot run "${name}" exited ${r.status}:\n${r.out}`);
  return JSON.parse(readFileSync(baselineOf(dir), 'utf8')).perCombo;
}

try {
  // Independent count: which combos emit the probe exercise, and where.
  const api = vm.runInNewContext(`(function() { ${code}; return { getProgram, buildDynamicProgram, EXERCISE_BANK }; })()`,
    { console: { log() {}, warn() {}, error() {} } });
  const probeName = api.EXERCISE_BANK[BANK_KEY].name;
  const has = (days) => (days || []).some(d => (d.blocks || []).some(b => (b.exs || []).some(e => e.name === probeName)));
  const emits = new Set(), withSide = new Set(); let sideOnly = 0;
  const carries = Object.fromEntries([...DAY_FIELDS.map(([, f]) => f), 'blockSuperset'].map(f => [f, new Set()]));
  for (const { combo, args } of combos()) {
    const gp = api.getProgram(...args);
    for (const day of gp) for (const b of day.blocks) {
      if (b.superset) carries.blockSuperset.add(combo);
      for (const ex of b.exs) for (const [, f] of DAY_FIELDS) if (ex[f] !== undefined) carries[f].add(combo);
    }
    const inDays = has(gp);
    const engine = api.buildDynamicProgram(...args) || [];
    const inEngine = has(engine), inSide = has([engine.shouldersArmsDay || {}]);
    if (engine.shouldersArmsDay) withSide.add(combo);
    if (inDays || inEngine || inSide) emits.add(combo);
    if (inSide && !inDays && !inEngine) sideOnly++;
  }

  const names = Object.keys(MUTATIONS);
  const got = Object.fromEntries((await Promise.all(names.map(sweep))).map((v, i) => [names[i], v]));
  const all = Object.keys(got.base);
  const moved = (name, field) => all.filter(c => got[name][c][field] !== got.base[c][field]);
  const structMoved = (name) => moved(name, 'getProgram').length + moved(name, 'buildDynamicProgram').length;

  check('C0', sideOnly > 0 && withSide.size > 0, `${withSide.size} combo(s) have a side output; the probe exercise reaches ${sideOnly} through it alone, so nothing below is vacuous`);
  for (const [id, name] of [['C1', 'bankWhy'], ['C2', 'bankCues']]) {
    const copy = moved(name, 'copyHash');
    check(id, structMoved(name) === 0 && copy.length === emits.size && copy.every(c => emits.has(c)),
      `${name}: structural hashes moved ${structMoved(name)} (want 0); copyHash moved ${copy.length} (want the ${emits.size} emitting combos)`);
  }
  check('C3', structMoved('sideWhy') === 0 && moved('sideWhy', 'copyHash').length === withSide.size,
    `sideWhy: structural hashes moved ${structMoved('sideWhy')} (want 0); copyHash moved ${moved('sideWhy', 'copyHash').length} (want ${withSide.size})`);
  check('C5', structMoved('daysWhy') === 0 && moved('daysWhy', 'copyHash').length === all.length,
    `daysWhy: structural hashes moved ${structMoved('daysWhy')} (want 0); copyHash moved ${moved('daysWhy', 'copyHash').length} (want ${all.length})`);

  cpSync(baselineOf(join(work, 'base')), baselineOf(join(work, 'bankWhy')));
  const seen = await run(join(work, 'bankWhy'), []);
  check('C4', seen.status === 0 && seen.out.includes(`changed in ${emits.size} combo(s)`),
    `check mode on a copy-only edit: exit ${seen.status} (want 0), note names ${(seen.out.match(/changed in (\d+) combo/) || [])[1] ?? 'no'} combo(s) (want ${emits.size})`);

  for (const [id, name] of [['S1', 'sideFields'], ['S2', 'sideDur'], ['S3', 'sideReason']]) {
    const n = moved(name, 'buildDynamicProgram').length;
    check(id, n === withSide.size, `${name}: buildDynamicProgram structural hash moved on ${n} (want ${withSide.size})`);
  }
  for (const [id, f] of [...DAY_FIELDS, ['D6', 'blockSuperset']]) {
    const m = moved(`day_${f}`, 'getProgram');
    check(id, carries[f].size > 0 && m.length === carries[f].size && m.every(c => carries[f].has(c)),
      `${f}: getProgram structural hash moved on ${m.length} (want the ${carries[f].size} combos that emit it)`);
  }
  // A field nobody listed must stop the gate, not slip past it.
  for (const [id, lvl, target] of [['U1', 'exercise', 'day.blocks[0].exs[0]'], ['U2', 'block', 'day.blocks[0]'], ['U3', 'day', 'day']]) {
    const dir = join(work, `unknown_${lvl}`);
    mkdirSync(join(dir, 'scripts', 'snapshots'), { recursive: true });
    cpSync(join(scripts, 'program-snapshot.mjs'), join(dir, 'scripts', 'program-snapshot.mjs'));
    cpSync(join(scripts, 'lib'), join(dir, 'scripts', 'lib'), { recursive: true });
    writeFileSync(join(dir, 'package.json'), '{"type":"module"}');
    writeFileSync(join(dir, 'programs.js'), code + `
getProgram = (function (orig) { return function () {
  const out = orig.apply(this, arguments);
  for (const day of out) ${target}.probeField = 1;
  return out;
}; })(getProgram);`);
    const r = await run(dir, ['--update']);
    check(id, r.status !== 0 && r.out.includes(`unwatched ${lvl} field "probeField"`),
      `a new ${lvl} field nobody listed fails the gate (exit ${r.status})`);
  }
} catch (e) {
  check('RUN', false, e.message);
} finally {
  rmSync(work, { recursive: true, force: true });
}
console.log(failures ? `\nsnapshot-copy-channel-smoke: ${failures} FAILED` : '\nsnapshot-copy-channel-smoke: PASS');
process.exit(failures ? 1 : 0);
