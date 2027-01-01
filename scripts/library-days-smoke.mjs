#!/usr/bin/env node
// library-days-smoke.mjs — BUG-321: a program you adopt or build has its own days per week. Adopting it
// must take that count, the weekly schedule must never throw, and going back to the generated plan must
// give back the count you had.
// BUG-164 (card bug-164-weeks A, 2026-12-28): on 2-3 day weeks the training days are the same every week
// of a program, spaced for its busiest week, and logging workouts does not move them.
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
  await page.waitForFunction(() => typeof adoptTemplate === 'function' && typeof sb !== 'undefined'); await page.waitForTimeout(300);
  const start = (days) => page.evaluate((days) => {
    setLSScope('u1'); currentUser = { id: 'u1-0000-0000' };
    cfg = { goal: 'build_muscle', days, weeks: 8, sex: 'M', experience: 'intermediate', equipment: 'full_gym', programSource: 'generated', startDate: localDateStr() };
    LS.set('tandem_cfg', cfg); LS.del('tandem_adopted_program');
  }, days);
  // the real adoptTemplate(), with only the template read stubbed to a program of `n` days
  const adopt = (n) => page.evaluate(async (n) => {
    const slugs = getProgram('build_muscle', n, 8, 'M', 'full_gym').map(d => d.label);
    fetchTemplateBundle = async () => ({ template: { id: 'tpl', slug: 's', name: 'Lib', duration_weeks: 8, days_per_week: n, science_overrides: {} }, principles: [], blocks: [] });
    getActiveProgram = window.__real || (window.__real = getActiveProgram);
    const real = window.__real;
    getActiveProgram = () => cfg.programSource === 'generated' ? real() : slugs.map((label, i) => ({ key: 'day' + (i + 1), label, blocks: [] }));
    await adoptTemplate('tpl');
    let sched = null, err = null;
    try { sched = getWeekSchedule(); getOverdueDays(); getProgramDayLabel(); } catch (e) { err = e.message; }
    return { days: cfg.days, source: cfg.programSource, training: sched && sched.cadence.filter(s => s !== 'rest').length, err };
  }, n);
  for (const [own, lib] of [[5, 4], [6, 3], [3, 5], [4, 2]]) {
    await start(own);
    const r = await adopt(lib);
    check(r.source === 'library' && !r.err && r.days === lib && r.training === lib, `${own}-day account adopts a ${lib}-day program: ${lib} days scheduled, no error`, r);
    const back = await page.evaluate(() => { revertToGenerated(); return { days: cfg.days, len: getActiveProgram().length }; });
    check(back.days === own && back.len === own, `back to the generated plan: ${own} days again`, back);
  }
  // two library programs in a row keep the ORIGINAL count, not the first library's
  await start(5); await adopt(4); await adopt(3);
  const twice = await page.evaluate(() => { revertToGenerated(); return cfg.days; });
  check(twice === 5, 'adopt, adopt again, go back: the original 5', twice);
  // a saved setting that no longer matches the program must not throw
  const stale = await page.evaluate(() => { try { return { n: computeWeekCadence(5, 'build_muscle', [{ key: 'day1', label: 'Push' }, { key: 'day2', label: 'Pull' }]).filter(s => s !== 'rest').length }; } catch (e) { return { err: e.message }; } });
  check(stale.n === 2, 'a count larger than the program schedules what exists', stale);

  // ── BUG-164: one set of training days for the whole program ──
  const weeksOf = (over, trained) => page.evaluate(({ over, trained }) => {
    getActiveProgram = window.__real || getActiveProgram;
    cfg = { goal: 'build_muscle', days: 3, weeks: 12, sex: 'male', experience: 'intermediate', equipment: 'full_gym', emphasis: 'balanced', programSource: 'generated', startDate: localDateStr(), ...over };
    const S = c => c.map(k => k === 'rest' ? '-' : k.slice(3)).join('');
    _liftHistory = null;
    if (trained) { _liftHistory = {}; for (let w = 1; w <= 12; w += 3) for (const d of getActiveProgram(w)) for (const b of d.blocks) for (const e of b.exs || []) _liftHistory[e.name] = w; }
    const shown = [], alone = [];
    for (currentWeek = 1; currentWeek <= cfg.weeks; currentWeek++) { shown.push(S(getWeekSchedule().cadence)); alone.push(S(computeWeekCadence(cfg.days, cfg.goal, getActiveProgram()))); }
    currentWeek = 1; _liftHistory = null;
    return { shown: [...new Set(shown)], alone: [...new Set(alone)] };
  }, { over, trained });
  const short = { injuries: 'shoulder impingement', workout_duration_minutes: 30 };
  for (const [name, over] of [['Build Muscle', short], ['Build Muscle at a hotel', { ...short, equipment: 'home_dumbbells' }], ['Transform', { ...short, goal: 'transform' }]]) {
    const r = await weeksOf(over);
    check(r.alone.length > 1, `fixture: ${name}, 3 short days, shoulder injury: judged week by week, the days would move`, r);
    check(r.shown.length === 1 && r.shown[0] === '1-23---', `${name}: the same days all 12 weeks, spaced for the busiest`, r);
    const t = await weeksOf(over, true);
    check(t.shown.length === 1 && t.shown[0] === r.shown[0], `${name}: still the same days once lifts are logged`, t);
  }
  for (const [name, over, want] of [['2 days', { days: 2 }, '1-2----'], ['3 days', {}, '1-23---'], ['3 days, Fat Burn', { goal: 'fat_burn' }, null], ['4 days', { days: 4 }, null]]) {
    const r = await weeksOf(over);
    check(r.shown.length === 1 && r.shown[0] === (want || r.alone[0]) && r.alone.length === 1, `${name}: unchanged, one set of days`, r);
  }
  // The days must not cost a build per week: with a muscle emphasis each build is slow, and launch waits for it.
  const builds = await page.evaluate(() => {
    const real = getProgram; let depth = 0, n = 0;
    getProgram = (...a) => { if (!depth) n++; depth++; try { return real(...a); } finally { depth--; } };
    cfg = { goal: 'build_muscle', days: 3, weeks: 24, sex: 'female', experience: 'intermediate', equipment: 'full_gym', emphasis: 'glute_focused', injuries: 'shoulder impingement', workout_duration_minutes: 30, programSource: 'generated', startDate: localDateStr() };
    getWeekSchedule(); const first = n; cfg = { ...cfg }; getWeekSchedule(); getOverdueDays(); getProgram = real;
    return { first, later: n - first };
  });
  check(builds.first === 2 && builds.later === 2, 'one extra program build for the days, once; later reads build only the week shown', builds);
  // an adopted program whose second block trains the same area on days 1 and 2; then a different
  // adopted program under the same settings must not be read from memory
  const lib = await page.evaluate(() => {
    const day = (key, lift) => ({ key, label: 'Full Body', blocks: [{ exs: [{ name: lift, compound: true }] }] });
    const real = getActiveProgram, S = c => c.map(k => k === 'rest' ? '-' : k.slice(3)).join('');
    cfg = { goal: 'build_muscle', days: 2, weeks: 8, programSource: 'library', startDate: localDateStr() };
    getActiveProgram = (w = currentWeek) => [day('day1', 'Flat Barbell Press'), day('day2', w > 4 && LS.get('tandem_adopted_program').id === 'a' ? 'Flat Barbell Press' : 'Barbell Back Squat')];
    const at = (id, w) => { LS.set('tandem_adopted_program', { id }); currentWeek = w; return S(getWeekSchedule().cadence); };
    const out = [at('a', 1), at('a', 8), at('b', 1), at('b', 8)];
    getActiveProgram = real; currentWeek = 1; LS.del('tandem_adopted_program');
    return out;
  });
  check(lib.join() === '1-2----,1-2----,12-----,12-----', 'an adopted program is spaced for its busiest block from week 1, and a new one is read afresh', lib);
} catch (e) { check(false, e.message.split('\n')[0]); }
finally { await browser.close(); cloud.close(); }
process.exit(failures ? 1 : 0);
