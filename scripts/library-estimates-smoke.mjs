#!/usr/bin/env node
/**
 * library-estimates-smoke.mjs — BUG-201 guard: the library sign-up asks for starting weights.
 *
 * WHY THIS EXISTS: "Build My Own" has an optional Baseline Estimates step, and its numbers
 * become cfg.onboardingEstimates, the week-1 prefill. The "Choose a Program" (library) sign-up
 * had no such step and finalizeLibraryOnboarding() hard-coded `onboardingEstimates: {}`, so an
 * adopted program always started week 1 blank, and re-running that sign-up wiped any estimates
 * the account had already saved (cfg is replaced whole and syncToCloud() writes the column).
 * Kerwin's pick (2026-12-25, Decisions card bug-201-weights, option A): add the same optional
 * step Build My Own has. No new math, one optional screen.
 *
 * HARD (fails the gate). L1-L4 run the REAL functions, extracted from tandem.html and run in a
 * vm with a small fake DOM; L5 reads the markup.
 *   L1  a weight typed on the library step reaches cfg.onboardingEstimates, it is already there
 *       when adoptTemplate() runs (adoptTemplate syncs), and estimatedOneRM() returns the seeded
 *       1RM for that lift, which is what fills week 1.
 *   L2  a skipped step (nothing typed, nothing saved) finishes, with onboardingEstimates {}.
 *   L3  a skipped step keeps estimates the account already had; a lift typed now replaces only
 *       that lift's saved number.
 *   L4  the list is drawn in the library's own container, for the sex chosen on the step
 *       before; drawn again after a sex change, a value typed for a lift on both lists stays.
 *   L5  markup and step bookkeeping agree: OB_LIB_STEPS = library cards = sdot-lib dots =
 *       OB_LIB_LABELS, each label says "of <OB_LIB_STEPS>", the static label matches
 *       OB_LIB_LABELS[0], both estimate containers exist exactly once, obLibStep() redraws the
 *       list when the estimates step opens, and resetProgram() empties both lists.
 *
 * NOT ASSERTED: the rendered week-1 card itself (that path is shared with Build My Own and
 * reads cfg.onboardingEstimates through prescriptionOneRM(); L1 stops at estimatedOneRM()).
 *
 * TANDEM_HTML=<path> runs the gate against another copy of tandem.html (used to prove it red).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(process.env.TANDEM_HTML || join(root, 'tandem.html'), 'utf8');
const programsSrc = readFileSync(join(root, 'programs.js'), 'utf8');
const failures = [];
const fail = (m) => failures.push(m);

// ── extract a top-level declaration by name, balancing braces ──
function extractFn(name) {
  const re = new RegExp(`(?:async\\s+)?function\\s+${name}\\s*\\(`);
  const m = re.exec(html);
  if (!m) return null;
  let i = html.indexOf('{', m.index + m[0].length - 1);
  // skip default-parameter parentheses: find the body brace after the closing paren
  let depthP = 0, j = m.index + m[0].length - 1;
  for (; j < html.length; j++) { if (html[j] === '(') depthP++; else if (html[j] === ')') { depthP--; if (!depthP) break; } }
  i = html.indexOf('{', j);
  let depth = 0, k = i;
  for (; k < html.length; k++) { if (html[k] === '{') depth++; else if (html[k] === '}') { depth--; if (!depth) break; } }
  return html.slice(m.index, k + 1);
}
function extractConst(name) {
  const m = new RegExp(`const\\s+${name}\\s*=\\s*`).exec(html);
  if (!m) return null;
  let i = m.index + m[0].length;
  const open = html[i];
  if (open === '{' || open === '[') {
    const close = open === '{' ? '}' : ']';
    let depth = 0, k = i;
    for (; k < html.length; k++) { if (html[k] === open) depth++; else if (html[k] === close) { depth--; if (!depth) break; } }
    return html.slice(m.index, k + 1) + ';';
  }
  const end = html.indexOf(';', i);
  return html.slice(m.index, end + 1);
}

// ── tiny fake DOM: enough for renderBaselineEstimates / collectBaselineEstimates ──
class FakeInput { constructor(name, value) { this.dataset = { estName: name }; this.value = value || ''; } }
class FakeContainer {
  constructor(id) { this.id = id; this.inputs = []; this._html = ''; }
  set innerHTML(v) {
    this._html = v;
    this.inputs = [...v.matchAll(/data-est-name="([^"]*)"\s+value="([^"]*)"/g)].map(m => new FakeInput(m[1], m[2]));
  }
  get innerHTML() { return this._html; }
  querySelectorAll(sel) { return sel.includes('data-est-name') ? this.inputs : []; }
}
class FakeField { constructor(value) { this.value = value; this.dataset = {}; } removeAttribute() {} }

function makeContext({ priorEstimates } = {}) {
  const els = {
    obEstimateList: new FakeContainer('obEstimateList'),
    obLibEstimateList: new FakeContainer('obLibEstimateList'),
    'ob-lib-weight': new FakeField('180'),
    'ob-lib-target-weight': new FakeField('175'),
    'ob-lib-height-ft': new FakeField('5'),
    'ob-lib-height-in': new FakeField('10'),
    'ob-lib-age': new FakeField('30'),
    'ob-lib-start-date': new FakeField('2026-12-28'),
    'ob-lib-injuries': new FakeField(''),
  };
  const calls = { adopt: [] };
  const ctx = {
    console,
    document: {
      getElementById: (id) => els[id] || null,
      querySelectorAll: (sel) => {
        const m = /^#(\w+)\s+input\[data-est-name\]$/.exec(sel);
        return m && els[m[1]] ? els[m[1]].inputs : [];
      },
    },
    LS: { set() {}, get() { return null; } },
    showToast() {}, showView() {},
    localDateStr: () => '2026-12-28',
    exDisplayName: (n) => n,
    currentUser: { id: 'u1' },
    pendingLibraryTemplate: { id: 't1', code_goal_mapping: 'build_muscle', days_per_week: 4, duration_weeks: 12 },
    selectedSex: 'M', selectedExperience: 'intermediate', selectedThemeColor: '#1B5E38',
    currentWeek: 1,
    cfg: priorEstimates ? { goal: 'build_muscle', onboardingEstimates: { ...priorEstimates } } : null,
  };
  ctx.adoptTemplate = async () => { calls.adopt.push(JSON.parse(JSON.stringify(ctx.cfg.onboardingEstimates || null))); ctx.cfg.programSource = 'library'; };
  vm.createContext(ctx);
  // programs.js gives isFemaleSex and calcRM-independent helpers; tandem.html gives the rest.
  vm.runInContext(programsSrc, ctx);
  for (const src of parts) vm.runInContext(src, ctx);
  return { ctx, els, calls };
}

const names = ['renderBaselineEstimates', 'collectBaselineEstimates', 'finalizeLibraryOnboarding',
  'calcRM', 'seedOneRMFromEstimate', 'estimatedOneRM'];
const parts = [];
for (const n of names) { const s = extractFn(n); if (!s) fail(`extract: function ${n} not found in tandem.html`); else parts.push(s); }
for (const n of ['OB_ESTIMATE_LISTS', 'ONBOARDING_ESTIMATE_REPS']) { const s = extractConst(n); if (!s) fail(`extract: const ${n} not found`); else parts.push(s); }

const typeInto = (container, name, v) => { const inp = container.inputs.find(x => x.dataset.estName === name); if (inp) inp.value = String(v); return !!inp; };

if (!failures.length) {
  // L4 — library container, sex-correct list, redraw keeps a shared lift.
  {
    const { ctx, els } = makeContext();
    ctx.selectedSex = 'F';
    try { vm.runInContext("renderBaselineEstimates('obLibEstimateList')", ctx); } catch (e) { fail(`L4: renderBaselineEstimates('obLibEstimateList') threw: ${e.message}`); }
    const got = els.obLibEstimateList.inputs.map(i => i.dataset.estName);
    if (!got.includes('Hip Thrust')) fail(`L4: library list for sex F does not show the women's list (got: ${got.join(', ') || 'nothing'})`);
    if (els.obEstimateList.inputs.length) fail('L4: drawing the library list also drew into Build My Own\'s container');
    typeInto(els.obLibEstimateList, 'Romanian Deadlift', 135);
    ctx.selectedSex = 'M';
    vm.runInContext("renderBaselineEstimates('obLibEstimateList')", ctx);
    const after = els.obLibEstimateList.inputs.map(i => i.dataset.estName);
    if (!after.includes('Barbell Back Squat')) fail('L4: after a sex change the list was not redrawn for the new sex');
    const rdl = els.obLibEstimateList.inputs.find(i => i.dataset.estName === 'Romanian Deadlift');
    if (!rdl || rdl.value !== '135') fail('L4: a value typed for a lift on both lists was lost on redraw');
  }
  // L1 — typed weight reaches cfg before adoptTemplate, and seeds the week-1 1RM.
  {
    const { ctx, els, calls } = makeContext();
    vm.runInContext("renderBaselineEstimates('obLibEstimateList')", ctx);
    if (!typeInto(els.obLibEstimateList, 'Barbell Back Squat', 185)) fail('L1: no Barbell Back Squat input drawn in the library list');
    await vm.runInContext('finalizeLibraryOnboarding(null)', ctx);
    const est = ctx.cfg && ctx.cfg.onboardingEstimates;
    if (!est || est['Barbell Back Squat'] !== 185) fail(`L1: typed 185 did not reach cfg.onboardingEstimates (got ${JSON.stringify(est)})`);
    if (!calls.adopt.length) fail('L1: adoptTemplate was never called');
    else if (!calls.adopt[0] || calls.adopt[0]['Barbell Back Squat'] !== 185) fail(`L1: the estimate was not in cfg yet when adoptTemplate ran (it syncs): ${JSON.stringify(calls.adopt[0])}`);
    const rm = vm.runInContext("estimatedOneRM('Barbell Back Squat')", ctx);
    const want = vm.runInContext('seedOneRMFromEstimate(185, ONBOARDING_ESTIMATE_REPS)', ctx);
    if (!(rm > 0) || rm !== want) fail(`L1: estimatedOneRM() after the library sign-up is ${rm}, expected ${want} (week-1 prefill)`);
  }
  // L2 — skipped step, nothing saved before.
  {
    const { ctx } = makeContext();
    try {
      vm.runInContext("renderBaselineEstimates('obLibEstimateList')", ctx);
      await vm.runInContext('finalizeLibraryOnboarding(null)', ctx);
      const est = ctx.cfg && ctx.cfg.onboardingEstimates;
      if (!est || typeof est !== 'object' || Object.keys(est).length) fail(`L2: a skipped step should leave onboardingEstimates {} (got ${JSON.stringify(est)})`);
    } catch (e) { fail(`L2: a skipped step threw: ${e.message}`); }
  }
  // L3 — skipped step keeps saved estimates; a typed lift replaces only that lift.
  {
    const { ctx } = makeContext({ priorEstimates: { 'Barbell Row': 155, 'Romanian Deadlift': 185 } });
    vm.runInContext("renderBaselineEstimates('obLibEstimateList')", ctx);
    await vm.runInContext('finalizeLibraryOnboarding(null)', ctx);
    const est = (ctx.cfg && ctx.cfg.onboardingEstimates) || {};
    if (est['Barbell Row'] !== 155 || est['Romanian Deadlift'] !== 185) fail(`L3: a skipped step erased saved estimates (got ${JSON.stringify(est)})`);
    const b = makeContext({ priorEstimates: { 'Barbell Row': 155, 'Romanian Deadlift': 185 } });
    vm.runInContext("renderBaselineEstimates('obLibEstimateList')", b.ctx);
    typeInto(b.els.obLibEstimateList, 'Romanian Deadlift', 205);
    await vm.runInContext('finalizeLibraryOnboarding(null)', b.ctx);
    const e2 = (b.ctx.cfg && b.ctx.cfg.onboardingEstimates) || {};
    if (e2['Romanian Deadlift'] !== 205 || e2['Barbell Row'] !== 155) fail(`L3: typing one lift should replace only that lift (got ${JSON.stringify(e2)})`);
  }
}

// L5 — markup and bookkeeping.
{
  const stepsM = /const\s+OB_LIB_STEPS\s*=\s*(\d+)/.exec(html);
  const steps = stepsM ? Number(stepsM[1]) : NaN;
  const labelsSrc = extractConst('OB_LIB_LABELS');
  const labels = labelsSrc ? vm.runInNewContext(labelsSrc.replace(/^const\s+OB_LIB_LABELS\s*=\s*/, '(').replace(/;$/, ')')) : [];
  const cards = (html.match(/class="ob-lib-card[^"]*"\s+id="ob-lib-card-\d+"/g) || []).length;
  const dots = (html.match(/id="sdot-lib-\d+"/g) || []).length;
  if (!(steps > 0)) fail('L5: OB_LIB_STEPS not found');
  if (cards !== steps) fail(`L5: ${cards} library cards but OB_LIB_STEPS = ${steps}`);
  if (dots !== steps) fail(`L5: ${dots} sdot-lib dots but OB_LIB_STEPS = ${steps} (obLibStep() throws on a missing dot)`);
  if (labels.length !== steps) fail(`L5: ${labels.length} OB_LIB_LABELS but OB_LIB_STEPS = ${steps}`);
  labels.forEach((l, i) => { if (!l.startsWith(`Step ${i + 1} of ${steps} `)) fail(`L5: label ${i} "${l}" does not say "Step ${i + 1} of ${steps}"`); });
  const staticLabel = /id="obLibStepLabel">([^<]*)</.exec(html);
  if (!staticLabel || staticLabel[1] !== labels[0]) fail(`L5: the markup's first label "${staticLabel && staticLabel[1]}" differs from OB_LIB_LABELS[0]`);
  for (const id of ['obEstimateList', 'obLibEstimateList']) {
    const n = (html.match(new RegExp(`id="${id}"`, 'g')) || []).length;
    if (n !== 1) fail(`L5: id="${id}" appears ${n} time(s), expected 1`);
  }
  const step = extractFn('obLibStep') || '';
  if (!/renderBaselineEstimates\(\s*'obLibEstimateList'\s*\)/.test(step)) fail('L5: obLibStep() does not draw the library estimates list');
  const reset = extractFn('resetProgram') || '';
  if (!/obLibEstimateList/.test(reset)) fail('L5: resetProgram() does not empty the library estimates list (old numbers leak into a new sign-up)');
  const fin = extractFn('finalizeLibraryOnboarding') || '';
  if (/(^|[\s,{])onboardingEstimates\s*:\s*\{\s*\}/m.test(fin)) fail('L5: finalizeLibraryOnboarding() still hard-codes onboardingEstimates: {}');
}

if (failures.length) {
  console.log(`library-estimates-smoke: FAIL — ${failures.length} problem(s)`);
  for (const f of failures) console.log('  ✗ ' + f);
  process.exit(1);
}
console.log('library-estimates-smoke: PASS — L1 typed weight reaches cfg before adopt and seeds week 1; L2 skip works; L3 skip keeps saved estimates; L4 own container, sex-correct, redraw keeps values; L5 steps, dots, labels and ids agree');
