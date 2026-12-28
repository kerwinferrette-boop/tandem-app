#!/usr/bin/env node
// BUG-323 (science ingestion) — static guard on programs.js copy.
// A why string that credits a triceps exercise with isolating, biasing, targeting or driving a
// named triceps head must carry a source in the same string. The source: Maeo S et al. (2023)
// Eur J Sport Sci 23(7):1240-1250, DOI 10.1080/17461391.2022.2100279 — overhead cable elbow
// extension grew the long head AND the lateral+medial heads more than arm-at-side work.
// [a] an uncited head claim fails; [b] the edited entries exist and the five overhead whys cite
// Maeo 2023; [c] canaries; [d] the walk read every why.
// NOT COVERED: cues, claims worded without a listed head phrase or emphasis word, and whether
// the cited paper supports the sentence.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const src = readFileSync(process.env.TRICEPS_WHY_SRC || resolve(here, '../programs.js'), 'utf8');

const norm = s => s.normalize('NFKC').replace(/\\(['"\\])/g, '$1')
  .replace(/[\u00AD\u200B-\u200F\u2060\uFEFF]/g, '').replace(/[\u2010-\u2015\u2212]/g, '-').replace(/\s+/g, ' ');

const TRI_CTX = /\btri(?:cep|ceps)\b|\bpushdowns?\b|\bskull[- ]?crushers?\b|\bkickbacks?\b/i;
const HEAD = /\b(?:long|lateral|medial)(?: and (?:lateral|medial))?(?: tri(?:cep|ceps))? heads?\b|\b(?:largest|biggest) (?:tri(?:cep|ceps) )?head\b/i;
const EMPH = /\b(?:isolat\w*|bias\w*|target\w*|emphasi[sz]\w*|hardest|undertrain\w*|finisher|burn(?:ed|s)? out|driv(?:e|es|ing))\b/i;
const isClaim = (s, name = '') => (TRI_CTX.test(s) || TRI_CTX.test(name)) && HEAD.test(s) && EMPH.test(s);
const CITE = /PMC\d{5,}|PMID:?\s*\d{6,}|\b10\.\d{4,}\/\S|et al\.?,?\s*\(?(?:19|20)\d{2}/i;

const fails = [];
const STR = String.raw`'(?:[^'\\\n]|\\.)*'`;
const names = [...src.matchAll(new RegExp(String.raw`\bname:\s*(${STR})`, 'g'))].map(m => [m.index, m[1].slice(1, -1)]);
const nameAt = i => names.findLast(([at]) => at < i)?.[1] || '';
const lineOf = i => src.slice(0, i).split('\n').length;
const whys = [];
for (const m of src.matchAll(new RegExp(String.raw`\bwhy:\s*(${STR})`, 'g')))
  whys.push([lineOf(m.index), norm(m[1].slice(1, -1)), nameAt(m.index), m.index]);

let claims = 0;
for (const [line, s, name] of whys) {
  if (!isClaim(s, name)) continue;
  claims++;
  if (!CITE.test(s)) fails.push(`[a] line ${line} (${name}): uncited triceps-head claim: "${s.slice(0, 120)}"`);
}

const whyAfter = marker => {
  const at = src.indexOf(marker);
  if (at < 0) return null;
  const w = whys.find(([, , , idx]) => idx > at);
  return w ? w[1] : null;
};
for (const [marker, mustCiteMaeo] of [["'tricep-overhead-extension':{", true], ["'cable-overhead-extension':{", true],
  ["'tricep-rope-pushdown':{", false], ["'straight-bar-pushdown':{", false],
  ["{id:'bm-ohe'", true], ["{id:'bmf-ohe'", true], ["{id:'bm-push'", false], ["{id:'bmf-push'", false], ["{id:'s5-ohe'", true]]) {
  const w = whyAfter(marker);
  if (w === null) { fails.push(`[b] ${marker} is gone`); continue; }
  if (mustCiteMaeo && !(/Maeo et al\.? \(?2023/.test(w) && /10\.1080\/17461391\.2022\.2100279/.test(w)))
    fails.push(`[b] ${marker} why does not cite Maeo et al. 2023 with its DOI`);
}

for (const c of ['Lateral and medial tricep head isolation.', 'Lateral and medial head finisher.',
  'The long head is the largest tricep head, loaded hardest in overhead position.',
  'Most programs only do pushdowns and leave the biggest head undertrained.',
  'Pushdowns isolate the lateral head.', 'Kickbacks bias the lateral head at lockout.',
  'Lateral and medial head isolation after overhead ext has burned out the long head.',
  'driving the lateral and medial heads with more absolute load', 'Pushdowns isolate the medial head.'])
  if (!isClaim(norm(c), 'Tricep Rope Pushdown')) fails.push(`[c] claim canary not matched: "${c}"`);
for (const c of ['The incline position places the long head of the bicep in a stretched starting position.',
  'Lockout strength lives in the triceps.', 'Elbows pinned to sides, forearms are the only moving part.',
  'Targets the lateral delt.', 'Keeps the long head of the biceps under tension.'])
  if (isClaim(norm(c), c.includes('bicep') ? 'Incline DB Curl' : 'Cable Lateral Raise')) fails.push(`[c] harmless phrase matched: "${c}"`);
if (CITE.test('Most programs do only pushdowns.')) fails.push('[c] CITE matched an uncited string');

const rawWhys = src.split('\n').filter(l => !/^\s*(\/\/|\*)/.test(l)).join('\n').match(/\bwhy:\s*['"`]/g)?.length || 0;
if (!whys.length || rawWhys !== whys.length) fails.push(`[d] walk read ${whys.length} why strings, the file has ${rawWhys}`);

if (fails.length) { fails.forEach(f => console.error('FAIL ' + f)); process.exit(1); }
console.log(`PASS triceps arm-position why: every triceps-head emphasis claim is cited (${whys.length} why strings read, ${claims} carry such a claim)`);
