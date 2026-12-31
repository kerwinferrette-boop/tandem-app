#!/usr/bin/env node
// ═══════════════════════════════════════════════════════
// unfinished-workout-smoke.mjs — BUG-229 + BUG-303 (Kerwin, 2026-12-24).
//
// THE DEFECT. Forget to tap Finish and the ticks were gone on return, Start reopened the same
// cloud session, and doing the workout again logged every lift twice.
//
// Runs the real app and the real supabase-js client against an in-memory cloud, across real page
// reloads. Each run signs the same user in the way the other smokes do.
//   U1  ticks, numbers and RPE come back after a reload, and nothing is written twice
//   U2  re-tapping a restored tick un-logs it, in the cloud too
//   U3  under two hours nothing asks; after two hours it asks, naming the sets
//   U4  Pick up returns to that day with the ticks on
//   U5  Save and start fresh finishes the SAME cloud session on the day it was lifted, timed to the
//       last set, and leaves a clean slate; the next Start opens a new session
//   U6  Start on top of an old open workout asks instead of starting
//   U7  a one-off survives a reload and is saved apart from the program's workout
//   U8  another account sees none of it
//   U10 a rating picked after the tick reaches the set that was logged (BUG-307)
//   U11 a workout the server already auto-finished reopens as the same session, never a second one
//   U12 a one-off resumed after a reload keeps the place and dumbbell limit it was built for (BUG-318)
//   U9  a lift swapped into the slot does not inherit the old lift's ticks
// DOES NOT COVER: iOS killing the app mid-write, two devices, or a workout with no logged set.
// Run: node scripts/unfinished-workout-smoke.mjs
// ═══════════════════════════════════════════════════════
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { startAppCloud } from './lib/app-cloud.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const UID = 'e5074b4c-3808-4338-aeb7-b9db59d61f49';
let failures = 0;
const check = (id, ok, msg, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${msg}${ok || detail === undefined ? '' : `\n      ${JSON.stringify(detail).slice(0, 700)}`}`); if (!ok) failures++; };

const cloud = await startAppCloud(ROOT), { table } = cloud;
const browser = await chromium.launch();
try {
  const page = await (await browser.newContext({ viewport: { width: 390, height: 844 } })).newPage();
  page.setDefaultTimeout(8000);
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  page.on('dialog', d => d.accept());
  const boot = async (uid = UID, view = 'tracker') => {
    await page.goto(cloud.url);
    await page.waitForFunction(() => typeof setLSScope === 'function' && typeof sb !== 'undefined');
    await page.waitForTimeout(300);
    await page.evaluate(([uid, view]) => {
      setLSScope(uid); currentUser = { id: uid };
      cfg = LS.get('tandem_cfg') || { goal: 'transform', days: 4, weeks: 12, sex: 'M', experience: 'intermediate', equipment: 'full_gym', programSource: 'generated', startDate: localDateStr(new Date(Date.now() - 3 * 864e5)) };
      LS.set('tandem_cfg', cfg); currentWeek = LS.get('tandem_week') || 1; LS.set('tandem_week', currentWeek);
      showView(view);
      if (view !== 'tracker') renderTracker();
    }, [uid, view]);
  };
  const settle = () => page.evaluate(async () => { await awaitPendingSetInserts(); await new Promise(r => setTimeout(r, 150)); });
  const look = () => page.evaluate(() => {
    const c = document.querySelector('.workout-view.active .ex-card'), id = c.id.slice(3);
    return { id, day: currentDay, ticks: [...c.querySelectorAll('.set-row')].map((_, i) => document.getElementById(`${id}-b${i}`).classList.contains('logged')),
      w: document.getElementById(`${id}-w0`).value, r: document.getElementById(`${id}-r0`).value, p: document.getElementById(`${id}-p0`).value,
      asked: document.getElementById('modal-resume').classList.contains('open') ? document.getElementById('resumeSub').textContent : null };
  });
  const age = (patch) => page.evaluate((p) => { const d = LS.get('tandem_workout_draft'); for (const k of Object.keys(d)) Object.assign(d[k], p); LS.set('tandem_workout_draft', d); }, patch);

  await boot();
  await page.evaluate(() => startWorkoutTimer());
  const id = (await look()).id;
  await page.evaluate((id) => {
    document.getElementById(`${id}-w0`).value = '147.5'; document.getElementById(`${id}-r0`).value = '9'; document.getElementById(`${id}-p0`).value = '8';
    logSet(id, 0); logSet(id, 1);
  }, id);
  await settle();
  const cloudBefore = table('sets').length;
  await boot(); await settle();
  let v = await look();
  check('U1', cloudBefore === 2 && table('sets').length === 2 && v.ticks[0] && v.ticks[1] && !v.ticks[2] && v.w === '147.5' && v.r === '9' && v.p === '8', 'after a reload the ticks and numbers are back, 2 sets in the cloud', { v, cloud: table('sets').length });

  await page.evaluate((id) => { document.getElementById(`${id}-p1`).value = '9'; onRpeInput(id, 1); }, id); await settle();
  const late = table('sets').find(x => x.set_number === 2);
  check('U10', late?.rpe === 9 && await page.evaluate((id) => sessionSetsMap[id][1].rpe === 9, id), 'a rating picked after the tick is saved to that set (BUG-307)', late);

  await page.evaluate((id) => logSet(id, 1), id); await settle();
  v = await look();
  check('U2', !v.ticks[1] && table('sets').length === 1 && table('sets')[0].set_number === 1, 're-tapping a restored tick removes that set', { v, sets: table('sets') });

  await page.evaluate((id) => { const c = document.getElementById('ec-' + id); openSwapPicker(id); c.querySelector('.swap-opt').click(); renderTracker(); }, id);
  const swapped = await look();
  await page.evaluate((id) => { applySwap(id, document.getElementById('ec-' + id).dataset.origName); renderTracker(); }, id);
  v = await look();
  check('U9', !swapped.ticks.some(Boolean) && v.ticks[0], 'a swapped-in lift shows no ticks, and they return with the original', { swapped, v });

  const quiet = v.asked;
  const start = await page.evaluate(() => { const t = Date.now() - 45 * 60000; LSraw.set('tandem_session_start_time', String(t)); return t; });
  const lastAt = start + 40 * 60000 - 3 * 3600000;
  const yesterday = await page.evaluate(() => { const d = new Date(); d.setDate(d.getDate() - 1); return localDateStr(d); });
  await page.evaluate((s) => LSraw.set('tandem_session_start_time', String(s)), start - 3 * 3600000);
  await age({ at: lastAt, date: yesterday });
  table('workout_sessions').forEach(s => { s.session_date = yesterday; });
  await boot(UID, 'dashboard');
  v = await look();
  check('U3', quiet === null && /1 set logged/.test(v.asked || ''), `silent under two hours; after two it says "${v.asked}"`);
  await page.click('#resumePick');
  v = await look();
  check('U4', v.ticks[0] && v.asked === null && await page.isVisible('#view-tracker.active'), 'Pick up opens that day with the tick on', v);

  // the server finished it meanwhile (migrations/0027), and a refresh brought the row down
  table('workout_sessions')[0].completed = true;
  await page.evaluate((r) => { const h = LS.get('tandem_history') || []; h.unshift({ ...r }); LS.set('tandem_history', h); }, table('workout_sessions')[0]);
  await page.evaluate((id) => logSet(id, 2), id); await settle();
  check('U11', table('workout_sessions').length === 1 && table('workout_sessions')[0].completed === false && table('sets').length === 2 && new Set(table('sets').map(s => s.session_id)).size === 1,
    'picking up a workout the server already finished reopens the same session', { ws: table('workout_sessions'), sets: table('sets').length });
  await page.evaluate((id) => logSet(id, 2), id); await settle();
  await age({ at: lastAt });
  await page.evaluate((s) => LSraw.set('tandem_session_start_time', String(s)), start - 3 * 3600000);

  await page.evaluate(() => startWorkoutTimer());
  check('U6', (await look()).asked !== null && table('workout_sessions').length === 1, 'Start on top of it asks, and opens nothing new');
  await page.click('#resumeFresh');
  await page.waitForFunction(() => /session saved/i.test(document.getElementById('prToast')?.textContent || ''), null, { timeout: 8000 }).catch(() => {});
  const saved = table('workout_sessions'), hist = await page.evaluate(() => LS.get('tandem_history')[0]), rows = await page.evaluate(() => LS.get('tandem_history').length);
  await page.evaluate(() => { document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')); showView('tracker'); });
  v = await look();
  check('U5', rows === 1 && saved.length === 1 && saved[0].completed === true && saved[0].duration_minutes === 40 && hist.session_date === yesterday && table('sets').length === 1 && !v.ticks.some(Boolean),
    'Save and start fresh completes the same session, on its own day, 40 minutes long, and clears the ticks', { saved, hist, v });
  await page.evaluate(() => startWorkoutTimer());
  check('U5b', table('workout_sessions').length === 2, 'the next Start opens a new session', table('workout_sessions'));

  // one-off beside a program workout
  await page.evaluate(() => { const c = document.querySelector('.workout-view.active .ex-card').id.slice(3); logSet(c, 0); }); await settle();
  await page.evaluate(() => openOneOff());
  await page.click('text=Create New Workout'); await page.click('#oneoffStepSetup .profile-save-btn');
  await page.click('[data-oneoff-goal="transform"]'); await page.click('[data-oneoff="arms"]');
  await page.evaluate(() => { const c = document.querySelector('#oneoffDay .ex-card').id.slice(3); document.getElementById(`${c}-w0`).value = '30'; logSet(c, 0); logSet(c, 1); });
  await boot();
  v = await look();
  await page.click('#resumePick');
  const oo = await page.evaluate(() => document.querySelectorAll('#oneoffDay .set-btn.logged,#oneoffDay .set-btn.pr-set').length);
  const setsBefore = table('sets').length;
  await page.click('#oneoffFinishBtn');
  await page.waitForFunction(() => /one-off saved/i.test(document.getElementById('prToast')?.textContent || ''), null, { timeout: 8000 }).catch(() => {});
  const one = table('workout_sessions').filter(s => s.session_type === 'oneoff');
  const left = await page.evaluate(() => Object.keys(LS.get('tandem_workout_draft')));
  check('U7', /2 sets logged/.test(v.asked || '') && oo === 2 && one.length === 1 && table('sets').length === setsBefore + 2 && left.join() === 'program',
    'a one-off comes back after a reload with 2 ticks, saves its 2 sets, and leaves the program workout open', { asked: v.asked, oo, one, left });

  // U12: a one-off built for a hotel with 25 lb dumbbells is still that after a reload, not Today's Setup (full gym, no limit).
  const kitNow = () => page.evaluate(() => {
    const kit = oneOffKit(), cards = [...document.querySelectorAll('#oneoffDay .ex-card')], offers = [];
    for (const c of cards) { openSwapPicker(c.id.slice(3)); offers.push(...[...c.querySelectorAll('.swap-opt')].map(o => o.getAttribute('onclick').match(/,'(.*)'\)/)[1])); }
    return { tier: kit.tier, cap: kit.maxDb, cards: cards.length, offers: offers.length, tooMuch: offers.filter(n => bankEntryByName(n)?.tier === 'full_gym'),
      over: cards.filter(c => bankEntryByName(c.dataset.curName)?.equipment === 'dumbbell' && [...c.querySelectorAll('.set-row input')].some(i => /-w\d+$/.test(i.id) && Number(i.value) > 25)).length };
  });
  await page.evaluate(() => {
    LS.set('tandem_working1rm', Object.fromEntries(Object.values(EXERCISE_BANK).map(e => [e.name, { rm: 200, date: '2026-12-01', dir: 'earned' }])));
    openOneOff(); setOneOffSpot('place', 'hotel'); setOneOffSpot('maxDb', '25'); oneOffState.goal = 'build_muscle'; renderOneOff('chest');
    logSet(document.querySelector('#oneoffDay .ex-card').id.slice(3), 0);
  });
  await boot(); await page.click('#resumePick');
  const kit = await kitNow();
  check('U12', kit.tier === 'hotel_gym' && kit.cap === 25 && kit.cards > 0 && kit.offers > 0 && !kit.tooMuch.length && !kit.over, 'after a reload a hotel one-off keeps its place and dumbbell limit, on the cards and in Swap (BUG-318)', kit);
  await page.evaluate(() => { forgetWorkout('oneoff'); LS.set('tandem_working1rm', {}); closeModal('oneoff'); });

  await boot('00000000-0000-4000-8000-000000000002');
  v = await look();
  check('U8', !v.ticks.some(Boolean) && v.asked === null, 'another account sees no ticks and no question', v);

  // ── What an independent check found by using it (2026-12-24). Each on its own account. ──
  let acct = 10;
  const fresh = async () => { const u = `00000000-0000-4000-8000-0000000000${acct++}`; await boot(u); return u; };
  const on = (t, u) => table(t).filter(r => r.user_id === u);
  const tick = async (i, w = 100, r = 8) => { await page.evaluate(([i, w, r]) => { const id = document.querySelector('.workout-view.active .ex-card').id.slice(3);
    document.getElementById(`${id}-w${i}`).value = w; document.getElementById(`${id}-r${i}`).value = r; logSet(id, i); }, [i, w, r]); await settle(); };
  const finish = async () => { await page.evaluate(() => finishSession()); await page.waitForTimeout(900); await page.evaluate(() => document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'))); };
  const phone = () => page.evaluate(() => LS.get('tandem_history') || []);

  let u = await fresh(); await tick(0);
  await page.evaluate(() => skipAhead()); await page.waitForTimeout(900);
  const after = await look(), sk = on('workout_sessions', u);
  check('F1', sk.length === 1 && sk[0].completed === true && on('sets', u).length === 1 && after.day === 'day2' && !after.ticks.some(Boolean) && !(await page.evaluate(() => workoutDraft('program'))),
    'Skip after a set saves that set as its own workout and carries nothing into the next day', { sk, after });

  u = await fresh(); await tick(0); await tick(1);
  await page.evaluate(() => changeWeek(1)); const wk2 = await look(); await boot(u);
  v = await look(); await finish();
  let h = await phone();
  check('F2', v.ticks[0] && v.ticks[1] && h.length === 1 && h[0].week === 1 && Object.values(h[0].exercises).flat().length === 2 && on('sets', u).length === 2, 'a look at next week and a reload keep the 2 ticks, and Finish saves 2 sets in week 1', { wk2, v, h });

  u = await fresh();
  const names = await page.evaluate(() => { const c = document.querySelector('.workout-view.active .ex-card'), id = c.id.slice(3), from = cardStorageName(id); openSwapPicker(id); c.querySelector('.swap-opt').click(); return { id, from, to: cardStorageName(id) }; });
  await tick(0, 150, 10); await finish();
  const prs = await page.evaluate(() => ({ prs: LS.get('tandem_prs'), w: LS.get('tandem_working1rm') }));
  check('F3', prs.prs[names.to] === 200 && prs.prs[names.from] === undefined && prs.w[names.from] === undefined, 'a swapped lift sets its own max and never the original\'s', { names, prs });

  u = await fresh();
  await page.evaluate(() => switchDay('day3', document.querySelectorAll('.day-tab')[2])); await tick(0); await boot(u);
  v = await look(); await finish(); h = await phone();
  check('F4', v.day === 'day3' && v.ticks[0] && h[0].day === 'day3' && on('workout_sessions', u)[0].day_type === 'day3', 'a workout on another day reopens on that day, and phone and cloud agree on it', { v, h: h[0]?.day });

  u = await fresh(); await tick(0, 100, 8);
  const sw = await page.evaluate(() => { const c = document.querySelector('.workout-view.active .ex-card'), id = c.id.slice(3), from = cardStorageName(id); openSwapPicker(id); c.querySelector('.swap-opt').click();
    return { id, from, to: cardStorageName(id), ticked: !!c.querySelector('.set-btn.logged,.set-btn.pr-set') }; });
  await tick(0, 60, 8);
  await page.evaluate((s) => { applySwap(s.id, s.from); logSet(s.id, 0); }, sw); await settle();
  const left2 = on('sets', u).map(x => x.exercise_name); await finish();
  check('F5', !sw.ticked && left2.join() === sw.to && on('sets', u).length === 1, 'after a swap and back, un-ticking removes the set of the lift on screen, not the other one', { sw, left2 });

  u = await fresh(); await tick(0, 100, 8); await tick(1, 100, 8);
  cloud.fail = { method: 'DELETE', table: 'sets', left: 2 };
  await tick(0); await tick(1); // both un-ticks are refused
  await tick(0, 110, 5); cloud.fail = null; await finish();
  const c6 = on('sets', u);
  check('F6', c6.length === 1 && c6[0].weight_lbs === 110 && c6[0].reps === 5, 'sets un-ticked while the cloud refused are corrected or removed by Finish', c6);

  for (const unique of [false, true]) {
    cloud.setsUnique = unique;
    u = await fresh(); await tick(0, 100, 8);
    cloud.fail = { method: 'DELETE', table: 'sets', left: 1 }; await tick(0); cloud.fail = null;
    await tick(0, 110, 5);
    const now = on('sets', u); await finish();
    const retick = () => page.evaluate(() => { const id = document.querySelector('.workout-view.active .ex-card').id.slice(3), w = document.getElementById(`${id}-w0`); logSet(id, 0); w.value = 85; logSet(id, 0); });
    const crossed = await fresh(); await tick(0, 95, 7);
    cloud.slow = 500; cloud.fail = { method: 'DELETE', table: 'sets', left: 1 }; await retick(); await page.waitForTimeout(900); cloud.slow = 0; cloud.fail = null; await finish();
    const lostReply = await fresh(); cloud.lose = { method: 'POST', table: 'sets', left: 1 };
    await page.evaluate(() => { const id = document.querySelector('.workout-view.active .ex-card').id.slice(3); document.getElementById(`${id}-w0`).value = 95; logSet(id, 0); }); await retick(); await settle(); await finish();
    const x1 = on('sets', crossed), x2 = on('sets', lostReply);
    check('F6d', x1.length === 1 && x1[0].weight_lbs === 85 && x2.length === 1 && x2[0].weight_lbs === 85, `an un-tick that hangs, or a save whose reply is lost, never leaves two rows (index ${unique})`, { x1, x2 });
    const quick = await fresh();
    await page.evaluate(() => { const id = document.querySelector('.workout-view.active .ex-card').id.slice(3), w = document.getElementById(`${id}-w0`);
      w.value = 950; logSet(id, 0); logSet(id, 0); w.value = 95; logSet(id, 0); }); // tick, un-tick, tick before the first save is back
    await settle(); await settle();
    const q = on('sets', quick);
    check('F6c', q.length === 1 && q[0].weight_lbs === 95, `a set corrected faster than it saves is one row (index ${unique})`, q);
    check('F6b', now.length === 1 && now[0].weight_lbs === 110 && on('sets', u).length === 1, `un-ticked offline, ticked again online: one row, corrected at once (index ${unique})`, now);
  }
  cloud.setsUnique = false;

  u = await fresh();
  const oneOffUp = async () => { await page.evaluate(() => openOneOff()); await page.click('text=Create New Workout'); await page.click('#oneoffStepSetup .profile-save-btn'); await page.click('[data-oneoff-goal="transform"]'); await page.click('[data-oneoff="arms"]'); };
  await oneOffUp(); await page.evaluate(() => logSet(document.querySelector('#oneoffDay .ex-card').id.slice(3), 0));
  cloud.fail = { method: 'POST', table: 'sets', left: 1 };
  await page.evaluate(() => finishOneOff()); await page.evaluate(() => finishOneOff());
  check('F7', on('workout_sessions', u).length === 1 && on('sets', u).length === 1, 'a one-off whose save failed halfway finishes the same workout on the second try', on('workout_sessions', u));

  u = await fresh(); await tick(0);
  await age({ at: Date.now() - 3 * 3600000 });
  await tick(1); const held = await look();
  await page.click('#resumePick'); await tick(1); v = await look();
  const mins = await page.evaluate(() => (Date.now() - Number(LSraw.get('tandem_session_start_time'))) / 60000);
  check('F8', held.asked && !held.ticks[1] && v.ticks[1] && !v.asked, 'after two quiet hours a new set waits for the answer, once', { held, v, mins });

  // ── Second independent check ──
  let g;
  for (const unique of [false, true]) { // with and without migration 0017's index
    cloud.setsUnique = unique;
    u = await fresh(); await tick(0, 950, 7);
    cloud.fail = { method: 'DELETE', table: 'sets', left: 9 }; await tick(0);
    cloud.fail = { method: 'POST', table: 'sets', left: 9 }; await tick(0, 95, 7);
    cloud.fail = null; await finish();
    g = on('sets', u);
    check('G1', g.length === 1 && g[0].weight_lbs === 95 && on('workout_sessions', u)[0].total_volume_lbs === 665, `a typo corrected with no signal is corrected in the cloud by Finish (index ${unique})`, { g, ws: on('workout_sessions', u) });
  }
  cloud.setsUnique = false;

  for (const [when, date] of [['yesterday', yesterday], ['before this program', '2026-01-01']]) {
    u = await fresh(); await page.evaluate(() => startOrResumeSession());
    on('workout_sessions', u)[0].session_date = date;
    await page.evaluate(() => { LSraw.set('tandem_session_start_time', String(Date.now() - 20 * 3600000)); switchDay('day3', document.querySelectorAll('.day-tab')[2]); });
    await tick(0); await finish(); h = await phone(); g = on('workout_sessions', u);
    check('G2', g.length === 1 && g[0].session_date === h[0].session_date && g[0].day_type === 'day3' && h[0].day === 'day3' && g[0].duration_minutes < 5, `Start tapped ${when}, trained today: one workout, on the day it was lifted`, { g, h: h[0]?.session_date });
  }

  u = await fresh(); await page.evaluate(() => startOrResumeSession());
  on('workout_sessions', u)[0].session_date = yesterday;
  const todayRow = { ...on('workout_sessions', u)[0], id: 'other-device', session_date: await page.evaluate(() => localDateStr()) }; table('workout_sessions').push(todayRow);
  await page.evaluate(() => LSraw.set('tandem_session_start_time', String(Date.now() - 20 * 3600000)));
  await tick(0); await tick(1); await finish();
  check('G10', todayRow.completed === true && todayRow.duration_minutes < 5 && on('sets', u).length === 2 && on('sets', u).every(x => x.session_id === 'other-device'), 'a day that already has a row from another device: the sets join it', on('workout_sessions', u));

  u = await fresh(); await tick(0, 100, 8);
  cloud.fail = { method: 'DELETE', table: 'sets', left: 1 }; await tick(0); cloud.fail = null;
  await boot(u); await tick(1, 60, 9); await finish(); g = on('sets', u);
  check('G3', g.length === 1 && g[0].weight_lbs === 60, 'the only set, un-ticked offline, does not come back after a reload', g);

  u = await fresh(); await tick(0, 100, 8); await tick(1, 100, 8);
  cloud.fail = { method: 'DELETE', table: 'sets', left: 9 }; await tick(1); await finish(); cloud.fail = null;
  check('G4', on('workout_sessions', u)[0].completed === true, 'Finish completes the workout even when a stale set cannot be removed');

  u = await fresh(); await tick(0, 95, 7); await tick(1, 60, 8);
  await page.evaluate(() => { CLOUD_TIMEOUT_MS = 700; }); cloud.slow = 2500;
  await page.evaluate(() => { logSet(document.querySelector('.workout-view.active .ex-card').id.slice(3), 0); finishSession(); });
  await page.waitForTimeout(3200); cloud.slow = 0;
  check('G11', on('workout_sessions', u)[0].completed === true, 'a request that never answers does not hold Finish open', on('workout_sessions', u));
  await page.evaluate(() => document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open')));

  u = await fresh(); await page.evaluate(() => skipAhead()); await page.waitForTimeout(600);
  check('G5', on('workout_sessions', u)[0]?.day_type === 'day1' && on('workout_sessions', u)[0].session_type === 'skipped', 'Skip records the day that was skipped, not the next one', on('workout_sessions', u));

  u = await fresh(); await tick(0); await tick(1);
  await age({ at: Date.now() - 3 * 3600000 }); await tick(1); await tick(1); v = await look();
  check('G6', !!v.asked, 'un-ticking after a long break does not restart the clock', v);

  u = await fresh();
  const undone = await page.evaluate(() => { const v = document.querySelector('.workout-view.active'), cards = [...v.querySelectorAll('.ex-card')], a = cards[0], orig = a.dataset.curName; openSwapPicker(a.id.slice(3)); a.querySelector('.swap-opt').click();
    return cards.slice(1).some(c => { openSwapPicker(c.id.slice(3)); return [...c.querySelectorAll('.swap-opt')].some(o => o.getAttribute('onclick').includes(`'${escNoteKey(orig)}'`)); }); });
  check('G9', !undone, 'a lift swapped away is not offered to another card, since Undo would bring it back twice');
  const dup = await page.evaluate(() => { const bad = []; document.querySelectorAll('.workout-view').forEach(view => { const cards = [...view.querySelectorAll('.ex-card')], names = cards.map(c => c.dataset.curName);
    cards.forEach(c => { openSwapPicker(c.id.slice(3)); c.querySelectorAll('.swap-opt').forEach(o => { const to = /applySwap\('[^']*','(.*)'\)/.exec(o.getAttribute('onclick'))?.[1]; if (names.includes(to)) bad.push(c.dataset.curName + ' to ' + to); }); }); }); return bad; });
  check('G7', dup.length === 0, 'Swap never offers a lift that is already on the day', dup);

  u = await fresh(); await oneOffUp(); await page.evaluate(() => logSet(document.querySelector('#oneoffDay .ex-card').id.slice(3), 0));
  cloud.lose = { method: 'POST', table: 'workout_sessions', left: 1 };
  await page.evaluate(() => finishOneOff()); await page.evaluate(() => finishOneOff());
  check('G8', on('workout_sessions', u).length === 1 && on('sets', u).length === 1, 'a one-off whose first reply is lost is still one workout', on('workout_sessions', u));

  check('JS', !errs.length, `page errors: ${errs.join(' | ') || 'none'}`);
} catch (e) {
  check('RUN', false, e.message.split('\n').slice(0, 3).join(' '));
} finally {
  await browser.close(); cloud.close();
}
console.log(failures ? `\nunfinished-workout-smoke: ${failures} FAILED` : '\nunfinished-workout-smoke: PASS');
process.exit(failures ? 1 : 0);
