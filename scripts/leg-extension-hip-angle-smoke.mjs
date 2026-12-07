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
//   [a] EXERCISE_BANK['leg-extension'].cues contains a recline INSTRUCTION: INSTRUCT matches
//       ("recline it" / "recline the backrest") and NEGATED does not ("do not recline", "never
//       recline", ...), so a cue telling the user NOT to recline fails.
//   [b] the 'leg-extension' bank entry's own WHY string (not its cues, not the comment above the
//       key) contains the Larsen DOI.
//   [c] every exercise object anywhere in programs.js whose name contains "leg extension" (any
//       quote style, any casing, "Leg-Extension", "Single-Leg Extension", "Seated Leg Extension")
//       has its OWN cues array (before the next name field) carrying a recline instruction per [a].
//       The walk's count must be > 0 and equal an independent line-based count of name fields
//       mentioning leg extension (SC-65: a Leg Extension the walk cannot see makes the counts differ).
//   [d] EXERCISE_BANK['reverse-nordic'].why does not claim the leg extension cannot reach / is
//       unable to reach / never reaches a lengthened position (the seat can be reclined, per the
//       source above).
//
// KNOWN LIMITS: only name fields written as `name: <quoted literal>` are seen; a name built by
// concatenation or a variable is invisible to both counts. [d] is a wording family, not a meaning
// check. The recline instruction is matched by wording, not compared to one canonical string
// (BUG-296 tracks moving the cue to one home and asserting equality with it).
//
// Run: node scripts/leg-extension-hip-angle-smoke.mjs   (exit 1 on any failure)
// Test hook: LEGEXT_SRC=<path> reads a copy instead (used to mutation-test).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(process.env.LEGEXT_SRC || resolve(root, 'programs.js'), 'utf8');
const DOI = '10.1080/02640414.2024.2444713';
const INSTRUCT = /\brecline (?:it|the backrest)\b/i;
const NEGATED = /\b(?:do not|don't|dont|never|avoid|no need to|not)\s+(?:\w+\s+){0,2}recline/i;
const reclines = (cues) => INSTRUCT.test(cues) && !NEGATED.test(cues);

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
  else if (!reclines(cues)) fail("[a] 'leg-extension' bank cues carry no recline instruction (missing or negated)");
  else ok("[a] bank 'leg-extension' cues include a recline instruction (not negated)");
  const why = le.match(/\bwhy:\s*(['"`])((?:\\.|(?!\1).)*)\1/s);
  if (!why) fail("[b] 'leg-extension' bank entry has no why string");
  else if (!why[2].includes(DOI)) fail(`[b] 'leg-extension' bank why lacks the Larsen DOI ${DOI}`);
  else ok('[b] bank why carries the Larsen 2024 DOI');
}

// [c]
const nameRe = /\bname:\s*(['"`])([^'"`\n]*leg[\s-]*extension[^'"`\n]*)\1/gi;
const named = [...src.matchAll(nameRe)];
const lineCount = src.split('\n').filter(l => /\bname:\s*['"`][^'"`\n]*leg[\s-]*extension/i.test(l)).length
  + src.split('\n').reduce((n, l) => n + Math.max(0, (l.match(/\bname:\s*['"`][^'"`\n]*leg[\s-]*extension/gi) || []).length - 1), 0);
let recl = 0;
named.forEach((m, k) => {
  const label = `${m[2]} @${src.slice(0, m.index).split('\n').length}`;
  const nextName = src.slice(m.index + m[0].length).search(/\bname:\s*['"`]/);
  const limit = nextName < 0 ? src.length : m.index + m[0].length + nextName;
  const cAt = src.indexOf('cues:[', m.index);
  if (cAt < 0 || cAt > limit) { fail(`[c] '${label}' has no cues array of its own`); return; }
  const cues = cuesAfter(src, m.index);
  if (cues && reclines(cues)) recl++; else fail(`[c] '${label}' has no recline instruction (missing or negated)`);
});
if (named.length === 0) fail('[c] found 0 Leg Extension exercises — the walk is broken');
else if (recl !== named.length) fail(`[c] ${recl}/${named.length} Leg Extensions carry a recline instruction`);
else ok(`[c] ${recl}/${named.length} Leg Extensions (bank + static, any quote style or variant name) carry a recline instruction`);
if (named.length !== lineCount) fail(`[c] inventory mismatch: walk saw ${named.length}, line count ${lineCount}`);
else ok(`[c] inventory: walk ${named.length} == line count ${lineCount}`);

// [d]
const rn = bankSpan('reverse-nordic');
const rnWhy = rn && rn.match(/why:'((?:[^'\\]|\\.)*)'/);
if (!rnWhy) fail("[d] EXERCISE_BANK 'reverse-nordic' why not found");
else if (/\b(?:can(?:not|'t|\\'t| not)|unable to|never|could(?:n't| not)|won't|will not|does(?:n't| not))\s+(?:\w+\s+){0,2}(?:reach|achieve|get to|load)/i.test(rnWhy[1])) fail("[d] reverse-nordic why claims the leg extension cannot reach / is unable to reach the position");
else ok('[d] reverse-nordic why makes no cannot-reach claim');

if (failures) { console.error(`\nleg-extension-hip-angle-smoke: ${failures} failure(s)`); process.exit(1); }
console.log('\nleg-extension-hip-angle-smoke: PASS');
