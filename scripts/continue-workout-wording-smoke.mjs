#!/usr/bin/env node
// ═══════════════════════════════════════════════════════
// continue-workout-wording-smoke.mjs — BUG-326 (in-app report 8cc2203a, 2026-12-28).
//
// THE DEFECT. With a workout already under way, Home, the Today's Workout sheet and the Start
// button still said "Start workout", and Build me a workout said nothing about the open one.
//
// Runs the real app against the in-memory cloud and reads the words on each way in.
//   W1  nothing open: every entry says Start / Choose
//   W2  a timer started with no set ticked already counts as open
//   W3  program sets ticked, after a reload: Home, the sheet and the tab button say Continue,
//       and Home names the day the sets were logged on
//   W4  Finish puts every word back
//   W5  an unfinished one-off: Build me a workout (sheet and Goal) and Home say Continue,
//       while the program card still says Start
//   W6-W10  the workout screen button, a save from the sheet, a stale timer, a skip, a shrunk plan
//   W6-W10  the workout screen button, a save from the sheet, a stale timer, a skip, a shrunk plan
// Run: node scripts/continue-workout-wording-smoke.mjs
// ═══════════════════════════════════════════════════════
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { startAppCloud } from './lib/app-cloud.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const UID = 'e5074b4c-3808-4338-aeb7-b9db59d61f49';
let failures = 0;
const check = (id, ok, msg, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${msg}${ok || detail === undefined ? '' : `\n      ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failures++; };

const cloud = await startAppCloud(ROOT);
const browser = await chromium.launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  page.setDefaultTimeout(8000);
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  page.on('dialog', d => d.accept());
  const boot = async (view) => {
    await page.goto(cloud.url);
    await page.waitForFunction(() => typeof setLSScope === 'function' && typeof sb !== 'undefined');
    await page.waitForTimeout(300);
    await page.evaluate(([uid, view]) => {
      setLSScope(uid); currentUser = { id: uid };
      cfg = LS.get('tandem_cfg') || { goal: 'transform', days: 4, weeks: 12, sex: 'M', experience: 'intermediate', equipment: 'full_gym', programSource: 'generated', startDate: localDateStr(new Date(Date.now() - 3 * 864e5)) };
      LS.set('tandem_cfg', cfg); currentWeek = LS.get('tandem_week') || 1; LS.set('tandem_week', currentWeek);
      renderTracker(); showView(view);
    }, [UID, view]);
    await page.waitForTimeout(200);
  };
  const settle = () => page.evaluate(async () => { await awaitPendingSetInserts(); await new Promise(r => setTimeout(r, 200)); });
  // textContent of what a tap would read, after the sheet and the Goal modal have been opened.
  const words = () => page.evaluate(() => {
    const t = (s) => document.querySelector(s)?.textContent.replace(/\s+/g, ' ').trim() ?? null;
    const open = [...document.querySelectorAll('.modal-overlay.open')].map(m => m.id.slice(6));
    openModal('goal'); const goal = t('#goalBuildBtn');
    openModal('todaychoice');
    const out = { home: t('#dashHeroCta'), homeTitle: t('#dashHeroTitle'), tab: t('.tab-start'), tabAria: document.querySelector('.tab-start').getAttribute('aria-label'),
      plan: t('#todayChoiceContinueBtn .tc-cta'), build: t('#todayChoiceBuildBtn h2'), buildCta: t('#todayChoiceBuildBtn .tc-cta'), goal };
    closeModal('todaychoice'); open.forEach(n => openModal(n));
    return out;
  });
  const idle = (w) => w.home === 'Start workout →' && w.plan === 'Start workout →' && w.tab === 'Start' && w.tabAria === 'Start a workout'
    && w.build === 'Build me a workout' && w.buildCta === 'Choose →' && w.goal === 'Build Me a Workout';
  const programOpen = (w) => w.home === 'Continue workout →' && w.plan === 'Continue workout →' && w.tab === 'Continue' && w.tabAria === 'Continue your workout';

  await boot('dashboard');
  let w = await words();
  check('W1', idle(w), 'nothing open: Start everywhere', w);

  await page.evaluate(() => { showView('tracker'); return startWorkoutTimer(); });
  await page.evaluate(() => showView('dashboard')); await page.waitForTimeout(200);
  w = await words();
  check('W2', programOpen(w), 'a started timer with no set already reads Continue', w);

  // log on a day that is NOT the next one in the queue, so Home has to read the open workout
  const logged = await page.evaluate(() => {
    showView('tracker');
    const tab = document.querySelectorAll('.day-tab')[1], day = getActiveProgram()[1];
    switchDay(day.key, tab);
    const id = document.querySelector('.workout-view.active .ex-card').id.slice(3);
    document.getElementById(`${id}-w0`).value = '100'; logSet(id, 0);
    return { label: getWeekSchedule().labelFor(day.key), queued: getProgramDayLabel().dayKey, key: day.key };
  });
  await settle();
  await boot('dashboard');
  w = await words();
  check('W3', programOpen(w) && logged.queued !== logged.key && w.homeTitle === logged.label, `after a reload Home, the sheet and the tab say Continue, on ${logged.label}`, { w, logged });

  await page.evaluate(async () => { showView('tracker'); await finishSession(); });
  await page.waitForFunction(() => !LSraw.get('tandem_session_start_time'), null, { timeout: 8000 }).catch(() => {});
  await page.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); showView('dashboard'); });
  await page.waitForTimeout(400);
  w = await words();
  check('W4', idle(w), 'after Finish it says Start again', w);

  await page.evaluate(() => openOneOff());
  await page.click('text=Create New Workout'); await page.click('#oneoffStepSetup .profile-save-btn');
  await page.click('[data-oneoff-goal="transform"]'); await page.click('[data-oneoff="arms"]');
  const label = await page.evaluate(() => { const c = document.querySelector('#oneoffDay .ex-card').id.slice(3); document.getElementById(`${c}-w0`).value = '30'; logSet(c, 0); return oneOffState.day.label; });
  await page.evaluate(() => closeModal('oneoff')); await page.waitForTimeout(200);
  w = await words();
  check('W5', w.build === 'Continue your workout' && w.buildCta === 'Continue workout →' && w.goal === 'Continue Your Workout' && w.home === 'Continue workout →'
    && w.homeTitle === label && w.tab === 'Continue' && w.plan === 'Start workout →', 'an unfinished one-off reads Continue, the program card still Start', { w, label });
  // cases an independent check broke the first version with (2026-12-29)
  const home = () => page.evaluate(() => ({ cta: document.getElementById('dashHeroCta').textContent, title: document.getElementById('dashHeroTitle').textContent, tab: document.querySelector('.tab-start').textContent.trim() }));
  const tick = (i) => page.evaluate((i) => { showView('tracker'); const day = getActiveProgram()[i]; switchDay(day.key, document.querySelectorAll('.day-tab')[i]); const id = document.querySelector('.workout-view.active .ex-card').id.slice(3); document.getElementById(`${id}-w0`).value = '100'; logSet(id, 0); return day.key; }, i);
  const clear = () => page.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); forgetWorkout('oneoff'); forgetWorkout('program'); LSraw.del('tandem_session_start_time'); });
  await clear();

  await tick(0); await settle();
  const row = await page.evaluate(() => document.getElementById('sessionTimerRow').textContent.trim());
  check('W6', !/Start Workout/.test(row), 'a ticked set stops the workout screen offering Start', row);

  await page.evaluate(() => showView('dashboard')); await page.waitForTimeout(300);
  const before = await home();
  await page.evaluate(() => saveOldWorkout('program')); await settle();
  let h = await home();
  check('W7', before.cta === 'Continue workout →' && h.cta !== 'Continue workout →' && h.tab === 'Start', 'saved from the sheet while on Home: Home stops saying Continue', { before, h });

  await clear();
  await page.evaluate(() => { LSraw.set('tandem_session_start_time', String(Date.now() - 30 * 3600000)); showView('dashboard'); });
  await page.waitForTimeout(300);
  await page.evaluate(() => renderDashHero());
  h = await home();
  check('W8', h.cta !== 'Continue workout →' && h.tab === 'Start', 'a day-old timer with no set ticked is not an open workout', h);

  await clear();
  await page.evaluate(() => { currentUser = null; showView('tracker'); return startWorkoutTimer(); });
  await page.evaluate(() => { skipAhead(); showView('dashboard'); renderDashHero(); });
  h = await home();
  check('W9', h.cta !== 'Continue workout →' && h.tab === 'Start', 'signed out, Skip leaves no clock behind', h);

  await clear();
  await tick(3); await settle();
  await page.evaluate(() => { cfg.days = 3; showView('dashboard'); renderDashHero(); });
  h = await home();
  check('W10', !/^day\d/.test(h.title), 'an open day the plan no longer has is not shown as a raw key', h);

  check('W11', errs.length === 0, 'no page errors', errs);
} finally {
  await browser.close();
  cloud.close?.();
}
console.log(failures ? `\n${failures} FAILED` : '\nALL PASS');
process.exit(failures ? 1 : 0);
