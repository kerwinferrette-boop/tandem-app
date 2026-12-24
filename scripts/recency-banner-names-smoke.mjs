#!/usr/bin/env node
// recency-banner-names-smoke.mjs — BUG-310.
//
// The one-off screen's recovery banner printed EXERCISE_BANK's raw primary tags: "rectus
// abdominis lower", "bicep brachii long head". That is not how a lifter names a muscle, and it
// states a sub-region the coaching copy cannot support (BUG-308).
//
// BEHAVIOURAL: the real recentMuscleLoad(), muscleDisplayName() and renderRecencyBanner() are cut
// out of tandem.html and run against the real programs.js bank.
//   [a] every primary tag in the bank resolves to a name in the list pinned below, and the app's
//       map holds no name outside it. (A tag mapped to the wrong listed name passes.)
//   [b] for EVERY bank exercise and every goal: log it an hour ago, render the banner, and the
//       muscle list holds only listed names, each once.
//   [c] Reverse Crunch reads "abs".
//   [d] a set is listed one hour inside the goal's own window and gone one hour outside it.
//   [e] the muscle-week card, rendered, takes its eight labels from the same map.
//
// Run: node scripts/recency-banner-names-smoke.mjs   TANDEM_HTML=<path> reads a copy.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import vm from 'node:vm';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(process.env.TANDEM_HTML || join(root, 'tandem.html'), 'utf8');
const fails = [];
// A missing name map is a failure, but the banner still runs so the red shows what users would read.
const cut = (head, stub = '') => {
  const s = html.indexOf(head);
  if (s < 0) { fails.push(`cannot find \`${head}\` in tandem.html`); return stub; }
  return html.slice(s, html.indexOf('\n}', s) + 2) + ';\n';
};
const parts = [cut('const RECOVERY_PARAMS = {'), cut('function bankIndexByName('), cut('function recentMuscleLoad('), cut('const MUSCLE_DISPLAY_NAMES = {', 'const MUSCLE_DISPLAY_NAMES = {};'),
  cut('function muscleDisplayName(', 'const muscleDisplayName = t => t;'), cut('function renderRecencyBanner('), cut('function renderMuscleWeek('),
  'function renderMuscleHeatmap() {} function computeWeekMuscleGrouped() { return { grouped: {}, mev: 10 }; }'];

const el = { textContent: '' };
const made = [];
const node = () => { const n = { textContent: '', className: '', style: {}, append() {}, appendChild() {}, setAttribute() {}, classList: { add() {} } }; made.push(n); return n; };
const rows = node();
const ctx = { console, window: {}, document: { getElementById: id => (id === 'dashMuscleRows' ? rows : el), createElement: node } };
vm.createContext(ctx);
vm.runInContext(readFileSync(join(root, 'programs.js'), 'utf8') + '\nlet _bankByName = null, _oneoffSets = null; let __goal = "build_muscle"; const oneOffGoalKey = () => __goal;\n' + parts.join('\n')
  + '\nglobalThis.t = { bank: EXERCISE_BANK, goals: Object.keys(RECOVERY_PARAMS), name: muscleDisplayName, map: MUSCLE_DISPLAY_NAMES, windowOf: g => RECOVERY_PARAMS[g].sameGroupHours, week: renderMuscleWeek, names: Object.values(MUSCLE_DISPLAY_NAMES), render: (g, sets) => { __goal = g; _oneoffSets = sets; renderRecencyBanner(); } };', ctx);
const { bank, goals, name, names, map, render, windowOf, week } = ctx.t;
// The muscle-week card's row labels, with every name in the shared map prefixed.
const weekLabels = prefix => {
  const saved = { ...map };
  for (const k in map) map[k] = prefix + map[k];
  made.length = 0; week(); Object.assign(map, saved);
  return made.map(n => n.textContent).filter(t => t && !/\d/.test(t));
};

// The whole vocabulary, pinned here on purpose: a new name (say "Upper Chest") fails until someone
// decides it is a muscle name and not a sub-region claim, and adds it.
const allowed = new Set(['chest', 'lats', 'upper back', 'lower back', 'traps', 'front delts', 'side delts', 'rear delts',
  'rotator cuff', 'biceps', 'triceps', 'forearms', 'abs', 'obliques', 'quads', 'hamstrings', 'glutes', 'adductors', 'hip flexors', 'calves']);
for (const n of names) if (!allowed.has(n.toLowerCase())) fails.push(`[a] "${n}" is not in the pinned list of muscle names`);
const tags = new Set(Object.values(bank).flatMap(e => e.muscleGroups.primary));
for (const t of tags) if (!allowed.has(name(t).toLowerCase())) fails.push(`[a] primary tag '${t}' has no display name (got "${name(t)}")`);

const hourAgo = () => new Date(Date.now() - 3600000).toISOString();
let rendered = 0;
for (const e of Object.values(bank)) for (const g of goals) {
  render(g, [{ exercise_name: e.name, created_at: hourAgo() }]);
  const m = el.textContent.match(/recovery window: (.*?)\. These/);
  if (!m) { fails.push(`[b] ${e.name}/${g}: no muscle list in "${el.textContent}"`); continue; }
  rendered++;
  const list = m[1].split(', ');
  if (new Set(list).size !== list.length) fails.push(`[b] ${e.name}/${g}: a name repeats: ${m[1]}`);
  for (const n of list) if (!allowed.has(n)) fails.push(`[b] ${e.name}/${g}: "${n}" is not a display name`);
}
if (!rendered || !goals.length) fails.push('[b] rendered nothing');

render('build_muscle', [{ exercise_name: 'Reverse Crunch', created_at: hourAgo() }]);
if (!/: abs(,|\.)/.test(el.textContent)) fails.push(`[c] Reverse Crunch banner reads "${el.textContent}"`);
render('build_muscle', [{ exercise_name: 'Reverse Crunch', created_at: new Date(Date.now() - 100 * 3600000).toISOString() }]);
if (!/^Nothing trained/.test(el.textContent)) fails.push(`[d] a 100h-old set gives "${el.textContent}"`);
for (const g of goals) {
  const h = windowOf(g);
  const at = hrs => { render(g, [{ exercise_name: 'Reverse Crunch', created_at: new Date(Date.now() - hrs * 3600000).toISOString() }]); return el.textContent; };
  if (!at(h - 1).includes(`${h}h recovery window: abs`)) fails.push(`[d] ${g}: a set ${h - 1}h old is not listed: "${el.textContent}"`);
  if (!at(h + 1).startsWith('Nothing trained')) fails.push(`[d] ${g}: a set ${h + 1}h old is still listed: "${el.textContent}"`);
}
const before = weekLabels(''), after = weekLabels('Renamed ');
if (before.length !== 8 || before.some(n => !allowed.has(n.toLowerCase()))) fails.push(`[e] muscle-week card labels: ${JSON.stringify(before)}`);
if (after.some((n, i) => n !== 'Renamed ' + before[i])) fails.push(`[e] renaming the shared map does not rename the card: ${JSON.stringify(after)}`);

if (fails.length) { fails.slice(0, 12).forEach(f => console.error('FAIL ' + f)); console.error(`${fails.length} failure(s)`); process.exit(1); }
console.log(`PASS recovery banner uses plain muscle names (${tags.size} primary tags, ${rendered} banners rendered)`);
