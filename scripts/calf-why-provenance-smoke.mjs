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
//   [a] BUG-288 RULE, not a word list: every string on a calf entry (bank or static — why, cues,
//       and the entry's other strings) that names volume, reps, a rep range or count (15-25,
//       15 to 25, 20+), a fibre type (twitch, type I, fibre/fiber, oxidative), endurance, or
//       "only respond(s)" FAILS unless that entry's OWN source block (its contiguous leading //
//       comment lines plus the entry object, brace-matched) carries a PMC id or a 10.x DOI.
//       Allowlisted phrases are listed below, each with its reason, and must still occur
//       (a stale allowlist entry fails). The same rule runs on every non-comment line of
//       tandem.html that names calf/calves/soleus/gastrocnemius, cited on that line. Fail
//       closed on the population: the entity walk's count must equal a newline-tolerant name:
//       count (22 on 2026-11-30) and every entry must yield a why. No slow-twitch claim on any
//       non-comment line of programs.js or tandem.html. (Entity-keyed after two spelling-keyed
//       sweeps missed instances — SC-70, SC-75; rule-keyed after a word list let 15 new phrasings
//       through — BUG-288.)
//       KNOWN LIMIT: the vocabulary is the rule's, so a claim in words it does not list ("calves
//       are stubborn") passes, and a citation anywhere in the entry's block satisfies every line
//       of that entry. A rule over named topics, not a reader of meaning.
//   [b] seated-calf-raise's why does not match /high reps|15.25/i and none of its cues
//       matches /high reps/i
//   [c] the seated-calf-raise SOURCE block — from the end of the previous bank entry (the
//       last '},' before its key) up to the 'leg-press-calf-raise' key — carries
//       PMC10753835 or 10.3389/fphys.2023.1272106. A citation on the neighbouring
//       standing-calf-raise entry does NOT satisfy it.
//   [d] seated-calf-raise's why says standing raises are the priority
//
// Run: node scripts/calf-why-provenance-smoke.mjs   (exit 1 on any failure)
// Test hooks: CALF_WHY_SRC=<path> points every programs.js read at a copy, CALF_WHY_HTML=<path>
// points the tandem.html read at a copy (both used to mutation-test).
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const srcPath = process.env.CALF_WHY_SRC || resolve(here, '../programs.js');
const src = readFileSync(srcPath, 'utf8');
const { EXERCISE_BANK } = vm.runInNewContext(`(function(){ ${src}; return { EXERCISE_BANK }; })()`);

const fails = [];

// [a] keyed on the ENTITY (SC-75) and tested by a RULE (BUG-288), not a word list. Every calf
// entry — an EXERCISE_BANK key containing "calf", or a static {id:...} entry whose name contains
// "Calf" — is cut out of the source by brace matching (string- and comment-aware, so a ']' or '}'
// inside a cue cannot end it early, and a neighbour's comment cannot leak in). Its SOURCE BLOCK is
// its contiguous leading // comment lines plus the object itself. Every string literal in the
// object (why, cues, and the rest) is tested; literals joined by `+` are read as one string, so a
// claim split across a concatenation is still read whole. The BUG-287 word list this replaces let
// 15 new phrasings through ('Calves need volume.', 'Sets of 20+', 'Use 15 to 25 reps',
// 'mostly oxidative, fatigue-resistant fibres', 'type-one fibres', 'a high-volume muscle', ...).
// The rule is the BUG-288 row's, plus "only respond(s)", which the word list caught and the row's
// pattern alone would not (kept so no wording the old test failed now passes).
const CLAIM = /volume|\breps?\b|\d+\s*(?:-|–|to)\s*\d+|\d+\s*\+|twitch|type[ -]?(?:i|1|one)\b|fib(?:re|er)|oxidative|endurance|only respond/i;
const CITE = /PMC\d+|\b10\.\d+\/\S/;
// Phrases removed before the CLAIM test, each with its reason. A phrase that no longer occurs
// anywhere it is tested FAILS (a stale exception quietly widens the gate).
const ALLOW = [
  { phrase: /at maintenance volume/gi, reason: 'a prescription label naming the dose on the maintenance static entries (mt-calf2, mtf-calf2), not a claim about how calves grow' },
];
const QUOTES = new Set(["'", '"', '`']);
const endOfString = (t, i) => { for (let k = i + 1; k < t.length; k++) { if (t[k] === '\\') { k++; continue; } if (t[k] === t[i]) return k; } return -1; };
const skipComment = (t, k) => (t[k] === '/' && t[k + 1] === '/') ? t.indexOf('\n', k) : (t[k] === '/' && t[k + 1] === '*') ? t.indexOf('*/', k + 2) + 1 : null;
function matchClose(t, open) {
  const pairs = { '{': '}', '[': ']', '(': ')' }; const stack = [];
  for (let k = open; k < t.length; k++) {
    const ch = t[k];
    if (QUOTES.has(ch)) { k = endOfString(t, k); if (k < 0) return -1; continue; }
    const c = skipComment(t, k); if (c !== null) { if (c <= 0) return -1; k = c; continue; }
    if (pairs[ch]) stack.push(pairs[ch]);
    else if (ch === '}' || ch === ']' || ch === ')') { if (stack.pop() !== ch) return -1; if (!stack.length) return k; }
  }
  return -1;
}
function literals(t, a, b) {
  const out = [];
  for (let k = a; k < b; k++) {
    const c = skipComment(t, k); if (c !== null) { if (c <= 0) break; k = c; continue; }
    if (!QUOTES.has(t[k])) continue;
    const at = k; let text = '';
    for (;;) {
      const e = endOfString(t, k); if (e < 0 || e > b) return out;
      text += t.slice(k + 1, e).replace(/\\(.)/g, '$1');
      const m = /^\s*\+\s*(['"`])/.exec(t.slice(e + 1, b));
      if (!m) { k = e; break; }
      k = e + 1 + m[0].length - 1;
    }
    out.push({ text, at });
  }
  return out;
}
const lineOf = (t, at) => t.slice(0, at).split('\n').length;
const unallowed = (text, hits) => ALLOW.reduce((s, a, n) => s.replace(a.phrase, () => { hits[n]++; return ' '; }), text);
const allowHits = ALLOW.map(() => 0);
const lines = src.split('\n');
const lineStart = []; { let o = 0; for (const l of lines) { lineStart.push(o); o += l.length + 1; } }
let calfEntries = 0, calfLiterals = 0;
for (let i = 0; i < lines.length; i++) {
  const l = lines[i];
  const bankKey = (l.match(/^\s*'([a-z0-9-]*calf[a-z0-9-]*)':\{/) || [])[1];
  // a calf-named key in another table (e.g. a canonical-lift map) is not a bank entry
  const isBank = !!bankKey && Object.prototype.hasOwnProperty.call(EXERCISE_BANK, bankKey);
  const isStatic = /\{id:'/.test(l) && /name:'[^']*Calf/.test(l);
  if (!isBank && !isStatic) continue;
  calfEntries++;
  const label = isBank ? bankKey : (l.match(/\{id:'([^']+)'/) || [])[1];
  const open = lineStart[i] + (isBank ? l.indexOf('{') : l.indexOf('{id:'));
  const close = matchClose(src, open);
  if (close < 0) { fails.push(`[a] programs.js:${i + 1} calf entry ${label}: could not brace-match its object — not read, failing closed`); continue; }
  let c0 = i; while (c0 > 0 && /^\s*\/\//.test(lines[c0 - 1])) c0--;
  const block = src.slice(lineStart[c0], close + 1);
  const cited = CITE.test(block);
  const obj = src.slice(open, close + 1);
  if (!/\bwhy\s*:\s*['"`]/.test(obj.split('\n').filter(t => !/^\s*\/\//.test(t)).join('\n'))) {
    fails.push(`[a] programs.js:${i + 1} calf entry ${label} has no why string the guard can read — failing closed rather than passing an entry it did not test`);
  }
  for (const s of literals(src, open, close + 1)) {
    calfLiterals++;
    if (CLAIM.test(unallowed(s.text, allowHits)) && !cited) {
      fails.push(`[a] programs.js:${lineOf(src, s.at)} calf entry ${label} names volume / reps / a rep range / a fibre type with no PMC id or 10.x DOI in its own source block: "${s.text}"`);
    }
  }
}
// Fail closed on the population itself (SC-65): the entity walk must agree with a second count
// derived differently — every `name:'...Calf...'` in the whole source, whitespace (newlines
// included) allowed after `name:`, so an entry the walk cannot see is still counted here.
// On main 2026-11-30 that is 22 (6 EXERCISE_BANK + 16 static); no other table names a calf lift.
const nameCount = [...src.matchAll(/name:\s*'[^']*Calf[^']*'/g)].length;
if (calfEntries !== nameCount || calfEntries === 0) fails.push(`[a] calf entity walk found ${calfEntries} entries but the source names ${nameCount} calf lifts — the walk lost or invented entries`);
// tandem.html has no entry blocks, so the same rule runs per line: a non-comment line naming the
// calf muscles that matches CLAIM must carry its own PMC id or 10.x DOI.
const htmlPath = process.env.CALF_WHY_HTML || resolve(here, '../tandem.html');
const html = readFileSync(htmlPath, 'utf8');
html.split('\n').forEach((t, k) => {
  if (/^\s*(\/\/|\/?\*|<!--)/.test(t) || !/calf|calves|soleus|gastrocnemius/i.test(t)) return;
  if (CLAIM.test(unallowed(t, allowHits)) && !CITE.test(t)) fails.push(`[a] tandem.html:${k + 1} names the calf muscles with volume / reps / a rep range / a fibre type and no PMC id or 10.x DOI on the line`);
});
ALLOW.forEach((a, n) => { if (!allowHits[n]) fails.push(`[a] allowlisted phrase ${a.phrase} no longer occurs on any calf entry or calf line — remove it (stale exceptions quietly widen the gate)`); });
// Fibre-type wording anywhere else in either file (non-comment lines).
for (const [file, text] of [['programs.js', src], ['tandem.html', html]]) {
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
console.log(`PASS calf why provenance: ${calfEntries} calf entries (${calfLiterals} strings) and tandem.html's calf lines carry no uncited volume / rep / fibre-type wording, no slow-twitch claim, no high-rep claim on seated-calf-raise, Kinoshita 2023 cited on the entry, standing raises named the priority (4/4)`);
