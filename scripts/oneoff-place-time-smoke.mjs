#!/usr/bin/env node
// ═══════════════════════════════════════════════════════
// oneoff-place-time-smoke.mjs — Kerwin's four in-app notes of 2026-12-24, and the centred Finish.
//
// ENGINE (vm, programs.js alone)
//   E1  a one-off built for a home gear list holds nothing outside that list, no gym-only
//       station, and no pull-up-bar move without a bar: every gear subset x focus x goal
//   E2  with a time limit, the estimate is within it: every focus x goal x tier x 20/30/45/60
//   E3  the time fit keeps compounds first: no compound is dropped while an accessory, core
//       move or finisher stays, and no compound goes under 3 sets
//   E4  no place and no limit is byte-identical to a call that never heard of either
// APP (Chromium, stubbed Supabase, driven by taps)
//   A1  Create New asks place and time before the goal
//   A2  home + rack + 50 lb + 30 min renders a day with only that equipment, at most 30 min on
//       its own chip, and no starting dumbbell above 50 lb
//   A3  swap offers on that day respect the place too
//   A4  ticking the first half of a one-off superset starts no timer; the second starts one
//   A5  a day opens on one block; Next opens the following one; a superset opens both lifts
//   A6  Finish is centred on the screen, within 1 px, at two widths
//   A7  Tools opens both calculators
//
// DOES NOT COVER: iOS Safari, real sync, or whether it looks right to a person. A flat bench at
// home is assumed by the app, not asked.
// Run: node scripts/oneoff-place-time-smoke.mjs [--shots dir]
// ═══════════════════════════════════════════════════════
import vm from 'node:vm';
import http from 'node:http';
import { mkdirSync, readFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const SHOTS = process.argv.includes('--shots') ? process.argv[process.argv.indexOf('--shots') + 1] : null;
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
let failures = 0;
const check = (id, ok, msg) => { console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${msg}`); if (!ok) failures++; };

// ── ENGINE ──
const code = readFileSync(path.join(ROOT, 'programs.js'), 'utf8');
const E = vm.runInNewContext(`(function(){${code};return{EXERCISE_BANK,getSingleDay,ONEOFF_FOCUSES,estimateSessionMinutes}})()`,
  { console: { log() {}, warn() {}, error() {} }, Math });
const byName = Object.fromEntries(Object.values(E.EXERCISE_BANK).map(e => [e.name, e]));
const GOALS = ['fat_burn', 'transform', 'build_muscle'];
const lifts = (d) => d.blocks.filter(b => !b.cardio).flatMap(b => b.exs);
const all = (d) => d.blocks.flatMap(b => b.exs);
{
  const items = ['dumbbell', 'barbell', 'pullup_bar', 'band'];
  let days = 0; const bad = [];
  for (let m = 0; m < 16; m++) {
    const has = items.filter((_, i) => m & (1 << i));
    for (const f of E.ONEOFF_FOCUSES) for (const goal of GOALS) {
      const d = E.getSingleDay(f, { tier: 'full_gym', gear: ['bodyweight', ...has], goal, supersets: true, cardio: goal === 'fat_burn' });
      days++;
      for (const x of all(d)) {
        const e = byName[x.name];
        if ((e.equipment !== 'bodyweight' && !has.includes(e.equipment)) || /Landmine|Decline|Trap Bar|EZ-Bar|^Dips$/.test(x.name)
          || (/Pull-Up|Chin-Up|Hanging|Toes-to-Bar/.test(x.name) && !has.includes('pullup_bar'))) bad.push(`${has}|${f}|${x.name}`);
      }
      if (!lifts(d).length) bad.push(`${has}|${f}|EMPTY`);
    }
  }
  check('E1', !bad.length, `${days} home days: ${bad.length} illegal pick(s) ${bad.slice(0, 3).join('; ')}`);
}
{
  let days = 0; const over = [], order = [];
  for (const tier of ['home', 'hotel_gym', 'full_gym']) for (const goal of GOALS) for (const f of E.ONEOFF_FOCUSES) {
    const o = { tier, goal, supersets: true, cardio: goal === 'fat_burn' };
    const full = E.getSingleDay(f, o), comps = (d) => lifts(d).filter(e => e.compound);
    for (const maxMinutes of [20, 30, 45, 60]) {
      const d = E.getSingleDay(f, { ...o, maxMinutes }); days++;
      const min = E.estimateSessionMinutes(d, goal);
      if (min > maxMinutes) over.push(`${tier}|${goal}|${f}|${maxMinutes}:${min}`);
      if (comps(d).some(e => e.sets < 3) || (comps(d).length < comps(full).length && all(d).length > comps(d).length
        // allowed only when even the smallest version with one more compound could not fit
        && E.estimateSessionMinutes({ blocks: [{ label: 'x', exs: comps(full).slice(0, comps(d).length + 1).map(e => ({ ...e, sets: 3 })) }] }, goal) <= maxMinutes)) order.push(`${tier}|${goal}|${f}|${maxMinutes}`);
    }
  }
  check('E2', !over.length, `${days} timed days: ${over.length} over the limit ${over.slice(0, 3).join('; ')}`);
  check('E3', !order.length, `compounds kept first: ${order.length} violation(s) ${order.slice(0, 3).join('; ')}`);
}
{
  let diff = 0;
  for (const tier of ['home', 'hotel_gym', 'full_gym']) for (const f of E.ONEOFF_FOCUSES)
    if (JSON.stringify(E.getSingleDay(f, { tier })) !== JSON.stringify(E.getSingleDay(f, { tier, gear: null, placeLabel: null, maxMinutes: null }))) diff++;
  check('E4', diff === 0, `no place, no limit: ${diff} day(s) differ from a plain call`);
}

// ── APP ──
const STUB = `function m(){return new Proxy(function(){},{get:(t,p)=>p==='then'?undefined:m(),apply:()=>Promise.resolve({data:{session:null,subscription:{unsubscribe(){}}},error:null})})}
  window.supabase={createClient:()=>m()};`;
const server = http.createServer(async (req, res) => {
  try {
    const body = await readFile(path.join(ROOT, req.url === '/' ? 'tandem.html' : decodeURIComponent(req.url.split('?')[0])));
    const type = { '.js': 'application/javascript', '.html': 'text/html', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp' }[path.extname(req.url === '/' ? '.html' : req.url.split('?')[0])] || (req.url === '/' ? 'text/html' : 'application/octet-stream');
    res.writeHead(200, { 'Content-Type': type }); res.end(body);
  } catch { res.writeHead(404); res.end(); }
});
await new Promise(r => server.listen(0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}/`;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2 });
  page.setDefaultTimeout(8000);
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.route('**/supabase.min.js', r => r.fulfill({ contentType: 'application/javascript', body: STUB }));
  await page.route(/supabase\.co\//, r => r.abort());
  if (!SHOTS) await page.route('https://fonts.googleapis.com/**', r => r.fulfill({ contentType: 'text/css', body: '' }));
  const snap = async (n, full) => { if (SHOTS) { await page.waitForTimeout(400); await page.screenshot({ path: path.join(SHOTS, `${n}.png`), fullPage: !!full, animations: 'disabled' }); } };
  await page.goto(base, { waitUntil: 'domcontentloaded' });
  await page.waitForTimeout(600);
  await page.evaluate(() => {
    skipAuth();
    Object.assign(cfg, { goal: 'transform', days: 4, weeks: 12, sex: 'M', experience: 'intermediate', equipment: 'full_gym', startDate: localDateStr() });
    LS.set('tandem_cfg', cfg);
    showView('tracker'); renderTracker();
  });
  await page.waitForTimeout(400);

  // Weekly tracker: blocks and the bar
  const openCount = () => page.locator('.workout-view.active .wk-block.open').count();
  const before = await openCount();
  await snap('tracker');
  await page.locator('.workout-view.active .wk-block.open .wk-next').click();
  const second = await page.evaluate(() => document.querySelector('.workout-view.active .wk-block.open').dataset.i);
  const ssIndex = await page.evaluate(() => document.querySelector('.workout-view.active .wk-block.superset')?.dataset.i);
  await page.locator('.workout-view.active .wk-block.superset > .wk-head').first().click();
  await page.locator('.workout-view.active .wk-block.superset.open .ex-card').first().locator('.ex-name').click();
  const pairOpen = await page.locator('.workout-view.active .wk-block.superset.open .ex-card.open').count();
  await snap('superset', true);
  check('A5', before === 1 && second === '1' && await openCount() === 1 && ssIndex !== undefined && pairOpen === 2,
    `one block open (${before}), Next opened block ${Number(second) + 1}, superset opened ${pairOpen} lifts together`);

  const off = [];
  for (const width of [390, 430]) {
    await page.setViewportSize({ width, height: 844 });
    off.push(await page.evaluate(() => { const r = document.querySelector('.bnav-btn.primary').getBoundingClientRect(); return Math.abs(r.left + r.width / 2 - innerWidth / 2); }));
  }
  await page.setViewportSize({ width: 390, height: 844 });
  check('A6', off.every(x => x <= 1), `Finish is ${off.map(x => x.toFixed(1)).join(' and ')} px off centre at 390 and 430`);

  let tools = 0;
  for (const [label, id] of [['Plate Calculator', 'plates'], ['1RM Calculator', 'calc']]) {
    await page.click('#bottomNav >> text=Tools'); if (label[0] === 'P') await snap('tools');
    await page.click(`#modal-tools >> text=${label}`);
    if (await page.isVisible(`#modal-${id}.open`)) tools++;
    await page.evaluate(i => closeModal(i), id);
  }
  check('A7', tools === 2, `Tools opened ${tools} of 2 calculators`);

  // Build Me a Workout
  await page.evaluate(() => openOneOff());
  await page.click('text=Create New Workout');
  const asked = await page.locator('#oneoffStepSetup .oo-q').allTextContents();
  check('A1', asked.some(t => /where are you/i.test(t)) && asked.some(t => /how much time/i.test(t)) && !(await page.isVisible('#oneoffStep1')),
    `asked before the goal: ${asked.join(' / ')}`);
  await page.click('.oo-chip >> text="Home"');
  await page.click('.oo-chip >> text="Squat rack + barbell"');
  await page.fill('#oneoffMaxDb', '50');
  await page.click('.oo-chip >> text="30 min"');
  const keptCap = await page.inputValue('#oneoffMaxDb');
  await snap('place-time');
  await page.click('#oneoffStepSetup .profile-save-btn');
  await page.click('[data-oneoff-goal="transform"]');
  await page.click('[data-oneoff="push"]');
  await page.waitForTimeout(300);
  await snap('garage-day');
  const day = await page.evaluate(() => ({
    names: [...document.querySelectorAll('#oneoffDay .ex-card')].map(c => c.dataset.curName),
    min: parseInt(document.querySelector('#oneoffDay .dh-chip.hi')?.textContent, 10),
    dbs: oneOffState.day.blocks.flatMap(b => b.exs).filter(e => e.equipment === 'dumbbell').map(e => e.w),
  }));
  const wrong = day.names.filter(n => !['bodyweight', 'dumbbell', 'barbell'].includes(byName[n]?.equipment));
  check('A2', keptCap === '50' && day.names.length >= 2 && !wrong.length && day.min <= 30 && day.dbs.every(w => w <= 50),
    `${day.names.join(', ')}; ${day.min} min; dumbbells ${day.dbs.join(', ') || 'none'}; not available there: ${wrong.join(', ') || 'none'}`);

  const offers = await page.evaluate(() => [...document.querySelectorAll('#oneoffDay .ex-card')].flatMap(c => {
    const id = c.id.slice(3); openSwapPicker(id);
    return [...document.querySelectorAll(`#swap-${id} .swap-opt`)].map(o => o.getAttribute('onclick').match(/applySwap\('[^']+','(.*)'\)/)[1].replace(/\\'/g, "'"));
  }));
  const badOffers = offers.filter(n => !['bodyweight', 'dumbbell', 'barbell'].includes(byName[n]?.equipment));
  check('A3', offers.length > 0 && !badOffers.length, `${offers.length} swap offer(s), ${badOffers.length} not available there`);

  const timers = await page.evaluate(() => {
    const ids = [...document.querySelectorAll('#oneoffDay .wk-block.superset .ex-card')].map(c => c.id.slice(3));
    const on = () => ids.filter(i => document.getElementById('rt-' + i).classList.contains('on')).length;
    if (ids.length < 2) return null;
    logSet(ids[0], 0); const first = on(); logSet(ids[1], 0); return [first, on()];
  });
  check('A4', !!timers && timers[0] === 0 && timers[1] === 1, `timers running after first and second lift: ${timers ? timers.join(', ') : 'no superset on the day'}`);
  check('JS', !errs.length, `page errors: ${errs.join(' | ') || 'none'}`);
} catch (e) {
  check('RUN', false, e.message.split('\n').slice(0, 3).join(' '));
} finally {
  await browser.close(); server.close();
}
console.log(failures ? `\noneoff-place-time-smoke: ${failures} FAILED` : '\noneoff-place-time-smoke: PASS');
process.exit(failures ? 1 : 0);
