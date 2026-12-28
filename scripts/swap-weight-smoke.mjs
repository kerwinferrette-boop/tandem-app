#!/usr/bin/env node
// BUG-324 (Kerwin, decision card swap-weight, option A, 2026-12-28): a swapped-in lift with no
// history shows ITS OWN starting weight, not the lift it replaced. Swaps the app can scale
// (both lifts carry a oneRmFactor) keep their scaling and are not asserted here.
// Sweeps every tracker card x every substitute offered, untrained, both sexes.
// NOT COVERED: one-off days, phase substitutions, a dumbbell cap, lifts with logged history.
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORT = 22400 + Math.floor(Math.random() * 400) /* inside the 10081-32767 band, see scripts/test-port-range-smoke.mjs */;

const SUPABASE_STUB = `
  function autoMock() {
    return new Proxy(function(){}, {
      get: (t, prop) => { if (prop === 'then') return undefined; return autoMock(); },
      apply: () => Promise.resolve({ data: { session: null, subscription: { unsubscribe(){} } }, error: null }),
    });
  }
  window.supabase = { createClient: () => autoMock() };
`;

function startServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const reqPath = req.url === '/' ? '/tandem.html' : req.url.split('?')[0];
      const filePath = path.join(ROOT, reqPath);
      if (!filePath.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
      const body = await readFile(filePath);
      const ext = path.extname(filePath);
      const type = ext === '.js' ? 'application/javascript' : ext === '.html' ? 'text/html' : 'application/octet-stream';
      res.writeHead(200, { 'Content-Type': type });
      res.end(body);
    } catch { res.writeHead(404); res.end('not found'); }
  });
  return new Promise(resolve => server.listen(PORT, () => resolve(server)));
}

let failures = 0;
const check = (label, cond, detail) => {
  console.log(`${cond ? 'PASS' : 'FAIL'}  ${label}${cond || !detail ? '' : `\n      ${detail}`}`);
  if (!cond) failures++;
};


(async () => {
  const server = await startServer();
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => check(`no uncaught page error (${e.message.slice(0, 90)})`, false));
  try {
    await page.route('**/supabase.min.js', route => route.fulfill({ contentType: 'application/javascript', body: SUPABASE_STUB }));
    await page.goto(`http://localhost:${PORT}/tandem.html`);
    await page.waitForFunction(() => typeof window.setLSScope === 'function', { timeout: 15000 });
    for (const sex of ['M', 'F']) {
      const r = await page.evaluate((sex) => {
        setLSScope('swap-weight-uid');
        cfg = { goal: 'build_muscle', days: 4, weeks: 8, sex, experience: 'intermediate', equipment: 'full_gym',
          emphasis: 'balanced', weight: 200, targetWeight: 190, programSource: 'generated', startDate: null, maxDb: null };
        LS.set('tandem_cfg', cfg); LS.set('tandem_week', 1); currentWeek = 1;
        LS.set('tandem_working1rm', {}); LS.del('tandem_swaps_today');
        showView('tracker'); renderTracker();
        const inputs = (id) => [...document.querySelectorAll(`#ec-${id} input`)].filter(i => /-w\d+$/.test(i.id)).map(i => i.value);
        const cards = [...document.querySelectorAll('.ex-card')].map(c => ({ id: c.id.slice(3), name: c.dataset.curName }));
        const bad = [], undoBad = [], reloadBad = []; let n = 0, raise = null, aside = 0;
        for (const c of cards) {
          const from = bankEntryByName(c.name);
          if (!from) continue;
          const before = inputs(c.id);
          for (const s of getExerciseSubstitutes(c.name, resolveEquipmentTier(), cfg.injuries, 50)) {
            const to = bankEntryByName(s.name);
            if (!to || s.name === c.name || (from.oneRmFactor && to.oneRmFactor) || to.unit === 'sec') continue;
            LS.del('tandem_swaps_today'); renderTracker();
            applySwap(c.id, s.name);
            const want = (to.equipment === 'bodyweight' || to.equipment === 'band') ? '' : String(seedWeight(to, { sex }) || '');
            const got = inputs(c.id); n++;
            if (got.some(v => v !== want)) bad.push(`${c.name} -> ${s.name}: ${got} want ${want}`);
            if (s.name === 'Single-Arm Cable Lateral Raise') raise = got[0];
            renderTracker();
            // the render sets a swap aside when the day already has that lift: nothing to compare then
            if (document.getElementById('ec-' + c.id).dataset.curName !== s.name) aside++;
            else if (inputs(c.id).join() !== got.join()) reloadBad.push(`${c.name} -> ${s.name}: ${inputs(c.id)} after render, ${got} at tap`);
            applySwap(c.id, c.name);
            if (inputs(c.id).join() !== before.join()) undoBad.push(`${c.name} -> ${s.name} -> back: ${inputs(c.id)} was ${before}`);
          }
        }
        LS.del('tandem_swaps_today');
        return { n, bad, undoBad, reloadBad, raise, aside };
      }, sex);
      // a card with a deleted row, and "+ Set" after the swap (found by the independent verifier)
      const g = await page.evaluate((sex) => {
        LS.del('tandem_swaps_today'); renderTracker();
        const card = [...document.querySelectorAll('.ex-card')].find(c => c.dataset.curName === 'Barbell Overhead Press');
        if (!card) return { missing: true };
        const id = card.id.slice(3), rows = () => [...card.querySelectorAll('input')].filter(i => /-w\d+$/.test(i.id)).map(i => i.value);
        const out = {};
        for (const gap of [0, 1]) {
          LS.del('tandem_swaps_today'); renderTracker();
          const c = document.getElementById('ec-' + id);
          const del = document.getElementById(`sr-${id}-${gap}`).querySelector('.set-del'); deleteSet(id, gap, del);
          applySwap(id, 'Arnold Press');
          out['gap' + gap] = [...c.querySelectorAll('input')].filter(i => /-w\d+$/.test(i.id)).map(i => i.value);
        }
        for (const [key, to] of [['add', 'Arnold Press'], ['addBw', 'Band Overhead Press']]) {
          LS.del('tandem_swaps_today'); renderTracker();
          const c = document.getElementById('ec-' + id);
          document.getElementById(`${id}-r0`).value = '7'; // typed, not ticked
          applySwap(id, to);
          c.querySelector('[onclick^="addSet("]').click();
          out[key] = [...c.querySelectorAll('input')].filter(i => /-w\d+$/.test(i.id)).map(i => i.value);
          out[key + 'Reps'] = document.getElementById(`${id}-r0`).value;
        }
        LS.del('tandem_swaps_today');
        out.own = String(seedWeight(bankEntryByName('Arnold Press'), { sex }));
        return out;
      }, sex);
      check(`[S5] ${sex}: a card with a deleted set row gets the new weight on every row left`, !g.missing && [g.gap0, g.gap1].every(a => a.length > 1 && a.every(v => v === g.own)), JSON.stringify(g));
      check(`[S6] ${sex}: "+ Set" after a swap adds the new lift's weight`, !g.missing && g.add.every(v => v === g.own) && g.addBw.every(v => v === ''), JSON.stringify(g));
      check(`[S7] ${sex}: reps typed before the swap are kept`, !g.missing && g.addReps === '7', JSON.stringify(g));
      check(`[S0] ${sex}: fixture offers unscalable swaps`, r.n > 5, `${r.n}`);
      check(`[S1] ${sex}: ${r.n} swaps show the new lift's own starting weight`, !r.bad.length, `${r.bad.length}: ${r.bad.slice(0, 4).join(' | ')}`);
      check(`[S2] ${sex}: the same numbers after a re-render (${r.aside} swaps the render sets aside)`, !r.reloadBad.length, r.reloadBad.slice(0, 4).join(' | '));
      check(`[S4] ${sex}: the one-arm cable raise starts at its own weight after a swap`, r.raise === (sex === 'M' ? '15' : '7.5'), `${r.raise}`);
      check(`[S3] ${sex}: swapping back restores the original numbers`, !r.undoBad.length, r.undoBad.slice(0, 4).join(' | '));
    }
  } finally {
    await browser.close(); server.close();
  }
  process.exit(failures ? 1 : 0);
})();
