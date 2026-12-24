#!/usr/bin/env node
// library-settings-smoke.mjs — BUG-201 (Kerwin, 2026-12-24, option A): with a library or custom program
// running, Settings shows Days/week greyed out with the program's own days and length, and Save cannot
// change them. A generated program keeps its working buttons.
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
  await page.waitForFunction(() => typeof openProfileModal === 'function' && typeof sb !== 'undefined'); await page.waitForTimeout(300);
  const open = (source) => page.evaluate((source) => {
    setLSScope('u1'); currentUser = { id: 'u1' };
    cfg = { goal: 'transform', days: 4, weeks: 8, sex: 'M', experience: 'intermediate', equipment: 'full_gym', programSource: source, startDate: localDateStr() };
    const real = getActiveProgram; // a 3-day program is running while the account still says 4
    if (source !== 'generated') getActiveProgram = () => getProgram('transform', 3, 8, 'M', 'full_gym');
    try { openProfileModal(); } finally { getActiveProgram = real; }
    const pills = [...document.querySelectorAll('#profileDaysRow .profile-pill')], note = document.getElementById('profileSetByProgram');
    pills[4].click(); saveProfileProgram();
    return { off: pills.every(b => b.disabled), anyOff: pills.some(b => b.disabled), on: pills.filter(b => b.classList.contains('active')).map(b => b.dataset.days).join(), note: note.hidden ? null : note.textContent, days: cfg.days };
  }, source);
  for (const source of ['library', 'template']) {
    const r = await open(source);
    check(r.off && r.on === '3' && r.note === 'Set by this program: 3 days a week for 8 weeks.' && r.days === 4, `${source}: greyed out, says why, shows the program's 3 days, Save changes nothing`, r);
  }
  const g = await open('generated');
  check(!g.anyOff && g.note === null && g.days === 6, 'generated: the buttons still work', g);
} catch (e) { check(false, e.message.split('\n')[0]); }
finally { await browser.close(); cloud.close(); }
process.exit(failures ? 1 : 0);
