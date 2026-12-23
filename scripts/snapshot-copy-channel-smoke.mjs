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
//   S2/S3  so do the cardio finisher's duration (a field no day field list names)
//          and the day rationale
//
// DOES NOT COVER: `duration` and `cardioDesc` on day arrays (in neither hash, see
// program-snapshot.mjs), an array-valued side output (none exists today), or whether any program is correct — see program-snapshot.mjs.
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
  for (const { combo, args } of combos()) {
    const inDays = has(api.getProgram(...args));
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
} catch (e) {
  check('RUN', false, e.message);
} finally {
  rmSync(work, { recursive: true, force: true });
}
console.log(failures ? `\nsnapshot-copy-channel-smoke: ${failures} FAILED` : '\nsnapshot-copy-channel-smoke: PASS');
process.exit(failures ? 1 : 0);
