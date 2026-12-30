#!/usr/bin/env node
// save-open-workout-smoke.mjs — BUG-319: the Save button on an exercise adds the sets that missed the
// cloud to the workout that is already open. It never makes a second one and never shows "Sync error"
// for it. Kerwin approved this sync change for this one path (decision bug-319-save, 2026-12-25) and a
// third try with these races covered (bug-319-third, 2026-12-28).
// R-cases drive the real card's ticks while the Save's own request is held back: a set ticked, ticked then
// un-ticked, or re-ticked with another weight during the Save; a re-tick after it; Finish; a tick made signed out; an account switch; a dead request.
// DOES NOT COVER: Skip or an exercise swap during a Save, two devices, or a program change mid-Save.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { startAppCloud } from './lib/app-cloud.mjs';

const cloud = await startAppCloud(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const browser = await chromium.launch();
let failures = 0;
const check = (ok, msg, d) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}${ok ? '' : ' ' + JSON.stringify(d)}`); if (!ok) failures++; };
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(cloud.url);
  await page.waitForFunction(() => typeof saveExerciseToCloud === 'function' && typeof sb !== 'undefined'); await page.waitForTimeout(300);
  await page.evaluate(() => {
    setLSScope('u1'); currentUser = { id: 'u1' };
    cfg = { goal: 'transform', days: 4, weeks: 8, sex: 'M', experience: 'intermediate', equipment: 'full_gym', programSource: 'generated', startDate: localDateStr() };
    window.__toasts = []; showToast = (m) => window.__toasts.push(m);
  });
  const today = await page.evaluate(() => localDateStr());
  // `pointer`: does this phone still remember the open workout's id?
  const scenario = async ({ pointer, sets, held = [], notes = '', row = {} }) => {
    cloud.db.workout_sessions = [{ id: 'open', user_id: 'u1', session_date: today, day_type: 'day1', week_number: 1, completed: false, session_type: 'strength', notes: 'kept', ...row }];
    cloud.db.sets = held.map((h, i) => ({ id: 'h' + i, session_id: 'open', user_id: 'u1', ...h }));
    const toasts = await page.evaluate(async ({ pointer, sets, notes }) => {
      LSraw.del('tandem_active_session_id'); if (pointer) LSraw.set('tandem_active_session_id', 'open');
      currentCloudSessionId = null; currentDay = 'day1'; currentWeek = 1; window.__toasts = [];
      const box = document.getElementById('sessionNotesInput'); if (box) box.value = notes;
      for (const k of Object.keys(sessionSetsMap)) delete sessionSetsMap[k];
      sessionSetsMap['bm-x'] = sets;
      await saveExerciseToCloud('bm-x');
      return window.__toasts;
    }, { pointer, sets, notes });
    return { toasts, rows: cloud.db.workout_sessions, sets: cloud.db.sets };
  };
  const two = [{ w: '100', r: '5', set: 1, name: 'Bench Press' }, { w: '100', r: '5', set: 2, name: 'Bench Press' }];
  const one = [{ exercise_name: 'Bench Press', set_number: 1, weight_lbs: 100, reps: 5 }];
  for (const pointer of [false, true]) {
    const r = await scenario({ pointer, sets: two, held: one });
    check(r.rows.length === 1 && r.sets.length === 2 && r.sets.every(s => s.session_id === 'open') && !r.toasts.some(t => /Sync error/.test(t)),
      `the missing set joins the open workout (${pointer ? 'remembered' : 'forgotten'} id)`, r);
    check(r.rows[0].notes === 'kept', 'Save with an empty notes box leaves the saved notes alone', r.rows[0]);
  }
  const n = await scenario({ pointer: true, sets: two, notes: 'felt good' });
  check(n.rows[0].notes === 'felt good' && n.sets.length === 2, 'notes typed before Save reach the workout', n.rows[0]);
  const bw = await scenario({ pointer: true, sets: [{ w: '0', r: '8', set: 1, name: 'Pull-Up' }] });
  check(bw.sets.length === 1 && bw.sets[0].weight_lbs === 0, 'a bodyweight set is sent too', bw);
  const other = await scenario({ pointer: true, sets: two, held: one, row: { day_type: 'day2' } });
  check(other.rows[0].day_type === 'day2' && other.rows.length === 1, 'a workout that already holds sets keeps its own day', other.rows);
  cloud.fail = { method: 'POST', table: 'sets', left: 1 };
  const f = await scenario({ pointer: true, sets: two });
  check(f.toasts.some(t => /Sync error/.test(t)) && f.sets.length === 0, 'a refused save still says so', f);
  // Save shares the queue ticks use, so a slower tick, an un-tick, a second tap or Finish cannot cross it.
  const race = (what) => page.evaluate(async (what) => {
    LSraw.set('tandem_active_session_id', 'open'); window.__toasts = []; currentDay = 'day1';
    ensureWorkoutLoaded(); // load first: the first load clears what is in memory
    for (const k of Object.keys(sessionSetsMap)) delete sessionSetsMap[k];
    sessionSetsMap['bm-x'] = [1, 2].map(n => ({ w: '100', r: '5', set: n, name: 'Bench Press' }));
    saveWorkoutDraft(); // a real tick stores the draft; Finish reads it
    const key = setIdentityKey('Bench Press', 2);
    let release; const slow = pendingSetInserts[key] = new Promise(r => { release = r; });
    slow.then(() => { if (pendingSetInserts[key] === slow) delete pendingSetInserts[key]; });
    const saves = [saveExerciseToCloud('bm-x')];
    if (what === 'double') saves.push(saveExerciseToCloud('bm-x'));
    if (what === 'untick') { sessionSetsMap['bm-x'].pop(); deleteCloudSetRow('bm-x', 1); }
    if (what === 'finish') { finishSession(); }
    release(); await Promise.all(saves); await awaitPendingSetInserts();
    await new Promise(r => setTimeout(r, 1500));
    return { pointer: LSraw.get('tandem_active_session_id'), toasts: window.__toasts };
  }, what);
  const fresh = () => { cloud.fail = null; cloud.db.workout_sessions = [{ id: 'open', user_id: 'u1', session_date: today, day_type: 'day1', week_number: 1, completed: false, session_type: 'strength' }]; cloud.db.sets = []; };
  const nums = () => cloud.db.sets.map(x => x.set_number).sort().join();
  fresh(); let q = await race('untick'); check(nums() === '1', 'a set un-ticked while Save waits stays out of the cloud', { sets: cloud.db.sets, q });
  fresh(); q = await race('double'); check(nums() === '1,2', 'two taps on Save send each set once', { sets: cloud.db.sets, q });
  fresh(); q = await race('finish'); check(nums() === '1,2' && !q.pointer && cloud.db.workout_sessions.length === 1 && cloud.db.workout_sessions[0].completed === true,
    'Finish during a waiting Save: one finished workout, and the phone lets go of it', { sets: cloud.db.sets, rows: cloud.db.workout_sessions, q });

  // ── R: the real card, with one of Save's requests held back or never answered ──
  let gate = null, gate2 = null; // { match(req) -> bool, wait: Promise }; gate2 is asked second
  await page.route('**/rest/v1/**', async (route) => {
    const g = [gate, gate2].find(x => x && x.match(route.request())); if (g) { g.hits++; await g.wait; }
    try { await route.continue(); } catch { /* the app gave this request up */ }
  });
  const hold = (method, table, second = false, only = 1) => { let open; const g = { hits: 0, wait: new Promise(r => { open = r; }) };
    g.match = (q) => q.method() === method && new URL(q.url()).pathname.endsWith('/' + table) && g.hits < only; g.open = open; if (second) gate2 = g; else gate = g; return g; };
  const held = async (g) => { for (let i = 0; i < 100 && !g.hits; i++) await page.waitForTimeout(20); if (!g.hits) throw new Error('the held request was never made'); };
  // A card with set 1 ticked on the phone while the cloud refused it; the other rows are blank.
  const card = async ({ pointer = true, signedOut = false } = {}) => {
    gate = gate2 = null; fresh();
    await page.evaluate(() => { currentUser = { id: 'u1' }; forgetWorkout('program'); for (const k of Object.keys(cloudSetRowIds)) delete cloudSetRowIds[k]; noteUnsentDelete(null); currentDay = getActiveProgram()[0].key; showView('tracker'); renderTracker(); });
    cloud.fail = { method: 'POST', table: 'sets', left: 1 };
    const id = await page.evaluate(async ({ pointer, signedOut }) => {
      if (signedOut) currentUser = null;
      LSraw.set('tandem_active_session_id', 'open'); LSraw.set('tandem_session_start_time', String(Date.now())); window.__toasts = [];
      const c = [...document.querySelectorAll('.workout-view.active .ex-card')].find(c => c.querySelectorAll('.set-row[data-unit="reps"]').length >= 3), id = c.id.slice(3);
      [0, 1, 2].forEach(i => { document.getElementById(`${id}-w${i}`).value = '100'; document.getElementById(`${id}-r${i}`).value = '5'; });
      logSet(id, 0); await awaitPendingSetInserts(); currentUser = { id: 'u1' };
      if (!pointer) { LSraw.del('tandem_active_session_id'); LSraw.del('tandem_session_start_time'); }
      return id;
    }, { pointer, signedOut });
    cloud.db.workout_sessions[0].day_type = await page.evaluate(() => currentDay);
    if (cloud.db.sets.length) throw new Error('setup: the first set should have missed the cloud');
    cloud.fail = null; return id;
  };
  const tick = (id, i, w) => page.evaluate(([id, i, w]) => { if (w) document.getElementById(`${id}-w${i}`).value = w; logSet(id, i); }, [id, i, w]);
  const save = (id) => page.evaluate((id) => { window.__save = saveExerciseToCloud(id); }, id).then(() => {});
  const settle = () => page.evaluate(async () => { await window.__save; for (let i = 0; i < 5; i++) { await awaitPendingSetInserts(); await new Promise(r => setTimeout(r, 120)); } return window.__toasts; });
  const got = () => cloud.db.sets.map(x => `${x.set_number}@${x.weight_lbs}`).sort().join();
  const state = () => ({ sets: got(), rows: cloud.db.workout_sessions });

  // Each moment a set can change: while Save looks up the workout, reads the cloud, or writes the missing set.
  for (const [method, table] of [['GET', 'workout_sessions'], ['GET', 'sets'], ['POST', 'sets']]) {
    const at = `${method} ${table}`;
    let id = await card(), g = hold(method, table); await save(id); await held(g);
    await tick(id, 1); await page.waitForTimeout(150); g.open(); await settle();
    check(got() === '1@100,2@100', `R1 a set ticked during Save is stored once (${at})`, state());
    id = await card(); g = hold(method, table); await save(id); await held(g);
    await tick(id, 1); await page.waitForTimeout(60); await tick(id, 1); g.open(); await settle();
    check(got() === '1@100', `R2 a set ticked then un-ticked during Save leaves nothing behind (${at})`, state());
    id = await card(); g = hold(method, table); await save(id); await held(g);
    await tick(id, 0); await tick(id, 0, '110'); g.open(); await settle();
    check(got() === '1@110', `R3 the saved set corrected during Save is stored once, at the new weight (${at})`, state());
    id = await card(); g = hold(method, table); await save(id); await held(g);
    await tick(id, 0); g.open(); await settle();
    check(got() === '', `R4 the saved set un-ticked during Save is gone (${at})`, state());
  }
  let id = await card(); await save(id); await settle(); await tick(id, 0); await tick(id, 0, '120'); await settle();
  check(got() === '1@120', 'R5 the saved set corrected after Save is stored once', state());
  id = await card(); cloud.lose = { method: 'POST', table: 'sets', left: 1 }; await save(id); await settle(); cloud.lose = null;
  await tick(id, 0); await tick(id, 0, '130'); await settle();
  check(got() === '1@130', 'R6 a Save whose reply was lost: the next tick corrects the row, never adds one', state());
  id = await card({ pointer: false }); let g = hold('GET', 'workout_sessions'); await save(id); await held(g);
  await page.evaluate(() => finishSession()); g.open(); await settle(); await page.waitForTimeout(800);
  let p = await page.evaluate(() => ({ id: LSraw.get('tandem_active_session_id'), began: LSraw.get('tandem_session_start_time'), open: typeof openWorkouts === 'function' && openWorkouts().program }));
  check(!p.id && !p.began && !p.open && got() === '1@100' && cloud.db.workout_sessions.length === 1 && cloud.db.workout_sessions[0].completed === true,
    'R7 Finish while Save looks up a forgotten workout: one finished workout, and nothing reads as open', { p, ...state() });
  // The later tick's own save is slow: Save has read the cloud by the time that set lands.
  id = await card(); g = hold('GET', 'workout_sessions'); await save(id); await held(g);
  let late = hold('POST', 'sets', true); await tick(id, 1); await held(late); g.open(); await page.evaluate(() => window.__save);
  late.open(); await settle();
  check(got() === '1@100,2@100', 'R8 a set ticked during Save, landing after it, is stored once', state());
  // Ticked while signed out: nothing on the phone says the cloud might hold it, until Save sends it.
  id = await card({ signedOut: true }); await save(id); await settle();
  check(got() === '1@100', 'R10 a set ticked while signed out is sent by Save', state());
  id = await card({ signedOut: true }); g = hold('POST', 'sets'); await save(id); await held(g);
  await tick(id, 0); await tick(id, 0, '140'); g.open(); await settle();
  check(got() === '1@140', 'R10 correcting that set while Save sends it keeps one row', state());
  // Another account signs in while Save waits behind a slow tick that then fails.
  id = await card(); g = hold('POST', 'sets'); await tick(id, 1); await held(g); await save(id); cloud.fail = { method: 'POST', table: 'sets', left: 1 };
  await page.evaluate(() => { setLSScope('u2'); currentUser = { id: 'u2' }; }); g.open(); await settle();
  check(cloud.db.workout_sessions.every(w => w.user_id === 'u1') && got() === '', 'R11 an account switch while Save waits: nothing is written for either account by Save', state());
  await page.evaluate(() => { setLSScope('u1'); currentUser = { id: 'u1' }; ensureWorkoutLoaded(); });
  // A request that never answers: Save gives up, and Finish goes through.
  id = await card(); await page.evaluate(() => { CLOUD_TIMEOUT_MS = 700; });
  g = hold('POST', 'sets'); await save(id); await held(g); const t0 = Date.now();
  await page.evaluate(() => finishSession());
  for (let i = 0; i < 60 && !cloud.db.workout_sessions[0].completed; i++) await page.waitForTimeout(100);
  check(cloud.db.workout_sessions[0].completed === true && got() === '1@100' && Date.now() - t0 < 4000, 'R9 a Save request that never answers does not hold Finish up', { ms: Date.now() - t0, ...state() });
  g.open(); gate = null;
} catch (e) { check(false, e.message.split('\n')[0]); }
finally { await browser.close(); cloud.close(); }
process.exit(failures ? 1 : 0);
