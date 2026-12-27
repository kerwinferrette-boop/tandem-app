#!/usr/bin/env node
// library-days-smoke.mjs — BUG-321: a program you adopt or build has its own days per week. Adopting it
// must take that count, the weekly schedule must never throw, and going back to the generated plan must
// give back the count you had.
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
} catch (e) { check(false, e.message.split('\n')[0]); }
finally { await browser.close(); cloud.close(); }
process.exit(failures ? 1 : 0);
