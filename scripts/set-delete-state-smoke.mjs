#!/usr/bin/env node
/**
 * set-delete-state-smoke.mjs — BUG-302.
 *
 * THE DEFECT. Set rows are identified by their DOM index (`sr-<card>-<i>`, and logSet,
 * forgetLoggedSet and deleteCloudSetRow all take that i). deleteSet() removed DOM row i
 * but ran loggedSetsMap[id].splice(i, 1), shifting every later slot down one, so after a
 * delete the logged state the app held for a row was its neighbour's. checkExComplete()
 * then read every(Boolean) over that array, not over the rows on the card.
 *
 * WHAT THIS GATE ASSERTS, on the first weighted weekly-tracker card with >= 3 rows:
 *   [B1] log every row, delete the middle one: tapping the LAST row's check UN-logs it
 *        (its button loses its logged class; no new sessionSetsMap entry is added).
 *   [B2] log every row, delete the middle one, + Set, log the added row: the card shows
 *        complete (every row on screen is logged).
 *   [B3] log every row (card complete), then + Set: the card is no longer complete, since
 *        the added row is not logged; logging it makes it complete again.
 *   [B4] log every row but the last, delete the last (unlogged) row: the card shows
 *        complete, since every remaining row is logged.
 *   [B5] log the first row only of a fresh card: the card is NOT complete.
 * NOT covered: bodyweight/timed rows and the one-off day (same functions, other markup).
 *
 * Drives the real app in Chromium with the Supabase SDK served as a stub (no network).
 * Exit 0 = all pass, 1 = any failure.
 */
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORT = 23200 + Math.floor(Math.random() * 400) /* inside the 10081-32767 band, see scripts/test-port-range-smoke.mjs */;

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

const HELPERS = () => {
  window.__fresh = () => {
    setLSScope('set-delete-uid');
    cfg = {
      goal: 'build_muscle', days: 4, weeks: 8, sex: 'M', experience: 'intermediate',
      equipment: 'full_gym', emphasis: 'balanced', weight: 200, targetWeight: 190,
      programSource: 'generated', startDate: null, maxDb: null,
    };
    LS.set('tandem_cfg', cfg);
    LS.set('tandem_week', 1);
    LS.set('tandem_working1rm', {});
    currentWeek = 1;
    for (const k of Object.keys(loggedSetsMap)) delete loggedSetsMap[k];
    for (const k of Object.keys(sessionSetsMap)) delete sessionSetsMap[k];
    showView('tracker');
    renderTracker();
    const card = [...document.querySelectorAll('.ex-card')].find(c => {
      const rows = c.querySelectorAll('.set-row');
      return rows.length >= 3 && [...rows].every(r => r.dataset.unit === 'reps');
    });
    return card ? card.id.slice(3) : null;
  };
  window.__rows = (id) => [...document.querySelectorAll(`#sl-${id} .set-row`)];
  window.__tapLog = (row) => row.querySelector('.set-btn').click();
  window.__tapDel = (row) => row.querySelector('.set-del').click();
  window.__tapAdd = (id) => document.querySelector(`#sl-${id} .set-act`).click();
  window.__logged = (row) => /logged|pr-set/.test(row.querySelector('.set-btn').className);
  window.__complete = (id) => document.getElementById('ec-' + id).classList.contains('completed');
};

(async () => {
  const server = await startServer();
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => check(`no uncaught page error (${e.message.slice(0, 90)})`, false));
  try {
    await page.route('**/supabase.min.js', route =>
      route.fulfill({ contentType: 'application/javascript', body: SUPABASE_STUB }));
    await page.goto(`http://localhost:${PORT}/tandem.html`);
    await page.waitForFunction(() => typeof window.setLSScope === 'function', { timeout: 15000 });
    await page.evaluate(HELPERS);

    const b1 = await page.evaluate(() => {
      const id = __fresh(); if (!id) return { id };
      __rows(id).forEach(__tapLog);
      __tapDel(__rows(id)[1]);
      const last = __rows(id)[__rows(id).length - 1];
      const n0 = sessionSetsMap[id].length;
      __tapLog(last);
      return { id, rows: __rows(id).length, stillLogged: __logged(last), added: sessionSetsMap[id].length - n0 };
    });
    check('[B1] after deleting the middle row, tapping a logged row\'s check UN-logs it (no second log)',
      b1.id && b1.stillLogged === false && b1.added <= 0, JSON.stringify(b1));

    const b2 = await page.evaluate(() => {
      const id = __fresh(); if (!id) return { id };
      __rows(id).forEach(__tapLog);
      __tapDel(__rows(id)[1]);
      __tapAdd(id);
      const rows = __rows(id);
      __tapLog(rows[rows.length - 1]);
      return { id, allRowsLogged: __rows(id).every(__logged), complete: __complete(id) };
    });
    check('[B2] delete middle row, + Set, log it: every row on screen is logged and the card shows complete',
      b2.id && b2.allRowsLogged && b2.complete, JSON.stringify(b2));

    const b3 = await page.evaluate(() => {
      const id = __fresh(); if (!id) return { id };
      __rows(id).forEach(__tapLog);
      const before = __complete(id);
      __tapAdd(id);
      const afterAdd = __complete(id);
      const rows = __rows(id);
      __tapLog(rows[rows.length - 1]);
      return { id, before, afterAdd, afterLog: __complete(id) };
    });
    check('[B3] a complete card stops being complete when + Set adds an unlogged row, and completes again once it is logged',
      b3.id && b3.before === true && b3.afterAdd === false && b3.afterLog === true, JSON.stringify(b3));

    const b4 = await page.evaluate(() => {
      const id = __fresh(); if (!id) return { id };
      const rows = __rows(id);
      rows.slice(0, -1).forEach(__tapLog);
      __tapDel(rows[rows.length - 1]);
      return { id, remaining: __rows(id).length, complete: __complete(id) };
    });
    check('[B4] deleting the only unlogged row leaves every remaining row logged, and the card shows complete',
      b4.id && b4.complete === true, JSON.stringify(b4));

    const b5 = await page.evaluate(() => {
      const id = __fresh(); if (!id) return { id };
      __tapLog(__rows(id)[0]);
      return { id, rows: __rows(id).length, complete: __complete(id) };
    });
    check('[B5] logging only the first row of a multi-row card does not mark it complete',
      b5.id && b5.rows >= 3 && b5.complete === false, JSON.stringify(b5));
  } catch (e) {
    check(`harness ran without throwing (${e.message.slice(0, 160)})`, false);
  } finally {
    await browser.close();
    server.close();
  }
  console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
  process.exit(failures ? 1 : 0);
})();
