#!/usr/bin/env node
// calf-why-provenance-smoke.mjs — BUG-287 (exercise-science ingestion).
//
// The calf why strings claimed calves / the soleus are "slow-twitch dominant" and "only
// respond to volume / high reps (15-25)", with no source. They now carry what Kinoshita et
// al. 2023 (Front Physiol 14:1272106, DOI 10.3389/fphys.2023.1272106, PMC10753835) measured
// by MRI over 12 weeks: standing (straight-knee) raises grew the gastrocnemius far more than
// seated (bent-knee) raises, while soleus growth did not differ.
//
// Four assertions, each must hold:
//   [a] no line of any calf entry (bank or static, why or cues) claims a fibre type or that
//       calves grow only from volume / high reps; the walk's entry count must equal a
//       newline-tolerant name: count (22 on 2026-11-30); no slow-twitch
//       claim on any non-comment line of programs.js or tandem.html. (Entity-keyed after two
//       spelling-keyed sweeps missed instances — SC-70, SC-75.)
//       KNOWN LIMIT (independent verifier, 2026-11-30): the claim test is a word list, so a NEW
//       phrasing ("calves need 20+ reps", "oxidative fibres", "volume wins") passes. It guards the
//       wordings found on main, not the claim in every wording; the stronger rule — any calf
//       why/cue naming volume, rep counts or a fibre type must carry a citation on its entry —
//       is filed as a follow-up row.
//   [b] seated-calf-raise's why does not match /high reps|15.25/i and none of its cues
//       matches /high reps/i
//   [c] the seated-calf-raise SOURCE block — from the end of the previous bank entry (the
//       last '},' before its key) up to the 'leg-press-calf-raise' key — carries
//       PMC10753835 or 10.3389/fphys.2023.1272106. A citation on the neighbouring
//       standing-calf-raise entry does NOT satisfy it.
//   [d] seated-calf-raise's why says standing raises are the priority
//
// Run: node scripts/calf-why-provenance-smoke.mjs   (exit 1 on any failure)
// Test hook: CALF_WHY_SRC=<path> points every read at a copy (used to mutation-test).
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const srcPath = process.env.CALF_WHY_SRC || resolve(here, '../programs.js');
const src = readFileSync(srcPath, 'utf8');
const { EXERCISE_BANK } = vm.runInNewContext(`(function(){ ${src}; return { EXERCISE_BANK }; })()`);

const fails = [];

// [a] keyed on the ENTITY, not on spellings (SC-75): every line of every calf entry — an
// EXERCISE_BANK key containing "calf", or a static {id:...} entry whose name contains "Calf" —
// from its opening line to the next entry, why AND cues (single- or multi-line). Each such line
// must not claim a calf / soleus fibre type or that calves grow only from volume / high reps.
// The claim in every wording found on main 2026-11-30: "slow-twitch dominant", "respond(s) to
// volume", "built with volume", "build calves with controlled volume", "volume is what calves
// respond to", "High volume is the only stimulus it responds to", "high reps (15-25)".
// "at maintenance volume" (a prescription label, not a physiology claim) stays legal.
const CLAIM = /twitch|type[ -]?(i|1)\b|fib(re|er)[ -]?type|endurance muscle|(respond|stimulus|build|built|grow)[^.;'\]]{0,40}\bvolume|\bvolume\b[^.;'\]]{0,40}(respond|stimulus|build|grow)|high[- ]reps?|lots of reps|only responds?/i;
const lines = src.split('\n');
const isEntryStart = (l) => /^\s*'[a-z0-9-]+':\{/.test(l) || /\{id:'/.test(l);
let calfEntries = 0;
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  const bankKey = (l.match(/^\s*'([a-z0-9-]*calf[a-z0-9-]*)':\{/) || [])[1];
  // a calf-named key in another table (e.g. a canonical-lift map) is not a bank entry
  const isCalf = (bankKey && Object.prototype.hasOwnProperty.call(EXERCISE_BANK, bankKey)) || (/\{id:'/.test(l) && /name:'[^']*Calf/.test(l));
  if (!isCalf) continue;
  calfEntries++;
  for (let j = i; j < lines.length && (j === i || !isEntryStart(lines[j])); j++) {
    const t = lines[j];
    if (/^\s*\/\//.test(t)) continue;           // citation comments are allowed to name the old claim
    if (CLAIM.test(t)) fails.push(`[a] programs.js:${j + 1} calf entry carries an uncited fibre-type / volume-only / high-rep claim`);
  }
}
// Fail closed on the population itself (SC-65): the line walk must agree with a second count
// derived differently — every `name:'...Calf...'` in the whole source, whitespace (newlines
// included) allowed after `name:`, so an entry the line walk cannot see is still counted here.
// On main 2026-11-30 that is 22 (6 EXERCISE_BANK + 16 static); no other table names a calf lift.
const nameCount = [...src.matchAll(/name:\s*'[^']*Calf[^']*'/g)].length;
if (calfEntries !== nameCount || calfEntries === 0) fails.push(`[a] calf entity walk found ${calfEntries} entries but the source names ${nameCount} calf lifts — the walk lost or invented entries`);
// Fibre-type wording anywhere else in either file (non-comment lines).
for (const [file, text] of [['programs.js', src], ['tandem.html', readFileSync(resolve(here, '../tandem.html'), 'utf8')]]) {
  text.split('\n').forEach((t, k) => { if (!/^\s*\/\//.test(t) && /slow\W?twitch/i.test(t)) fails.push(`[a] ${file}:${k + 1} carries a slow-twitch claim`); });
}

const e = EXERCISE_BANK['seated-calf-raise'];
if (!e) {
  // Fail closed: a missing entry must not read as a pass.
  console.error('FAIL seated-calf-raise is not in EXERCISE_BANK');
  process.exit(1);
}
const why = String(e.why || '');
const cues = Array.isArray(e.cues) ? e.cues.map(String) : [];
if (/high reps|15.25/i.test(why)) fails.push(`[b] seated-calf-raise why still prescribes high reps: "${why}"`);
for (const c of cues) if (/high reps/i.test(c)) fails.push(`[b] seated-calf-raise cue still claims high reps: "${c}"`);

// [c] the entry's own source block
const key = src.indexOf("'seated-calf-raise':{");
const next = src.indexOf("'leg-press-calf-raise':{");
if (key < 0 || next < 0 || next < key) fails.push('[c] could not locate the seated-calf-raise / leg-press-calf-raise keys in source');
else {
  const prevEnd = src.lastIndexOf('},', key);
  const block = src.slice(prevEnd < 0 ? key : prevEnd + 2, next);
  if (!block.includes('PMC10753835') && !block.includes('10.3389/fphys.2023.1272106')) {
    fails.push('[c] the seated-calf-raise entry does not cite Kinoshita 2023 (PMC10753835 / DOI)');
  }
}

if (!/standing raises are the priority/i.test(why)) fails.push('[d] seated-calf-raise why does not say standing raises are the priority');

if (fails.length) {
  for (const f of fails) console.error('FAIL ' + f);
  console.error(`calf why provenance smoke: ${fails.length} failure(s) across assertions [a]-[d]`);
  process.exit(1);
}
console.log('PASS calf why provenance: no slow-twitch claim, no high-rep claim on seated-calf-raise, Kinoshita 2023 cited on the entry, standing raises named the priority (4/4)');
