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
//   [a] no non-comment line in programs.js carrying `why:'` or `cues:[` matches
//       /slow[- ]?twitch|responds? to volume|built with volume/i (the same uncited claim in
//       its other spellings — the pre-ship council found more after the first sweep)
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

// [a] every why line, comments excluded
const offenders = src.split('\n')
  .map((l, i) => ({ l, n: i + 1 }))
  .filter(({ l }) => !/^\s*\/\//.test(l) && (l.includes("why:'") || l.includes('cues:[')) && /slow[- ]?twitch|responds? to volume|built with volume/i.test(l));
for (const o of offenders) fails.push(`[a] programs.js:${o.n} why/cue carries an uncited slow-twitch / volume-only calf claim`);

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
