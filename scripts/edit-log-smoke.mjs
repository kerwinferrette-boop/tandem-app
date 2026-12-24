#!/usr/bin/env node
// edit-log-smoke.mjs — BUG-228 option B (Kerwin, 2026-12-24): a finished workout can be corrected.
// Real app, real supabase-js, in-memory cloud (scripts/lib/app-cloud.mjs).
//   L1  a corrected set changes in the cloud and on the phone, and the day's volume follows
//   L2  the max comes down when it WAS the corrected set, to the best set still on record
//   L3  a max that came from somewhere else is left alone
//   L4  a forgotten set and a forgotten lift join that workout, on that day
//   L5  a deleted set goes from both
//   L6  a refused save changes nothing on the phone, and saving again does not add a set twice
//   L7  a workout that matches no saved session is refused, untouched
//   L8  resetLiftMax (BUG-223) clears one lift on phone and cloud, or nothing if the cloud refuses
// DOES NOT COVER: the database trigger that raises maxes (the fake cloud has none) or the streak.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { startAppCloud } from './lib/app-cloud.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const UID = 'e5074b4c-3808-4338-aeb7-b9db59d61f49', SID = '11111111-2222-4333-8444-555555555555', DAY = '2026-12-20';
let failures = 0;
const check = (id, ok, msg, detail) => { console.log(`${ok ? 'PASS' : 'FAIL'}  [${id}] ${msg}${ok || detail === undefined ? '' : `\n      ${JSON.stringify(detail).slice(0, 600)}`}`); if (!ok) failures++; };
const cloud = await startAppCloud(ROOT), { table, db } = cloud;
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(8000);
  const errs = []; page.on('pageerror', e => errs.push(e.message)); page.on('dialog', d => d.accept());
  const GM = 'Good Morning', BP = 'Flat Barbell Press';
  const setRow = (n, i, w, r, sid = SID) => ({ id: `s-${n}-${i}-${sid.slice(0, 2)}`, session_id: sid, user_id: UID, exercise_name: n, set_number: i, weight_lbs: w, reps: r, created_at: '2026-12-20T18:00:00Z' });
  table('workout_sessions').push({ id: SID, user_id: UID, session_date: DAY, day_type: 'day2', session_type: 'strength', completed: true, total_volume_lbs: 99999 });
  table('sets').push(setRow(GM, 1, 95, 10), setRow(GM, 2, 905, 12), setRow(BP, 1, 185, 8), setRow(GM, 1, 100, 10, '22222222-2222-4333-8444-555555555555'));
  table('personal_records').push({ id: 'pr-1', user_id: UID, exercise_name: GM, best_estimated_1rm_lbs: 1267, achieved_weight_lbs: 905, achieved_reps: 12, achieved_date: DAY },
    { id: 'pr-2', user_id: UID, exercise_name: BP, best_estimated_1rm_lbs: 300, achieved_weight_lbs: 250, achieved_reps: 6, achieved_date: '2026-11-01' });
  await page.goto(cloud.url);
  await page.waitForFunction(() => typeof setLSScope === 'function' && typeof sb !== 'undefined'); await page.waitForTimeout(300);
  await page.evaluate(([uid, day, GM, BP]) => {
    setLSScope(uid); currentUser = { id: uid };
    cfg = { goal: 'transform', days: 4, weeks: 12, sex: 'M', experience: 'intermediate', equipment: 'full_gym', programSource: 'generated', startDate: '2026-12-01' };
    LS.set('tandem_cfg', cfg); currentWeek = 1; LS.set('tandem_week', 1);
    LS.set('tandem_history', [{ id: 1, session_date: day, date: 'Sun, Dec 20, 2026', week: 1, goal: 'transform', day: 'day2', exercises: {
      'x-1': [{ set: 1, w: 95, r: 10, name: GM, est1rm: 127 }, { set: 2, w: 905, r: 12, name: GM, est1rm: 1267 }], 'x-2': [{ set: 1, w: 185, r: 8, name: BP, est1rm: 234 }] } },
      { id: 2, session_date: '2026-12-10', week: 1, goal: 'transform', day: 'day9', exercises: { y: [{ set: 1, w: 50, r: 10, name: BP }] } }]);
    LS.set('tandem_prs', { [GM]: 1267, [BP]: 300 }); LS.set('tandem_working1rm', { [GM]: { rm: 1267, date: day, dir: 'pr' } });
    LS.set('tandem_lastsets', { [GM]: { minReps: 10, weight: 905, date: day, name: GM }, [BP]: { minReps: 8, weight: 185, date: day, name: BP } });
    showView('tracker'); openModal('history');
  }, [UID, DAY, GM, BP]);
  const field = (n) => page.locator('#editRows .edit-row').nth(n).locator('input');
  const phone = () => page.evaluate(() => ({ ex: LS.get('tandem_history')[0].exercises, prs: LS.get('tandem_prs'), working: LS.get('tandem_working1rm'), open: document.getElementById('modal-editsession').classList.contains('open') }));
  const save = async () => { await page.click('#modal-editsession .profile-save-btn'); await page.waitForFunction(() => !document.querySelector('#modal-editsession .profile-save-btn').disabled); };

  await page.click('#modal-history .hist-edit >> nth=0');
  await field(1).nth(0).fill('90.5');
  cloud.fail = { method: 'PATCH', table: 'workout_sessions', left: 1 };
  await page.fill('#editNewLift', 'Lying Leg Curl'); await page.click('.edit-row:has(#editNewLift) .hist-edit');
  await field(3).nth(0).fill('70'); await field(3).nth(1).fill('12');
  await save();
  let p = await phone();
  const refused = p.open && p.prs[GM] === 1267 && !p.ex['Lying Leg Curl'];
  await save();
  p = await phone();
  const c = table('sets').filter(s => s.session_id === SID);
  check('L6', refused && c.filter(s => s.exercise_name === 'Lying Leg Curl').length === 1, 'a refused save leaves the phone alone; saving again adds the set once', { refused, c });
  const vol = Math.round(95 * 10 + 90.5 * 12 + 185 * 8 + 70 * 12);
  check('L1', c.find(s => s.exercise_name === GM && s.set_number === 2).weight_lbs === 90.5 && p.ex[GM][1].w === 90.5 && table('workout_sessions')[0].total_volume_lbs === vol, `the set and the volume (${vol}) are corrected`, { c, ws: table('workout_sessions') });
  const pr = table('personal_records').find(r => r.exercise_name === GM);
  check('L2', pr.best_estimated_1rm_lbs === 133 && pr.achieved_weight_lbs === 100 && p.prs[GM] === 133 && p.working[GM].rm === 133, 'the 1267 lb max becomes 133, from the best set on record', { pr, prs: p.prs });
  const last = await page.evaluate((n) => LS.get('tandem_lastsets')[n], GM);
  check('L11', last.weight === 90.5 && last.minReps === 10, 'the next weight is suggested from the corrected set', last);
  check('L4', c.length === 4 && p.ex['Lying Leg Curl']?.[0].w === 70 && p.prs['Lying Leg Curl'] > 90, 'the forgotten lift is in that workout and sets its max', p.ex);

  await page.click('#modal-history .hist-edit >> nth=0');
  await page.locator('#editRows .edit-row').nth(2).locator('.edit-del').click();
  await page.locator('#editRows .hist-edit').first().click(); // + Set on Good Morning
  await save(); p = await phone();
  const now = table('sets').filter(s => s.session_id === SID);
  check('L5', !now.some(s => s.exercise_name === BP) && !p.ex[BP], 'the deleted set is gone from both', now);
  check('L3', table('personal_records').find(r => r.exercise_name === BP).best_estimated_1rm_lbs === 300 && p.prs[BP] === 300, 'its max, set on another day, is untouched');
  check('L4b', now.some(s => s.exercise_name === GM && s.set_number === 3 && s.weight_lbs === 90.5), 'a set added to a lift gets the next number', now);

  // delete the last set, add another in its place, and lose the first reply
  await page.click('#modal-history .hist-edit >> nth=0');
  await page.locator('#editRows .edit-row').nth(2).locator('.edit-del').click();
  await page.locator('#editRows .hist-edit').first().click();
  await field(2).nth(0).fill('80'); await field(2).nth(1).fill('6');
  cloud.lose = { method: 'PATCH', table: 'sets', left: 1 };
  await save(); await save(); p = await phone();
  const swapped = table('sets').filter(s => s.session_id === SID && s.exercise_name === GM && s.set_number === 3);
  check('L9', !p.open && swapped.length === 1 && swapped[0].weight_lbs === 80 && p.ex[GM].length === 3, 'a deleted set can be replaced, and a lost reply does not block Save', { swapped, p });

  // a set that never reached the cloud is written by editing it
  db.sets = table('sets').filter(s => !(s.session_id === SID && s.set_number === 3));
  await page.click('#modal-history .hist-edit >> nth=0'); await field(2).nth(0).fill('85');
  await page.evaluate(() => { const h = LS.get('tandem_history'); h[0].setsUnsynced = 1; LS.set('tandem_history', h); }); await save();
  check('L10', table('sets').some(s => s.session_id === SID && s.set_number === 3 && s.weight_lbs === 85) && await page.evaluate(() => !LS.get('tandem_history')[0].setsUnsynced), 'editing a set the cloud never had puts it there and clears the "not synced" badge');

  // "not synced": Edit sets, Save with nothing changed, sends the sets again
  db.sets = table('sets').filter(s => !(s.session_id === SID && s.set_number === 3));
  await page.evaluate(() => { const h = LS.get('tandem_history'); h[0].setsUnsynced = 1; LS.set('tandem_history', h); openModal('history'); });
  await page.click('#modal-history .hist-edit >> nth=0'); await save();
  check('L13', table('sets').some(s => s.session_id === SID && s.set_number === 3), 'Save without a change sends the sets the cloud is missing');

  await page.click('#modal-history .hist-edit >> nth=1'); await field(0).nth(0).fill('60'); await save();
  check('L7', await page.evaluate(() => LS.get('tandem_history')[1].exercises.y[0].w === 50), 'a workout with no matching session is not changed');

  await page.evaluate(() => closeModal('editsession'));
  cloud.fail = { method: 'DELETE', table: 'personal_records', left: 1 };
  await page.evaluate((n) => resetLiftMax(n), GM); const kept = (await phone()).prs[GM];
  await page.evaluate((n) => resetLiftMax(n), GM); p = await phone();
  const noLast = await page.evaluate((n) => !LS.get('tandem_lastsets')[n], GM) && !table('lastsets').some(r => r.exercise_id === GM);
  check('L12', noLast, 'the reset also forgets the last set, so the wrong weight is not suggested back');
  check('L8', kept === 133 && p.prs[GM] === undefined && p.working[GM] === undefined && p.prs[BP] === 300 && !table('personal_records').some(r => r.exercise_name === GM) && table('sets').some(s => s.exercise_name === GM),
    'the reset clears one lift everywhere, keeps its sets, and does nothing when the cloud refuses', { kept, prs: p.prs });
  check('JS', !errs.length, `page errors: ${errs.join(' | ') || 'none'}`);
} catch (e) { check('RUN', false, e.message.split('\n').slice(0, 4).join(' ')); }
finally { await browser.close(); cloud.close(); }
console.log(failures ? `\nedit-log-smoke: ${failures} FAILED` : '\nedit-log-smoke: PASS');
process.exit(failures ? 1 : 0);
