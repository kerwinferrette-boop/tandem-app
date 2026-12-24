#!/usr/bin/env node
// pull-grip-why-smoke.mjs — BUG-309.
//
// The T-Bar Row told users "Neutral grip reduces bicep involvement". The grip study on a row
// points the other way: in a seated cable row, biceps activity was higher with a neutral or
// supinated grip than with a pronated one (Vasconcelos et al. 2023, Int J Strength Cond,
// DOI 10.47206/ijsc.v3i1.190). Three more pulling whys claimed a lower- or upper-lat bias, or
// zero biceps involvement, with no source.
//
// Assertions, over the text of every single-quoted why and cue string in programs.js:
//   [a] a string that says a pull spares the biceps, or singles out the lower/upper lats, names
//       a source IN THAT STRING. A citation in a // comment does not count: only string text is read.
//   [b] the entries this row rewrote are still in the bank, so [a] is not passing on their absence.
//   [c] canaries pin what counts as a claim and what does not.
//   [d] no string or comment line pairs "Fonseca" with PMC12452428 (first author: Buonsenso).
//   [e] the string walk saw every why in the file (count compared with a raw `why:` count).
//
// KNOWN LIMITS. It works from word lists, so a wording outside them passes ("takes the biceps out
// of it", "cuts bicep involvement"). The biceps half skips every entry named "... Curl". Two
// unchanged straight-arm pulldown whys say the straight arm keeps the biceps out of the pull; that is
// arm position, not grip, and is not judged here. A named source is not proof that it supports the
// sentence.
//
// Run: node scripts/pull-grip-why-smoke.mjs   PULL_GRIP_SRC=<path> reads a copy (mutation tests).
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(process.env.PULL_GRIP_SRC || resolve(here, '../programs.js'), 'utf8');

// Fold look-alikes before matching: compatibility forms, invisible characters, dash variants, spaces.
const norm = s => s.normalize('NFKC').replace(/\\(['"\\])/g, '$1')
  .replace(/[\u00AD\u200B-\u200F\u2060\uFEFF]/g, '').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s+/g, ' ');

// Judged per sentence, not per phrase: a sentence is a claim when it names the biceps together with
// a word for "less", or names the lats together with a part of them. Word order does not matter.
// "lower" alone is not a "less" word: cues say "Lower slowly so the biceps do the work".
const BICEPS = /\bbiceps?\b(?! femoris)/i;
const LESS = /\b(?:reduc\w*|decreas\w*|diminish\w*|less(?:en\w*)?|fewer|lowers|lowered|spar(?:e|es|ed|ing)|remov\w*|minimi[sz]\w*|eliminat\w*|limit\w*|zero|without)\b|\bno (?:\w+ )?(?:involvement |help |work )?(?:from |of )?(?:the )?biceps?\b/i;
const LATS = /\b(?:lats?|latissimus)\b/i;
const PART = /\b(?:lower|upper|inner|outer)[- ](?:lats?|latissimus|fib(?:re|er)s?|part|portion|half|region)\b/i;
// On a curl the biceps is the target, and "less" there is about momentum or load ("removes all
// momentum and keeps the biceps tensioned"), so the biceps half skips entries named "... Curl".
const isClaim = (text, name = '') => text.split(/(?<=[.!?;])\s+/).some(s =>
  (!/\bcurls?\b/i.test(name) && BICEPS.test(s) && LESS.test(s)) || (LATS.test(s) && PART.test(s)));
const CITE = /PMC\d{5,}|PMID:?\s*\d{6,}|\b10\.\d{4,}\/\S|et al\.?,?\s*\(?(?:19|20)\d{2}/i;

const fails = [];
const STR = String.raw`'(?:[^'\\\n]|\\.)*'`;
const strings = [];
// The exercise a string belongs to: the nearest name:'...' above it. None found = checked in full.
const names = [...src.matchAll(new RegExp(String.raw`\bname:\s*(${STR})`, 'g'))].map(m => [m.index, m[1]]);
const nameAt = i => names.findLast(([at]) => at < i)?.[1] || '';
const lineOf = i => src.slice(0, i).split('\n').length;
let whys = 0;
for (const m of src.matchAll(new RegExp(String.raw`\bwhy:\s*(${STR})`, 'g'))) { whys++; strings.push([lineOf(m.index), m[1].slice(1, -1), nameAt(m.index)]); }
for (const m of src.matchAll(new RegExp(String.raw`\bcues:\s*\[((?:\s*${STR}\s*,?)*)`, 'g')))
  for (const c of m[1].matchAll(new RegExp(STR, 'g'))) strings.push([lineOf(m.index), c[0].slice(1, -1), nameAt(m.index)]);

let claims = 0;
for (const [line, raw, name] of strings) {
  const s = norm(raw);
  if (!isClaim(s, name)) continue;
  claims++;
  if (!CITE.test(s)) fails.push(`[a] line ${line}: uncited pulling-grip claim: "${s.slice(0, 120)}"`);
}

for (const [slug, name] of [['t-bar-row', 'T-Bar Row'], ['neutral-grip-lat-pulldown', 'Neutral-Grip Lat Pulldown'], ['machine-high-row', 'Machine High Row'], ['inclined-torso-lat-pulldown', 'Inclined-Torso Lat Pulldown']])
  if (!src.includes(`'${slug}':{`) || !src.includes(`name:'${name}'`)) fails.push(`[b] '${slug}' is no longer in EXERCISE_BANK`);

for (const c of ['Neutral grip reduces bicep involvement', 'Full arc with zero bicep involvement', 'with less biceps contribution',
  'Neutral grip reduces the involvement of the biceps, keeping more load on the lat', 'Neutral grip decreases bicep involvement',
  'Lat isolation with zero involvement from the biceps', 'Lat isolation through full arc with zero biceps', 'no involvement from the biceps',
  'The neutral grip biases the lats, mainly the lower fibres',
  'bicep involvement is reduced', 'spares the biceps', 'without much biceps help', 'lowers biceps activity', 'biases the lower lat fibres', 'targets the upper lats',
  'hits the lower\u2212lats', 'the lower fibres of the lats', 'low\u200Ber lats'])
  if (!isClaim(norm(c))) fails.push(`[c] claim canary not matched: "${c}"`);
for (const c of ['keeps the biceps in a stronger position', 'Neutral grip for full range', 'without changing lat activation at all',
  'Lower until full arm extension; let lats stretch', 'reducing erector spinae and biceps femoris activation',
  'Bicep involvement makes it a two-muscle-in-one movement', 'Lower slowly so the biceps do the work',
  'No swinging: let the biceps do the work', 'Lower under control, keep biceps activation high'])
  if (isClaim(norm(c))) fails.push(`[c] harmless phrase matched: "${c}"`);

src.split('\n').forEach((l, i) => { if (/fonseca/i.test(l) && /PMC12452428/.test(l)) fails.push(`[d] line ${i + 1} credits PMC12452428 to Fonseca (first author: Buonsenso)`); });

const rawWhys = src.split('\n').filter(l => !/^\s*(\/\/|\*)/.test(l)).join('\n').match(/\bwhy:\s*['"`]/g)?.length || 0;
if (!whys || rawWhys !== whys) fails.push(`[e] walk read ${whys} why strings, the file has ${rawWhys}`);

if (fails.length) { fails.forEach(f => console.error('FAIL ' + f)); process.exit(1); }
console.log(`PASS pull-grip why: no uncited lat-region claim, or biceps-sparing claim outside the curls, in the listed wordings (${strings.length} why and cue strings read, ${claims} carry such a claim)`);
