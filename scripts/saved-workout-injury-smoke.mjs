#!/usr/bin/env node
// saved-workout-injury-smoke.mjs — BUG-322: a stored one-off (saved, or left unfinished) never shows a lift
// the CURRENT injuries rule out. It is swapped for an allowed one, the card says so, and the saved row is
// not edited. Kerwin, card saved-injury, option B, 2026-12-28.
//   I1 no injury: the saved day is shown exactly as stored
//   I2 the reported case, on screen: every injury family over a saved workout, then the weight and note
//   I3 every focus x goal x tier x injury, plus every lift the injury table bans, through the same function
//   I4 an unfinished workout with a set already on the banned lift: card swapped, set kept, filed under its own name
//   I5 nothing to swap in: left out and said so; a workout with nothing left is not opened
//   I6 the user's own swap for that lift wins when it is allowed
//   I7 a lift already swapped onto, or logged on, another card is never handed out a second time
//   I8 a stored row with no workout in it blames the load, not an injury
// DOES NOT COVER: whether the injury table bans the right lifts (BUG-320), or which allowed lift is best.
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { startAppCloud } from './lib/app-cloud.mjs';

const cloud = await startAppCloud(path.dirname(path.dirname(fileURLToPath(import.meta.url))));
const browser = await chromium.launch();
let failures = 0;
const check = (ok, msg, d) => { console.log(`${ok ? 'PASS' : 'FAIL'}  ${msg}${ok ? '' : ' ' + JSON.stringify(d)?.slice(0, 500)}`); if (!ok) failures++; };
const INJURIES = ['bad knee', 'lower back pain', 'shoulder impingement', 'tennis elbow', 'wrist', 'hip', 'neck', 'hamstring strain'];
try {
  const page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  await page.goto(cloud.url);
  await page.waitForFunction(() => typeof pickSavedWorkout === 'function' && typeof sb !== 'undefined'); await page.waitForTimeout(300);
  await page.evaluate(() => {
    setLSScope('u1'); currentUser = { id: 'u1' };
    cfg = { goal: 'build_muscle', days: 4, weeks: 8, sex: 'M', experience: 'intermediate', equipment: 'full_gym', programSource: 'generated', startDate: localDateStr() };
    LS.set('tandem_cfg', cfg); window.__toasts = []; showToast = (m) => window.__toasts.push(m);
    // A lift as getSingleDay() stores it, and a day of them. W is a number no lift starts at.
    window.ex = (name, i, extra) => { const e = bankEntryByName(name); return { id: `oneoff-t-${i}`, name, sets: 3, r: 10, w: 333, compound: e?.category === 'compound', badge: e?.category === 'compound' ? 'compound' : 'isolation', unit: e?.unit || 'reps', equipment: e?.equipment, why: '', cues: [], ...extra }; };
    window.dayOf = (...names) => ({ key: 'oneoff', label: 'Saved', color: 'var(--red)', rationale: 'As saved.', oneOff: true, blocks: [{ label: 'Main', exs: names.map((n, i) => ex(n, i)) }] });
  });
  const open = async (injuries, day) => {
    cloud.db.saved_workouts = [{ id: 's1', user_id: 'u1', name: 'Mine', goal: 'build_muscle', focus: 'legs', day_data: day }];
    const before = JSON.stringify(cloud.db.saved_workouts);
    const v = await page.evaluate(async (injuries) => {
      cfg.injuries = injuries; forgetWorkout('oneoff'); window.__toasts = []; document.getElementById('oneoffDay').innerHTML = '';
      openModal('oneoff'); await oneOffChoosePull(); await pickSavedWorkout('s1');
      const blocked = makeInjuryBlocked(injuries);
      const cards = [...document.querySelectorAll('#oneoffDay .ex-card')].map(c => ({ name: c.dataset.curName, bad: blocked(c.dataset.curName), text: c.innerText, w: c.querySelector('.set-input')?.value,
        own: seedWeight(bankEntryByName(c.dataset.curName), { sex: 'M' }), visible: !!c.offsetParent }));
      return { cards, why: document.querySelector('#oneoffDay .dh-rationale')?.textContent, toasts: window.__toasts };
    }, injuries);
    return { ...v, untouched: JSON.stringify(cloud.db.saved_workouts) === before };
  };
  const mixed = await page.evaluate(() => dayOf('Barbell Deadlift', 'Leg Extension', 'Barbell Overhead Press', 'Skull Crusher', 'Barbell Curl', 'Sumo RDL', 'Plank'));
  const names = mixed.blocks[0].exs.map(e => e.name);
  let v = await open('', mixed);
  check(JSON.stringify(v.cards.map(c => c.name)) === JSON.stringify(names) && !v.cards.some(c => /Swapped:/.test(c.text)) && v.cards[0].w === '333', 'I1 no injury: shown exactly as saved', v);
  for (const inj of INJURIES) {
    v = await open(inj, mixed);
    const swapped = v.cards.filter((c, i) => c.name !== names[i]);
    check(v.cards.length === names.length && swapped.length > 0 && !v.cards.some(c => c.bad) && v.untouched && new Set(v.cards.map(c => c.name)).size === v.cards.length,
      `I2 "${inj}": no ruled-out lift on screen, none twice, saved row unchanged`, v);
    check(swapped.every(c => /Swapped:.*which your injury rules out/s.test(c.text) && c.w !== '333' && (Number(c.w) || 0) === c.own),
      `I2 "${inj}": each swapped card says so and starts at its own weight`, swapped.map(c => [c.name, c.w, c.own, c.text.slice(0, 200)]));
  }
  const sweep = await page.evaluate((INJ) => {
    const bad = []; let n = 0, changed = 0;
    const judge = (day, tag) => {
      const src = JSON.stringify(day), out = fitDayToInjuries(day), b = makeInjuryBlocked(cfg.injuries), all = (d) => d.blocks.flatMap(x => x.exs);
      n++; if (out !== day) changed++;
      const o = all(out), ns = o.map(e => e.name), was = all(day);
      const need = was.filter(e => b(e.name)).length;
      if (ns.some(b)) bad.push([tag, 'ruled-out lift', ns]);
      if (new Set(ns).size > ns.length || ns.some((x, i) => ns.indexOf(x) !== i && was.filter(e => e.name === x).length < 2)) bad.push([tag, 'lift twice', ns]);
      if (JSON.stringify(day) !== src) bad.push([tag, 'edited the stored day']);
      if (!need && out !== day) bad.push([tag, 'changed a day with nothing ruled out']);
      if (was.some(e => !b(e.name) && !ns.includes(e.name))) bad.push([tag, 'dropped an allowed lift']);
      const swapped = o.filter(e => e.substitutedFrom).length;
      if (swapped + (was.length - o.length) !== need) bad.push([tag, 'unaccounted lift']);
      if (was.length > o.length && !/Left out because of your injury/.test(out.rationale)) bad.push([tag, 'left out in silence']);
      if (o.some(e => e.substitutedFrom && e.w !== seedWeight(bankEntryByName(e.name), { sex: cfg.sex, dbCap: oneOffKit().maxDb }))) bad.push([tag, 'old weight kept']);
      if (out.blocks.some(x => /superset/i.test(x.label) && x.exs.length < 2)) bad.push([tag, 'superset of one']);
    };
    oneOffState.fromSaved = true;
    for (const [eq, tier] of [['full_gym', 'full_gym'], ['home_dumbbells', 'hotel_gym'], ['bodyweight', 'home']]) {
      cfg.equipment = eq;
      const real = resolveEquipmentTier(); if (real !== tier) bad.push(['setup', eq, real]);
      for (const inj of INJ) { cfg.injuries = inj; const b = makeInjuryBlocked(inj);
        for (const f of Object.keys(FOCUS_SLOTS)) for (const g of Object.keys(PHASES)) judge(getSingleDay(f, { tier: 'full_gym', goal: g, supersets: true, cardio: g === 'fat_burn', sex: 'M' }), [tier, inj, f, g].join('/'));
        for (const e of Object.values(EXERCISE_BANK)) if (b(e.name)) judge(dayOf(e.name, 'Plank'), [tier, inj, e.name].join('/'));
      }
    }
    cfg.equipment = 'full_gym'; return { n, changed, bad: bad.length, first: bad.slice(0, 4) };
  }, INJURIES);
  console.log(`      swept ${sweep.n} stored days, ${sweep.changed} held a ruled-out lift`);
  check(sweep.bad === 0 && sweep.changed > 100 && sweep.changed < sweep.n, 'I3 every focus, goal, tier and injury, and every banned lift', sweep);

  // I4 — started before the injury, one set on the deadlift, then picked up from the resume sheet.
  await open('', await page.evaluate(() => dayOf('Barbell Deadlift', 'Plank')));
  const kept = await page.evaluate(async () => {
    document.getElementById('oneoff-t-0-w0').value = '300'; document.getElementById('oneoff-t-0-r0').value = '5'; logSet('oneoff-t-0', 0);
    cfg.injuries = 'lower back'; document.getElementById('oneoffDay').innerHTML = '';
    pickUpWorkout('oneoff');
    const c = document.getElementById('ec-oneoff-t-0'), shown = c.dataset.curName, ticked = !!c.querySelector('.logged,.pr-set');
    await finishOneOff();
    return { shown, note: /Swapped:/.test(c.innerText || c.textContent), ticked, max: Object.keys(LS.get('tandem_working1rm') || {}) };
  });
  check(kept.shown !== 'Barbell Deadlift' && kept.note && !kept.ticked, 'I4 an unfinished workout: the deadlift card is swapped and not ticked', kept);
  check(cloud.db.sets?.length === 1 && cloud.db.sets[0].exercise_name === 'Barbell Deadlift' && cloud.db.sets[0].weight_lbs === 300 && !kept.max.includes(kept.shown),
    'I4 the set already done is saved under the deadlift, and the new lift gets no max from it', { sets: cloud.db.sets, kept });

  await page.evaluate(() => { LS.set('tandem_working1rm', {}); LS.set('tandem_prs', {}); });
  v = await open('lower back', await page.evaluate(() => { const d = dayOf('Plank', 'Barbell Row'); d.blocks[0].exs[1].name = 'Old Barbell Row Variation'; return d; }));
  check(v.cards.length === 1 && /Left out because of your injury.*Old Barbell Row Variation/.test(v.why || ''), 'I5 a ruled-out lift with nothing to swap in is left out, and the day says so', v);
  v = await open('lower back', await page.evaluate(() => { const d = dayOf('Barbell Row'); d.blocks[0].exs[0].name = 'Old Barbell Row Variation'; return d; }));
  check(v.cards.length === 0 && v.toasts.some(t => /rules out every lift/.test(t)), 'I5 a workout with nothing left is not opened', v);

  v = await open('lower back', await page.evaluate(() => { const d = dayOf('Plank', 'Leg Curl'); d.blocks.push({ label: 'Superset A · Rest 60 sec', superset: true, exs: [ex('Old Barbell Row Variation', 8), ex('DB Curl', 9)] }); return d; }));
  check(v.cards.some(c => c.name === 'DB Curl') && !(await page.evaluate(() => /superset|back to back/i.test(document.getElementById('oneoffDay').textContent))), 'I5 a superset that lost its partner is shown as a single lift', v);

  const pick = await page.evaluate(() => getExerciseSubstitutes('Barbell Deadlift', 'full_gym', 'lower back', 50)[3].name);
  await page.evaluate((to) => saveTodaySwap('Barbell Deadlift', to, true), pick);
  v = await open('lower back', await page.evaluate(() => dayOf('Barbell Deadlift', 'Plank')));
  check(v.cards[0]?.name === pick, `I6 the user's own allowed swap (${pick}) is used`, v.cards.map(c => c.name));

  // I7 — the user put Step-Up on the squat card and ticked it; then the injury rules out the deadlift, whose first choice is Step-Up.
  for (const kept of [true, false]) {
    await page.evaluate(() => { LS.set('tandem_swaps_today', null); LS.set('tandem_swaps', {}); });
    cloud.db.sets = []; cloud.db.workout_sessions = [];
    await open('', await page.evaluate(() => dayOf('Barbell Deadlift', 'Hack Squat', 'DB Curl')));
    const r = await page.evaluate(async (kept) => {
      const id = 'oneoff-t-1'; applySwap(id, 'Step-Up');
      for (const i of [0, 1]) { document.getElementById(`${id}-w${i}`).value = '40'; document.getElementById(`${id}-r${i}`).value = '8'; logSet(id, i); }
      if (!kept) applySwap(id, 'Hack Squat'); // sets logged as Step-Up, card back on its own lift
      cfg.injuries = 'lower back'; document.getElementById('oneoffDay').innerHTML = ''; pickUpWorkout('oneoff');
      const cards = [...document.querySelectorAll('#oneoffDay .ex-card')].map(c => [c.dataset.curName, c.querySelectorAll('.logged,.pr-set').length]);
      document.getElementById('oneoff-t-0-w0').value = '50'; document.getElementById('oneoff-t-0-r0').value = '8'; logSet('oneoff-t-0', 0);
      await finishOneOff(); return cards;
    }, kept);
    const rows = (cloud.db.sets || []).map(s => `${s.exercise_name}#${s.set_number}`);
    check(r[0][0] !== 'Step-Up' && r[0][0] !== 'Barbell Deadlift' && r[1][0] === (kept ? 'Step-Up' : 'Hack Squat') && r[1][1] === (kept ? 2 : 0) && rows.length === 3 && new Set(rows).size === 3,
      `I7 Step-Up ${kept ? 'on' : 'logged on'} another card is not handed out again; every set is stored once`, { r, rows });
  }
  await page.evaluate(() => { LS.set('tandem_swaps_today', null); });
  await open('', await page.evaluate(() => dayOf('Barbell Deadlift', 'Hack Squat', 'DB Curl')));
  const plain = await page.evaluate(() => { // swapped, with no set on it yet
    applySwap('oneoff-t-1', 'Step-Up'); document.getElementById('oneoff-t-2-w0').value = '25'; document.getElementById('oneoff-t-2-r0').value = '8'; logSet('oneoff-t-2', 0);
    cfg.injuries = 'lower back'; document.getElementById('oneoffDay').innerHTML = ''; pickUpWorkout('oneoff');
    return [...document.querySelectorAll('#oneoffDay .ex-card')].map(c => c.dataset.curName); });
  check(plain[1] === 'Step-Up' && new Set(plain).size === 3 && plain[0] !== 'Barbell Deadlift', 'I7 Step-Up swapped onto another card, nothing logged on it yet: still not handed out again', plain);
  for (const empty of [null, {}, { blocks: [] }]) { v = await open('', empty); check(v.cards.length === 0 && v.toasts.join() === 'Could not load that workout', `I8 stored row holding ${JSON.stringify(empty)}`, v); }
} catch (e) { check(false, e.message.split('\n')[0]); }
finally { await browser.close(); cloud.close(); }
process.exit(failures ? 1 : 0);
