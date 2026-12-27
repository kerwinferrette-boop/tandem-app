#!/usr/bin/env node
// save-open-workout-smoke.mjs — BUG-319: the Save button on an exercise adds the sets that missed the
// cloud to the workout that is already open. It never makes a second one and never shows "Sync error"
// for it. Kerwin approved this sync change for this one path (decision bug-319-save, 2026-12-25).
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
} catch (e) { check(false, e.message.split('\n')[0]); }
finally { await browser.close(); cloud.close(); }
process.exit(failures ? 1 : 0);
