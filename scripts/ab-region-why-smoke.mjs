#!/usr/bin/env node
// ab-region-why-smoke.mjs — BUG-308.
//
// The app told users the Reverse Crunch "specifically targets the lower rectus abdominis fibres" and
// that the Hanging Leg Raise loads "the lower rectus abdominis", with no source. The evidence says the
// upper-vs-lower split is unsettled and no training study shows the lower abs can be grown on purpose:
//   - Sarti MA et al. 1996, Arch Phys Med Rehabil 77(12):1293-7, PMID 8976314 (n=33): a posterior
//     pelvic tilt out-worked the curl-up on the lower rectus only in correct performers of the
//     high-activity group.
//   - Clark, Holt and Sinyard 2003, J Strength Cond Res 17(3):475-83, PMID 12930172 (n=8, six
//     exercises incl. reverse curl up and leg lowering): no upper-vs-lower EMG difference.
//   - Gomirato and Grenier 2023, Int J Exerc Sci 16(1):1077-1086, DOI 10.70252/BZWN2771 (n=15,
//     ultrasound): a 90-degree leg raise changed the lowest segment most, a crunch the top one.
// This gate keeps a region claim from coming back uncited.
//
// Assertions (fail closed — a claim line with no findable entry start FAILS, it is never skipped):
//   [a] every non-comment line of programs.js matching CLAIM ("upper" or "lower", then one or more
//       spaces, tabs, non-breaking spaces, hyphens or dashes U+2010-2015, then rectus, ab(s),
//       abdominal, belly, stomach or six-pack) must (1) have an entry start somewhere above it, and
//       (2) carry a CITE marker on that SAME line (the why or cues line making the claim). This is stricter than
//       "anywhere in the entry": a cue repeating the old claim inside an entry whose why is cited
//       still fails. Entry start = the nearest preceding `{id:'...'` (incl. withSeedW({id:) or a
//       two-space-indented EXERCISE_BANK key `  'slug':{`. CITE is the same regex
//       scripts/why-claim-citation-smoke.mjs uses. A citation in a comment line does not count.
//   [b] every entry BUG-308 rewrote still exists (a rename must not silently empty the sweep).
//   [c] canaries: CLAIM matches the claim phrasings and does NOT match the ordinary uses of "lower"
//       in the ab cues ("lower back", "lower body", "Lower slowly").
//
// KNOWN GAPS, accepted by Kerwin 2026-12-24 (BUG-308 card, option A): a minus sign U+2212 or a
// zero-width character between the words passes, and a citation in a trailing // comment counts.
// KNOWN LIMITS: CLAIM is a vocabulary, not a meaning check. The source is read as raw text, so a
// separator written as an escape or markup passes: "lower\u0020rectus", "lower\nrectus",
// "lower&nbsp;rectus", and any claim assembled at run time (`${"lower"} rectus`, concatenation).
// "lowest" is not matched ("the lowest segment of the rectus" passes uncited). [a](1) only checks
// that SOME entry start precedes the line: a claim after the last entry, or in top-level code
// between entries, is credited to the entry above it, not proven to belong to it. A region claim worded without "upper" /
// "lower" next to an ab word (e.g. "the bottom of the six-pack", "the abs below the navel", or the
// run-together "lowerabs") passes. "abdomen" is deliberately NOT an ab word here: bar-path cues use it as
// a touch point (close-grip press: "Lower to lower chest/upper abdomen"), so a region claim worded that way passes.
// A citation anywhere on the claim's line satisfies [a], even if it is not about the claim. Each why
// and cue array sits on one line today; a claim split across lines would be judged per line. Text
// outside programs.js (tandem.html, the Supabase exercises table) is not read.
//
// Run: node scripts/ab-region-why-smoke.mjs   (exit 1 on any failure)
// Test hook: AB_REGION_SRC=<path> reads a copy instead (used to mutation-test).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(process.env.AB_REGION_SRC || resolve(root, 'programs.js'), 'utf8');
const lines = src.split('\n');

const CLAIM = /\b(?:lower|upper)[\s\u00a0\u2010-\u2015-]+(?:rectus|abs?\b|abdomin|belly|six[\s\u00a0\u2010-\u2015-]*pack|stomach)/i;
const CITE = /PMC\d{5,}|PMID:?\s*\d{6,}|\bDOI\b|\b10\.\d{4,}\/|et al\.?,?\s*\(?(19|20)\d{2}|\([^()]*,\s*(19|20)\d{2}\)/i;
const ENTRY_START = /\{\s*id:\s*['"`]|^  ['"][A-Za-z0-9_-]+['"]\s*:\s*\{/;
const isComment = (l) => /^\s*(\/\/|\*|\/\*)/.test(l);

let failures = 0;
const fail = (m) => { failures++; console.error(`  ✗ ${m}`); };
const ok = (m) => console.log(`  ✓ ${m}`);

console.log('ab region why (BUG-308)');

// [c] canaries first: if CLAIM is broken, [a] means nothing.
const SHOULD = ['targets the lower rectus abdominis fibres', 'higher recruits more lower abs',
  'maximal lower-ab strength', 'the upper abs', 'Lower rectus at maintenance dose.',
  'LOWER   rectus', 'lower\u00a0abs', 'lower\tabs', 'lower\u2013abs'];
const SHOULD_NOT = ['Lower back should press into the floor', 'lower body', 'Lower slowly', 'Lower under control', 'Lower to lower chest/upper abdomen'];
const missC = SHOULD.filter(s => !CLAIM.test(s));
const falseC = SHOULD_NOT.filter(s => CLAIM.test(s));
if (missC.length) fail(`[c] CLAIM misses claim phrasings: ${missC.join(' | ')}`);
if (falseC.length) fail(`[c] CLAIM matches non-claims: ${falseC.join(' | ')}`);
if (!missC.length && !falseC.length) ok(`[c] CLAIM matches ${SHOULD.length} claim phrasings and none of ${SHOULD_NOT.length} non-claims`);

// [a]
const starts = [];
lines.forEach((l, i) => { if (!isComment(l) && ENTRY_START.test(l)) starts.push(i); });
let claims = 0, cited = 0;
lines.forEach((l, i) => {
  if (isComment(l) || !CLAIM.test(l)) return;
  claims++;
  let s = -1;
  for (const k of starts) { if (k <= i) s = k; else break; }
  const label = `line ${i + 1}`;
  if (s < 0) { fail(`[a] ${label}: claim line has no findable entry start: "${l.trim().slice(0, 110)}"`); return; }
  const id = (lines[s].match(/id:\s*['"`]([^'"`]+)/) || lines[s].match(/^  ['"]([^'"]+)/) || [])[1] || '?';
  if (!CITE.test(l)) fail(`[a] ${label} (${id}): uncited region claim: "${l.trim().slice(0, 110)}"`);
  else cited++;
});
if (claims === cited) ok(`[a] ${claims} region-claim line(s), each after an entry start and cited on its own line`);

// [b]
const BANK = ['reverse-crunch', 'hanging-leg-raise', 'toes-to-bar'];
const IDS = ['bmf-tue-hlr', 'bm-tue-hlr', 'bm-fri-rc', 'tr-fri-hkr', 'mt-rc', 'mtf-rc', 'fbf-tue-rc', 'bmf-fri-rc'];
const goneBank = BANK.filter(k => !lines.some(l => l.startsWith(`  '${k}':{`)));
const goneIds = IDS.filter(id => !new RegExp(`\\bid:\\s*['"\`]${id}['"\`]`).test(src));
if (goneBank.length || goneIds.length) fail(`[b] entries BUG-308 rewrote are missing: ${[...goneBank, ...goneIds].join(', ')}`);
else ok(`[b] all ${BANK.length} bank entries and ${IDS.length} static entries BUG-308 rewrote still exist`);

if (failures) { console.error(`\nab-region-why-smoke: ${failures} failure(s)`); process.exit(1); }
console.log('\nab-region-why-smoke: PASS');
