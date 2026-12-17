#!/usr/bin/env node
// incline-press-angle-why-smoke.mjs — BUG-299.
//
// Sources (recorded on the BUG-299 Bug Log row, each read on PMC by the 2026-12-13 weekly science
// run and re-read by an independent checker; NOT re-opened by the session that wrote this file,
// whose network could not reach pmc.ncbi.nlm.nih.gov):
//   - Rodríguez-Ridao D, et al. (2020). Effect of Five Bench Inclinations on the EMG Activity of the
//     Pectoralis Major, Anterior Deltoid, and Triceps Brachii during the Bench Press. IJERPH
//     17(19):7339. PMC7579505. 30 trained adults, barbell bench at 0/15/30/45/60 deg, 60% 1RM.
//     Upper-pec activity peaked at 30 deg; it was not significantly above 0 or 15 deg, not lower at
//     45 deg, and significantly lower only at 60 deg. The front delt was the most active muscle at
//     45 and 60 deg.
//   - Chaves SFN, et al. (2020). Effects of Horizontal and Incline Bench Press on Neuromuscular
//     Adaptations in Untrained Young Men. Int J Exerc Sci 13(6):859-872. PMC7449336. 8 weeks, 44 deg
//     incline vs flat: the incline group grew the uppermost chest site (2nd intercostal) more.
// Neither source tested shoulder-joint safety, so no why string may claim it from them.
//
// Assertions:
//   [a] every incline-angle claim in a why literal carries PMC7579505 or PMC7449336 on its own
//       string. A why is an incline-angle claim when it has ALL of: an angle in degrees (a number
//       or a range followed by °, º, deg, degree(s), including the hyphenated "45-degree"),
//       "incline" or "bench", and one of clavicular / upper pec|chest|portion|pectoral(is) /
//       upper fibres|fibers / pec (major) upper / delt(s) / deltoid / shoulder(s) — and it does not mention a
//       pulldown, pull-up or row. [a] is a VOCABULARY match: wording outside those lists is not
//       recognised as a claim and passes (it fails open, not closed).
//   [b] no why string mentions "subacromial". This is the ONLY joint-safety check: other uncited
//       safety wording ("safest angle", "shoulder-friendly", "impingement-free", "joint-friendly")
//       is NOT checked, in a cited or an uncited why.
//   [c] the walk sees at least 6 incline-angle claims (the incline-db-press, low- and high-incline
//       bank entries, tr-incdb, trf-incdb, bm-bench). Fewer means the walk went blind: FAIL. It is a
//       floor, so a claim that drops out of [a]'s vocabulary is caught only while no other cited
//       claim is added to keep the count at 6.
//   [walk] an unterminated why literal FAILS. [c] and [walk] are the two fail-closed checks.
//
// KNOWN LIMITS: [a] proves a citation is PRESENT, not that the sentence agrees with it, so a new
// claim appended to an already-cited why passes. Only `why:` and quoted `"why":` / `'why':` keys
// followed by one string literal are walked: a why built by concatenation or held in a variable is
// invisible, and in a backtick literal a word inside ${...} is not seen (the rest of the literal
// is). Cues and every other field are not scanned. A
// claim with no "incline" or "bench" word (e.g. "30° keeps the bar over the clavicular fibres") is
// not a claim to [a]. An angle written in words ("thirty degrees") is missed. A press why that also
// names a pulldown, pull-up or row is skipped: the skip exists because the inclined-torso lat
// pulldown cites its own source (PMC12452428).
// FURTHER MISSES found by the 2026-12-17 independent verifier (attempt 2) and NOT closed, per
// SC-88 (no third round of regex on a text guard): the citation match has no word boundary, so a
// superstring such as "PMC75795059" passes [a]; [b] misses the hyphenated "sub-acromial"; the
// "incline"/"bench" word must be exact, so "inclined", "inclines" and "benches" do not count;
// "upper pectorals" (plural) and other wordings outside the target list are not targets; and
// lookalike symbols ("˚" U+02DA, a non-breaking hyphen) are not angle marks. As of 2026-12-17 no
// why string in programs.js escapes [a] or [b] through any of these (grep: the only "inclined" hits
// are a comment, a slug and a pulldown variant list; none of the other spellings appears).

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const src = readFileSync(process.env.INCLINE_WHY_SRC || join(root, 'programs.js'), 'utf8');

// Walk every why key (bare or quoted) followed by a string literal in ', " or `, escapes honoured.
function whyLiterals(text) {
  const out = [];
  const re = /(?:\bwhy|["']why["'])\s*:\s*(['"`])/g;
  let m;
  while ((m = re.exec(text))) {
    const q = m[1];
    let i = re.lastIndex, s = '';
    for (; i < text.length; i++) {
      const c = text[i];
      if (c === '\\') { s += text[i + 1] ?? ''; i++; continue; }
      if (c === q) break;
      s += c;
    }
    if (i >= text.length) { out.push({ line: lineOf(text, m.index), s, unterminated: true }); break; }
    out.push({ line: lineOf(text, m.index), s });
    re.lastIndex = i + 1;
  }
  return out;
}
function lineOf(text, idx) { return text.slice(0, idx).split('\n').length; }

const ANGLE   = /\d+\s*(?:[–-]\s*\d+\s*)?(?:°|º|[-\s]*deg(?:ree)?s?\b)/i;
const INCLINE = /\b(?:incline|bench)\b/i;
const TARGET  = /\bclavicular\b|\bupper[\s-]+(?:pecs?|chest|portion|pectoral(?:is)?|fib(?:re|er)s)\b|\bpec(?:toralis)?(?:\s+major)?\s+upper\b|\bdelts?\b|\bdeltoids?\b|\bshoulders?\b/i;
const SKIP    = /\bpull[\s-]?downs?\b|\bpull[\s-]?ups?\b|\brows?\b/i;
const CITE    = /PMC7579505|PMC7449336/;

const whys = whyLiterals(src);
const fails = [];
let claims = 0;
for (const w of whys) {
  if (w.unterminated) { fails.push(`[walk] unterminated why literal at programs.js:${w.line}`); continue; }
  if (/subacromial/i.test(w.s)) fails.push(`[b] programs.js:${w.line} why mentions "subacromial" (uncited joint-space claim)`);
  const isClaim = ANGLE.test(w.s) && INCLINE.test(w.s) && TARGET.test(w.s) && !SKIP.test(w.s);
  if (!isClaim) continue;
  claims++;
  if (!CITE.test(w.s)) fails.push(`[a] programs.js:${w.line} incline-angle claim without PMC7579505/PMC7449336: "${w.s.slice(0, 90)}…"`);
}
if (claims < 6) fails.push(`[c] walk saw ${claims} incline-angle claim(s) in ${whys.length} why literals; expected at least 6`);

if (fails.length) {
  console.error(`incline-press angle why: FAIL (${fails.length})`);
  for (const f of fails) console.error('  ' + f);
  process.exit(1);
}
console.log(`incline-press angle why: PASS — ${claims} incline-angle claim(s) cited, 0 subacromial, ${whys.length} why literals walked`);
