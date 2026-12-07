#!/usr/bin/env node
// leg-extension-hip-angle-smoke.mjs — BUG-295.
//
// Source: Larsen S, Kristiansen BS, Swinton PA, et al. "The effects of hip flexion angle on
// quadriceps femoris muscle hypertrophy in the leg extension exercise." J Sports Sci 43(2):210-221,
// published online 2024, DOI 10.1080/02640414.2024.2444713, PMID 39699974. 22 untrained men,
// within-subject, 10 weeks, ~40 deg vs 90 deg hip flexion: the reclined seat grew the rectus
// femoris more; the vastus lateralis showed no difference.
//
// The app tells users to recline the leg-extension backrest when it adjusts, and the bank's why
// states that result with its citation. This gate keeps that copy from silently disappearing.
//
// Assertions (fail closed — a span that cannot be found FAILS, it is never skipped):
//   [a] EXERCISE_BANK['leg-extension'].cues contains a /recline/i cue.
//   [b] the 'leg-extension' bank entry's OWN span (its key line to the next two-space-indented
//       bank key, so a comment above the key does NOT count) contains the Larsen DOI.
//   [c] every static-library exercise named 'Leg Extension' (`{id:'…', name:'Leg Extension'`) has
//       a /recline/i cue in its own cues array; the recline count equals the static count, the
//       static count is > 0, and static + 1 bank entry equals the whole-source count of
//       name:'Leg Extension' (SC-65: a Leg Extension the walk cannot see makes the counts differ).
//   [d] EXERCISE_BANK['reverse-nordic'].why does not claim the leg extension "cannot reach" a
//       lengthened position (the seat can be reclined, per the source above).
//
// Run: node scripts/leg-extension-hip-angle-smoke.mjs   (exit 1 on any failure)
// Test hook: LEGEXT_SRC=<path> reads a copy instead (used to mutation-test).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(process.env.LEGEXT_SRC || resolve(root, 'programs.js'), 'utf8');
const DOI = '10.1080/02640414.2024.2444713';
const RECLINE = /recline/i;

let failures = 0;
const fail = (m) => { failures++; console.error(`  ✗ ${m}`); };
const ok = (m) => console.log(`  ✓ ${m}`);

function bankSpan(key) {
  const lines = src.split('\n');
  const start = lines.findIndex(l => l.startsWith(`  '${key}':{`));
  if (start < 0) return null;
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^  '[A-Za-z0-9_-]+':\s*\{/.test(lines[i]) || /^\};?\s*$/.test(lines[i])) { end = i; break; }
  }
  return lines.slice(start, end).join('\n');
}

// First `cues:[ ... ]` after `from`, read to its matching bracket (strings may contain ']'?
// none do today; quotes are skipped so a ']' inside a cue string cannot end the array).
function cuesAfter(text, from) {
  const at = text.indexOf('cues:[', from);
  if (at < 0) return null;
  let i = at + 'cues:['.length, depth = 1, q = null;
  for (; i < text.length && depth > 0; i++) {
    const c = text[i];
    if (q) { if (c === '\\') i++; else if (c === q) q = null; continue; }
    if (c === "'" || c === '"' || c === '`') q = c;
    else if (c === '[') depth++;
    else if (c === ']') depth--;
  }
  return depth === 0 ? text.slice(at, i) : null;
}

console.log('leg extension hip angle (BUG-295)');

// [a] + [b]
const le = bankSpan('leg-extension');
if (!le) fail("[a] EXERCISE_BANK 'leg-extension' entry not found");
else {
  const cues = cuesAfter(le, 0);
  if (!cues) fail("[a] 'leg-extension' bank entry has no cues array");
  else if (!RECLINE.test(cues)) fail("[a] 'leg-extension' bank cues carry no recline cue");
  else ok("[a] bank 'leg-extension' cues include a recline cue");
  if (!le.includes(DOI)) fail(`[b] 'leg-extension' bank entry span lacks the Larsen DOI ${DOI}`);
  else ok('[b] bank entry carries the Larsen 2024 DOI inside its own span');
}

// [c]
const staticRe = /\{id:'([^']+)',\s*name:'Leg Extension'/g;
const statics = [...src.matchAll(staticRe)];
const total = (src.match(/name:'Leg Extension'/g) || []).length;
let recl = 0;
for (const m of statics) {
  const cues = cuesAfter(src, m.index);
  const next = src.indexOf('{id:', m.index + 1);
  if (!cues || (next >= 0 && src.indexOf('cues:[', m.index) > next)) { fail(`[c] static '${m[1]}' has no cues array of its own`); continue; }
  if (RECLINE.test(cues)) recl++; else fail(`[c] static '${m[1]}' has no recline cue`);
}
if (statics.length === 0) fail('[c] found 0 static Leg Extension exercises — the walk is broken');
else if (recl !== statics.length) fail(`[c] ${recl}/${statics.length} static Leg Extensions carry a recline cue`);
else ok(`[c] ${recl}/${statics.length} static Leg Extensions carry a recline cue`);
if (statics.length + 1 !== total) fail(`[c] inventory mismatch: ${statics.length} static + 1 bank != ${total} name:'Leg Extension' in source`);
else ok(`[c] inventory: ${statics.length} static + 1 bank == ${total} in source`);

// [d]
const rn = bankSpan('reverse-nordic');
const rnWhy = rn && rn.match(/why:'((?:[^'\\]|\\.)*)'/);
if (!rnWhy) fail("[d] EXERCISE_BANK 'reverse-nordic' why not found");
else if (/can(?:not|'t|\\'t| not) reach/i.test(rnWhy[1])) fail("[d] reverse-nordic why still claims the leg extension cannot reach the position");
else ok('[d] reverse-nordic why makes no cannot-reach claim');

if (failures) { console.error(`\nleg-extension-hip-angle-smoke: ${failures} failure(s)`); process.exit(1); }
console.log('\nleg-extension-hip-angle-smoke: PASS');
