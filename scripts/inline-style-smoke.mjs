#!/usr/bin/env node
// inline-style-smoke.mjs — no new inline font-size or colour may bypass the THEME LAYER.
//
// Origin: 2026-11-17 theme pass (docs/handoff-2026-11-17.md step 8). The THEME LAYER at the
// end of tandem.html's <style> is the one place the app's look is decided, but 264 inline
// style="" attributes in the markup and JS templates sat outside it (71 set a font-size,
// 104 a colour or background), so a theme edit could not reach them. Their font-size /
// colour / weight / line-height declarations were moved into THEME LAYER family 7, "text &
// colour roles" (.tx-*). Layout (margin, padding, display, width) stayed inline on purpose:
// display and width are toggled from JS and none of it is a look decision.
// Proof of no visual change was a computed-style diff of every element over 34 app states
// (auth, every onboarding card, Home/Log/You/Duel, tracker, every modal, post-finish
// history/PRs, template fixtures) in both prefers-color-scheme values: 0 differences.
//
// This is a class-level check (like design-coverage-smoke.mjs), not a per-bug one.
//
// ASSERTIONS
//   [I1] no style="" / style='' attribute in tandem.html or programs.js declares a gated
//        property (font-size, color, background, background-color, border-color,
//        -webkit-text-fill-color) unless its line carries an ALLOWED_INLINE marker. A
//        conditional fragment inside ${...} counts: it is still inline.
//   [I2] no JS string literal outside a style attribute is a CSS declaration list with a
//        gated property (the `const cell = '...color:...'` / ternary-fragment shape that is
//        later interpolated into style=""), nor any .style.cssText assignment carrying one,
//        unless allowlisted.
//   [I3] direct .style.<gated> = assignments in JS are runtime values a stylesheet cannot
//        know (partner colours, trend colours). Each one must carry an ALLOWED_RUNTIME
//        marker, and the TOTAL is pinned (SC-33) so a new one cannot hide behind a marker.
//   [I4] every allowlist marker still matches exactly the pinned number of sites — a stale
//        or widened entry fails (an allowlist that only grows is how gates rot).
//   [I5] family 7 is consistent: every tx-* class used outside <style> has a rule, every
//        rule is used, and no element carries the reserved id the rules rank on.
//   [I6] canary (SC-55): the scanner found the style attributes it should, so a broken
//        regex reads as a failure, not as a clean file.
//
// MUTATION RECORD: see the bottom of this file.
//
// Run: node scripts/inline-style-smoke.mjs

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const FILE = process.env.INLINE_STYLE_SMOKE_FILE || path.join(root, 'tandem.html');
const html = readFileSync(FILE, 'utf8');
const programs = readFileSync(path.join(root, 'programs.js'), 'utf8');

let failures = 0;
function check(label, cond, detail) {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}`);
  if (!cond) { failures++; if (detail) for (const d of [].concat(detail).slice(0, 25)) console.log(`        ${d}`); }
}

// A gated declaration: the property name at a declaration boundary. `background-image`,
// `border-radius`, `--custom` and `font-family` do not match.
const GATED = /(?:^|[;{\s'"`?:])(font-size|color|background|background-color|border-color|-webkit-text-fill-color)\s*:/;

// [I1] inline attributes allowed to keep a gated declaration. `count` is how many style
// attributes the marker's lines may hold in total.
const ALLOWED_INLINE = [
  { marker: 'class="pl-swatch"', count: 6, reason: 'plate legend swatches: the colour IS the content (it names a plate by its colour), mirroring the PC table in calcPlates()' },
  { marker: 'class="profile-swatch" data-skin=', count: 5, reason: 'skin-tone picker swatches in the profile sheet: the colour IS the option being picked' },
  { marker: 'class="profile-swatch" data-color="${c.hex}"', count: 1, reason: 'theme-colour swatch in the profile sheet: runtime colour from COLOR_OPTIONS' },
  { marker: 'data-color="${c.hex}" style="background:${c.hex};" onclick="selectThemeColor', count: 1, reason: 'theme-colour swatch in onboarding: runtime colour from COLOR_OPTIONS' },
  { marker: 'background:${selectedThemeColor', count: 1, reason: 'review-step preview of the picked theme colour: runtime value' },
  { marker: 'style="color:${g.color}"', count: 1, reason: 'review-step goal label in that goal\'s own colour: per-goal data value' },
  { marker: 'background:${PC[p]};', count: 1, reason: 'plate graphic: the plate colour is data (PC table)' },
  { marker: 'style="font-family:var(--font-display);color:${color};"', count: 1, reason: 'strength-trend delta: the same runtime trend colour also feeds the SVG fill/stroke; one variable, one home' },
];
// [I2] string literals / cssText allowed to carry a gated declaration.
const ALLOWED_FRAGMENT = [];
// [I3] runtime .style.<gated> = assignments, by marker; TOTAL pinned below.
const ALLOWED_RUNTIME = [
  { marker: 'gapVal.style.color = color', count: 1, reason: 'onboarding weight-gap readout colour follows the computed gain/loss' },
  { marker: 'PtsEl.style.color', count: 6, reason: 'duel points in each partner\'s chosen colour (and reset to the stylesheet when there is no partner)' },
  { marker: 'barFill.style.background', count: 2, reason: 'duel bar: two-colour gradient from the partners\' colours, reset when no partner' },
  { marker: 'dotEl.style.background', count: 4, reason: 'weekly win dots in the winner\'s colour (split gradient for a tie)' },
  { marker: 'Dot.style.background = ', count: 2, reason: 'duel sheet day dots in the winner\'s colour' },
  { marker: 'bar.style.background = ', count: 2, reason: 'muscle-recovery bars: colour-mix by recovery percentage; full bar accent' },
  { marker: 'ring.style.borderColor = color', count: 1, reason: 'onboarding colour-ring preview follows the theme colour the user just picked' },
  { marker: "ring.style.borderColor = '#1B5E38'", count: 1, reason: 'reset puts the preview ring back on the default theme colour, the same #1B5E38 the default swatch carries (a data value, not a look decision)' },
  { marker: 'dotEl.style.borderColor = key === todayKey', count: 1, reason: 'Home week-dot row: today outline set per dot at render, paired with its borderWidth; a .today class would do it, left as is to keep this pass free of JS rewrites. 0030: the dots follow the home duel\'s 7-day block, so today is matched by date, not by Monday index' },
];
const RUNTIME_TOTAL = 20; // SC-33: the total, so a new assignment cannot hide behind an existing marker

const styleEnd = html.indexOf('</style>');
const lines = html.split('\n');
const lineOf = idx => html.slice(0, idx).split('\n').length;

// ---- [I1] style attributes ------------------------------------------------------------
function styleAttrs(src) {
  const out = [];
  const re = /style=(["'])/g;
  let m;
  while ((m = re.exec(src))) {
    const q = m[1]; let i = re.lastIndex, depth = 0;
    for (; i < src.length; i++) {
      if (src.startsWith('${', i)) { depth++; i++; continue; }
      if (src[i] === '}' && depth) { depth--; continue; }
      if (src[i] === q && !depth) break;
    }
    out.push({ idx: m.index, value: src.slice(re.lastIndex, i) });
    re.lastIndex = i + 1;
  }
  return out;
}
const attrs = styleAttrs(html).filter(a => a.idx > styleEnd);
const progAttrs = styleAttrs(programs);
const inlineHits = new Map(ALLOWED_INLINE.map(a => [a.marker, 0]));
const badInline = [];
for (const a of attrs) {
  if (!GATED.test(a.value)) continue;
  const line = lines[lineOf(a.idx) - 1];
  const ok = ALLOWED_INLINE.find(x => line.includes(x.marker));
  if (ok) inlineHits.set(ok.marker, inlineHits.get(ok.marker) + 1);
  else badInline.push(`tandem.html:${lineOf(a.idx)}  style="${a.value.slice(0, 90)}"`);
}
for (const a of progAttrs) if (GATED.test(a.value)) badInline.push(`programs.js  style="${a.value.slice(0, 90)}"`);
check(`[I1] no inline font-size/colour outside the allowlist (${attrs.length} style attributes scanned)`, badInline.length === 0,
  badInline.map(b => `${b}  — move it to a THEME LAYER family 7 text role (.tx-*), or allowlist it here with a reason`));

// ---- [I2] declaration-list string literals + cssText -----------------------------------
const script = html.slice(styleEnd);
const scriptOffset = styleEnd;
const insideAttr = idx => attrs.some(a => idx >= a.idx && idx <= a.idx + a.value.length + 8);
const fragHits = new Map(ALLOWED_FRAGMENT.map(a => [a.marker, 0]));
const badFrag = [];
// a quoted literal whose whole body is `prop:value;` pairs, at least one gated
const DECL_LIST = /(['"`])((?:\s*-?[a-z-]+\s*:\s*[^;'"`<>]+;?)+)\1/g;
let fm;
while ((fm = DECL_LIST.exec(script))) {
  const body = fm[2];
  if (!/:/.test(body) || !GATED.test(';' + body)) continue;
  const idx = scriptOffset + fm.index;
  if (insideAttr(idx)) continue;
  const line = lines[lineOf(idx) - 1];
  if (/^\s*\/\//.test(line)) continue;
  // ignore non-CSS look-alikes: object keys like { color: x }, URLs, and querySelector strings
  if (!/;/.test(body) && !/\.style\.cssText|style\s*=|style="/.test(line) && !/^\s*(font-size|color|background|background-color|border-color)\s*:\s*(var\(|#|rgb|transparent)/.test(body)) continue;
  const ok = ALLOWED_FRAGMENT.find(x => line.includes(x.marker));
  if (ok) fragHits.set(ok.marker, fragHits.get(ok.marker) + 1);
  else badFrag.push(`tandem.html:${lineOf(idx)}  ${fm[0].slice(0, 100)}`);
}
check('[I2] no CSS declaration string (interpolated into style="" or assigned to cssText) carries a font-size/colour', badFrag.length === 0,
  badFrag.map(b => `${b}  — put the font-size/colour in a .tx-* role and add the class instead`));

// ---- [I3] runtime .style.<gated> = assignments ----------------------------------------
const RUNTIME_RE = /\.style\.(color|fontSize|background|backgroundColor|borderColor|webkitTextFillColor)\s*=(?!=)|\.style\.setProperty\(\s*['"](color|font-size|background|background-color|border-color)['"]/g;
const rtHits = new Map(ALLOWED_RUNTIME.map(a => [a.marker, 0]));
const badRt = [];
let rtTotal = 0, rm;
while ((rm = RUNTIME_RE.exec(script))) {
  const ln = lineOf(scriptOffset + rm.index);
  const line = lines[ln - 1];
  if (/^\s*\/\//.test(line)) continue;
  rtTotal++;
  const ok = ALLOWED_RUNTIME.find(x => line.includes(x.marker));
  if (ok) rtHits.set(ok.marker, rtHits.get(ok.marker) + 1);
  else badRt.push(`tandem.html:${ln}  ${line.trim().slice(0, 110)}`);
}
for (const m of programs.matchAll(RUNTIME_RE)) badRt.push(`programs.js  ${m[0]}`);
check('[I3] every runtime .style colour/size assignment is an allowlisted runtime value', badRt.length === 0,
  badRt.map(b => `${b}  — a fixed colour belongs in a .tx-* role; a runtime one needs an ALLOWED_RUNTIME entry with its reason`));
check(`[I3] runtime colour/size assignment total is pinned at ${RUNTIME_TOTAL} (found ${rtTotal})`, rtTotal === RUNTIME_TOTAL,
  rtTotal > RUNTIME_TOTAL ? 'a new runtime assignment was added: confirm it is truly runtime, then raise RUNTIME_TOTAL with a reason' : 'one was removed: lower RUNTIME_TOTAL and its marker count');

// ---- [I4] allowlists are exact ---------------------------------------------------------
const stale = [];
for (const a of ALLOWED_INLINE) if (inlineHits.get(a.marker) !== a.count) stale.push(`ALLOWED_INLINE "${a.marker}": expected ${a.count}, matched ${inlineHits.get(a.marker)}`);
for (const a of ALLOWED_FRAGMENT) if (fragHits.get(a.marker) !== a.count) stale.push(`ALLOWED_FRAGMENT "${a.marker}": expected ${a.count}, matched ${fragHits.get(a.marker)}`);
for (const a of ALLOWED_RUNTIME) if (rtHits.get(a.marker) !== a.count) stale.push(`ALLOWED_RUNTIME "${a.marker}": expected ${a.count}, matched ${rtHits.get(a.marker)}`);
for (const a of [...ALLOWED_INLINE, ...ALLOWED_FRAGMENT, ...ALLOWED_RUNTIME]) if (!a.reason || a.reason.length < 15) stale.push(`allowlist entry "${a.marker}" has no real reason`);
check('[I4] every allowlist entry matches exactly its pinned count and states a reason', stale.length === 0, stale);

// ---- [I5] family 7 consistency ---------------------------------------------------------
const css = html.slice(0, styleEnd);
const famStart = css.indexOf('/* 7 — text & colour roles');
const famCss = famStart >= 0 ? css.slice(famStart) : '';
const defined = new Set([...famCss.matchAll(/:is\(#th-inline-rank,\.(tx-[a-z0-9-]+)\)\{/g)].map(m => m[1]));
const used = new Set([...script.matchAll(/\btx-[a-z0-9]+(?:-[a-z0-9]+)*/g)].map(m => m[0]));
const missing = [...used].filter(c => !defined.has(c));
const dead = [...defined].filter(c => !used.has(c));
check(`[I5] family 7 exists in the THEME LAYER (${defined.size} roles)`, famStart > css.indexOf('THEME LAYER') && defined.size > 0);
check('[I5] every .tx-* class used in markup/JS has a family 7 rule', missing.length === 0, missing);
check('[I5] every family 7 rule is used (no dead roles)', dead.length === 0, dead);
check('[I5] no element carries the reserved id the roles rank on', !/id=["']th-inline-rank["']/.test(script));
const outside = [...css.slice(0, famStart >= 0 ? famStart : css.length).matchAll(/\.tx-[a-z0-9-]+\s*[{,]/g)].map(m => m[0]);
check('[I5] .tx-* roles are defined only in family 7 (one home)', outside.length === 0, outside);

// ---- [I6] canary ------------------------------------------------------------------------
check(`[I6] canary: scanner saw a realistic number of style attributes (${attrs.length} >= 100) and the allowlisted ones`,
  attrs.length >= 100 && [...inlineHits.values()].some(v => v > 0));

console.log(failures ? `\nFAIL: ${failures} assertion(s)` : '\nALL INLINE-STYLE ASSERTIONS PASS');
process.exit(failures ? 1 : 0);

// MUTATION RECORD (2026-11-17; each applied alone to a COPY of tandem.html via
// INLINE_STYLE_SMOKE_FILE, never to the working tree, so no revert was ever needed):
//   M1  font-size added to a static markup span                       -> [I1]
//   M2  colour added to a JS template div (templateCardHTML tagline)  -> [I1] (+[I5] dead role)
//   M3  colour as a ${cond ? 'color:...' : ''} fragment in style=""    -> [I1] (+[I5])
//   M4  colour put back into the journal's interpolated `const cell`  -> [I2]
//   M5  overdue badge back to .style.cssText = 'color:...'            -> [I2] (+[I5])
//   M6  a new _badge.style.color = ... assignment                     -> [I3] x2 (marker + pinned total)
//   M7  one family 7 rule deleted while its class is still used       -> [I5] missing rule
//   M8  an unused family 7 rule added                                 -> [I5] dead role
//   M9  one plate-legend swatch removed (allowlist now over-counts)   -> [I4]
//   M10 a .tx-* rule defined outside family 7                         -> [I5] one home
//   M11 an element given id="th-inline-rank"                          -> [I5] reserved id
//   M12 a second inline goal-colour site (allowlist widened silently) -> [I4]
//   C   every style=" after </style> renamed (scanner sees nothing)   -> [I6] canary (+[I2], [I4])
//   Not mutated: the programs.js branches of [I1]/[I3] (programs.js is read from the repo path,
//   not the env override; it has 0 style attributes and 0 .style assignments today).
