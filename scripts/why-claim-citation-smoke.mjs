#!/usr/bin/env node
// why-claim-citation-smoke.mjs — BUG-283, widened by claim in BUG-292 and BUG-296.
//
// A user-facing `why` string that makes a MEASURED or COMPARATIVE claim (an EMG
// result, or "more than lying/prone/seated <x>") must carry a primary-tier citation
// on its own entry, or not make the claim. BUG-282 fixed one such claim on the
// EXERCISE_BANK 'seated-leg-curl' entry; its sibling sweep grepped one spelling and
// missed the same seated-vs-lying claim on the static-library 'bm-slc' entry and 17
// uncited EMG lines (SC-60: sweep by the claim, not the spelling). This gate sweeps by
// the claim, over every why in programs.js.
//
// Assertions:
//   [a] every why matching CLAIM has a CITE marker inside its own entry span
//       (entry start = nearest preceding `{id:'…'` or two-space-indented bank key
//       `'key':{`, entry end = the why line). Fail closed: a claim-bearing why whose
//       entry start cannot be found FAILS, it is never skipped.
//   [b] inventory cross-check (SC-65): the per-line walk and a whole-source regex
//       find the same number of why strings and the same number of claim-bearing
//       ones. A why the walk cannot see makes the counts differ and fails the gate.
//   [c] the allowlist is live: every allowlisted entry still exists and still
//       matches CLAIM. A stale allowlist entry fails.
//   [d] (BUG-292) the CLAIM family is pinned by canaries: every phrase in CANARY_CLAIM
//       must match CLAIM, every phrase in CANARY_PLAIN must not. Dropping or narrowing one
//       arm of the regex turns its canary red by name, so the widening cannot silently
//       regress to one spelling (SC-60).
//
// CLAIM FAMILY (BUG-292, 2026-12-06 — widened from BUG-283's spelling class by claim):
//   1. measured: EMG; "than lying/prone/seated <x>"                    (BUG-283)
//   2. ranked against a population: "of any", "of all", "among all", "in any gym",
//      "than any", "than almost any", "over any/all", "in existence", "that exists"
//   3. superlatives of effect: highest, greatest, outperform(s), superior, most effective,
//      single best, gold standard, second only to, beat(s), unique(ly)
//   4. comparatives against a named alternative: "greater/higher/better ... than" (same
//      sentence), "more <x> activation/recruitment/hypertrophy/stimulus/growth than",
//      "grew/grows ... more ... than" (a measured growth comparison)
//   5. uniqueness of effect: "no squat/other/compound/isolation/single ... achieves/builds/
//      reaches/replicates/matches/can", "only <up to 3 words> exercise/movement/press/option"
//
// WIDENED BY CLAIM (BUG-296, 2026-12-07) — three claims the static Leg Extension whys made
// uncited, none of which the five arms above could see:
//   6. one quad head singled out: "VMO isolation", "isolates/targets/biases/emphasises the VMO /
//      vastus medialis (obliquus) / teardrop", "teardrop quad focus". A review of 20 EMG studies
//      (Smith et al. 2009, DOI 10.1080/09593980802686953) found that changing joint position or
//      adding a co-contraction did not raise VMO activity over the vastus lateralis, so this is a
//      measured claim and needs its own citation.
//   7. one muscle changes before the others: "<shows/changes/grows/responds/adapts> <0-3 words>
//      first", "the first <0-3 words> to show/change/grow/respond/adapt" (a time-course claim).
//   8. a stimulus no other exercise gives: "unique <0-2 words> signal/stimulus/tension/growth/
//      activation/recruitment".
//
// KNOWN LIMITS — stated, not hidden:
//   * Bare superlatives with no stated comparison ("the most shoulder-friendly heavy pressing
//     option", "the safest heavy squat", "burns the most calories", "Best learning tool") are
//     NOT in CLAIM: "most"/"best"/"-est" are also everyday coaching words ("most lifters",
//     "Best performed at") and no spelling separates the two. They were counted on
//     2026-12-06 and reported on BUG-292 for a decision, not treated as fine.
//   * Comparatives of load, ease or geometry ("allows heavier loads than a strict OHP",
//     "far easier on the knee than a forward lunge", "isolating the bicep more strictly than a
//     standing curl", "the knee travels further into flexion than a step-up allows") are NOT
//     in CLAIM; they were counted on 2026-12-06 and reported on BUG-292 with the superlatives.
//   * "the only one that crosses the shoulder" (an anatomical fact) and "the only vertical
//     pull available at home tier" (a fact about this bank) are deliberately outside arm 5:
//     its noun list is exercise/movement/press/option.
//   * Any citation marker on an entry clears any claim on it: the gate proves a source is
//     NAMED, not that it supports that sentence (e.g. trf-incdb's Fonseca 2014 cite).
//   * Only single-quoted why:'...' literals are seen; none of another form exists today.
//   * (found in BUG-296, NOT fixed here) the superlative arm's \buniquely?\b reads as "uniquel" +
//     optional "y", so it matches "uniquely" but never bare "unique". Arm 8 covers "unique
//     <stimulus>"; spelling the superlative arm as unique(ly)? would also catch two whys outside
//     BUG-296's scope (a McGill Big 3 entry: "Unique in that it builds...", and a behind-the-body
//     cable curl: "unique stretch position unavailable from standard curls"). Reported for a
//     decision, not silently widened.
//   * Arm 6 names the VMO family only. Other single-head phrasings ("lateral delt isolation",
//     "long head emphasis") are not in it; many carry citations and none were triaged here.
//   * "the muscle that expresses <lift> strength" (a single-muscle attribution) is not an arm: the
//     same spelling is a generic accessory rationale elsewhere ("grow the muscle that expresses the
//     strength") and no spelling separates the two. The two Leg Extension lines that said it for
//     the squat were rewritten in BUG-296 by judgment.
//
// Run: node scripts/why-claim-citation-smoke.mjs   (exit 1 on any failure)
// Test hook: WHY_CITE_SRC=<path> reads a copy instead (used to mutation-test).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const srcPath = process.env.WHY_CITE_SRC || resolve(here, '../programs.js');
const src = readFileSync(srcPath, 'utf8');
const lines = src.split('\n');

const CLAIM_ARMS = {
  measured:    /EMG|than (lying|prone|seated)/,
  population:  /\b(of|among) (any|all)\b|\bin any gym\b|\b(than|over) (almost )?(any|all)\b|\bin existence\b|\bthat exists\b/,
  superlative: /\bhighest\b|\bgreatest\b|\boutperforms?\b|\bsuperior\b|\bmost effective\b|\bsingle best\b|\bgold standard\b|\bsecond only to\b|\bbeats?\b|\buniquely?\b/,
  comparative: /\b(greater|higher|better)\b[^.]{0,80}?\bthan\b|\bmore \w+(?: \w+)? (activation|recruitment|hypertrophy|stimulus|growth) than\b|\bgr[eo]w\w*\b[^.]{0,60}?\bmore\b[^.]{0,60}?\bthan\b/,
  uniqueness:  /\bno (squat|other|compound|isolation|single)\b[^.]{0,60}?\b(achieves?|builds?|reaches?|replicates?|matches?|can)\b|\bonly (?:[\w-]+ ){0,3}(exercise|movement|press|option)\b/,
  // BUG-296 arms (see CLAIM FAMILY 6-8 above).
  headIsolation: /\b(?:VMO|vastus medialis(?: obliqu(?:e|us))?|teardrop(?: quad)?)\b[^.]{0,30}?\b(?:isolat\w*|target\w*|bias\w*|emphasi\w*|focus\w*)\b|\b(?:isolat\w*|target\w*|bias\w*|emphasi\w*|focus\w*)\b[^.]{0,30}?\b(?:VMO|vastus medialis|teardrop)\b/,
  precedence:  /\b(?:shows?|changes?|grows?|responds?|reacts?|adapts?)(?: [\w-]+){0,3} first\b|\bthe first (?:[\w-]+ ){0,3}to (?:show|change|grow|respond|adapt)\b/,
  uniqueStimulus: /\bunique (?:[\w-]+ ){0,2}(?:signal|stimulus|stimuli|tension|growth|activation|recruitment)\b/,
};
const CLAIM = new RegExp(Object.values(CLAIM_ARMS).map(r => r.source).join('|'), 'i');

// [d] canaries — one per spelling the arms exist to catch (each taken from a why that
// carried it before BUG-292), plus harmless phrasings that must stay outside the family.
const CANARY_CLAIM = [
  'EMG shows more activation', 'more hamstring growth than lying curls',
  'best ratio of any lower body exercise', 'highest load ceiling of all pressing variants',
  'the most consistent isolation in any gym', 'more activation than any barbell press',
  'higher activation than almost any other movement', 'stimulus over any ground-based alternative',
  'the highest total-muscle-mass exercise in existence', 'the strictest shoulder press that exists',
  'greatest glute activation', 'outperforms any isolation exercise', 'superior quad activation',
  'the most effective anti-rotation exercise', 'the single best exercise for rear delts',
  'the gold standard for tricep mass', 'strength second only to the Nordic curl',
  'why this beats standing curl', 'uniquely effective for lateral delt',
  'greater hypertrophy stimulus than standing curls', 'better than most bridges',
  'more stabiliser recruitment than barbell', 'they grew it far more than bent-knee raises',
  'no squat achieves it', 'no other back exercise builds thickness', 'a signal no compound can replicate',
  'the only shoulder press that recruits all three heads', 'Only weighted core exercise with overload',
  // BUG-296 (each taken from a static Leg Extension why that carried it, or a respelling of it)
  'VMO isolation at high reps', 'isolates the VMO through the last degrees', 'targets the vastus medialis obliquus',
  'biases the teardrop', 'teardrop quad focus', 'vastus medialis oblique isolation',
  'the quad muscle that shows composition change first', 'the head that grows first',
  'the first quad head to respond', 'full extension produces unique quad signal', 'a unique stimulus',
];
const CANARY_PLAIN = [
  'stays upright rather than folding', 'more of the effort goes into the muscle',
  'needing only a band anchored underfoot', 'the only one that crosses the shoulder',
  'the only vertical pull available at home tier', 'most lifters can handle heavy loads here',
  'Best performed at high reps', 'an excellent quad compound in any setting',
  'the knee travels further into flexion than a step-up allows', 'allows heavier loads than a strict OHP',
  // BUG-296
  'including the inner quad just above the knee', 'Recline the backrest first, then set the pad',
  'the first band compound in the bank', 'Trains the quadriceps as a group', 'a unique grip setup',
];
// A citation marker: a PMC/PMID id, a DOI, or an author-year ("Smith et al. 2014",
// "(Coratella et al., 2022)", "(Martín-Fuentes, Oliva-Lozano & Muyor, 2020)").
const CITE = /PMC\d{5,}|PMID:?\s*\d{6,}|\bDOI\b|\b10\.\d{4,}\/|et al\.?,?\s*\(?(19|20)\d{2}|\([^()]*,\s*(19|20)\d{2}\)/i;

// Entries whose why mentions EMG only to say NO such study exists — a statement of
// absence, not a measured claim, so there is nothing to cite. Keyed by entry id.
const ALLOW = {
  'band-lat-pulldown': 'states that no EMG study has compared band and cable pulldowns; a claim of absence, not a measurement',
};

const WHY_LINE = /\bwhy:\s*'((?:[^'\\]|\\.)*)'/;
const START = /\{id:'([^']+)'|^  '([\w-]+)':\{/;

const fails = [];
let walkWhys = 0, walkClaims = 0;
const seenAllow = new Set();
for (let i = 0; i < lines.length; i++) {
  const m = lines[i].match(WHY_LINE);
  if (!m) continue;
  walkWhys++;
  const why = m[1];
  if (!CLAIM.test(why)) continue;
  walkClaims++;
  let s = -1, id = null;
  for (let j = i; j >= 0 && j >= i - 60; j--) {
    const sm = lines[j].match(START);
    if (sm) { s = j; id = sm[1] || sm[2]; break; }
  }
  if (s < 0) { fails.push(`[a] line ${i + 1}: claim-bearing why with no locatable entry start: "${why.slice(0, 80)}"`); continue; }
  if (ALLOW[id]) { seenAllow.add(id); continue; }
  const span = lines.slice(s, i + 1).join('\n');
  if (!CITE.test(span)) fails.push(`[a] line ${i + 1} (${id}): uncited claim: "${why.slice(0, 110)}"`);
}

// [b] second, differently-derived count over the whole source text.
const all = [...src.matchAll(/\bwhy:\s*'((?:[^'\\]|\\.)*)'/g)].map(x => x[1]);
const allClaims = all.filter(w => CLAIM.test(w)).length;
if (all.length !== walkWhys) fails.push(`[b] per-line walk saw ${walkWhys} why strings, whole-source regex saw ${all.length}`);
if (allClaims !== walkClaims) fails.push(`[b] per-line walk saw ${walkClaims} claim-bearing whys, whole-source regex saw ${allClaims}`);
if (walkWhys === 0) fails.push('[b] found zero why strings — the walk is broken, not the source clean');

// [d] the CLAIM family is pinned: each canary claim matches, each plain phrase does not.
for (const c of CANARY_CLAIM) if (!CLAIM.test(c)) fails.push(`[d] claim canary no longer matches CLAIM: "${c}"`);
for (const c of CANARY_PLAIN) if (CLAIM.test(c)) fails.push(`[d] harmless phrase now matches CLAIM: "${c}"`);

// [c] allowlist must be live.
for (const id of Object.keys(ALLOW)) if (!seenAllow.has(id)) fails.push(`[c] allowlisted '${id}' no longer has a claim-bearing why — remove it from ALLOW`);

if (fails.length) {
  for (const f of fails) console.error('FAIL ' + f);
  console.error(`why claim citation smoke: ${fails.length} failure(s) over ${walkClaims} claim-bearing of ${walkWhys} why strings`);
  process.exit(1);
}
console.log(`PASS why claim citation: ${walkClaims} claim-bearing why strings of ${walkWhys}, all cited or allowlisted (${seenAllow.size} allowlisted)`);
