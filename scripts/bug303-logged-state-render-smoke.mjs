#!/usr/bin/env node
/**
 * bug303-logged-state-render-smoke.mjs — BUG-303.
 *
 * THE DEFECT. loggedSetsMap (the in-memory record of which set rows are ticked) is never
 * cleared when a card is re-drawn. buildDayHTML() always draws fresh, UNLOGGED rows (via
 * setRowHTML) and a card with no completed class, so after any re-render the map can still
 * hold `true` for rows the user now sees as unlogged. Since BUG-302 completion is recomputed
 * from each row's own slot, so: re-render, + Set, delete the added row -> the card reads
 * complete with 0 rows logged (measured 2026-12-15 on day1-c0 and oneoff-chest-0).
 *
 * WHAT THIS GATE ASSERTS (real app, Chromium, Supabase SDK stubbed, reads the WORKING TREE):
 *   [R1] weekly card: log every row, renderTracker() again, + Set, delete the added row ->
 *        the card is NOT complete (no row on it is logged).
 *   [R2] one-off card: the same sequence with renderOneOff() re-run for the same focus.
 *   [R3] immediately after a weekly re-render: no drawn card reads complete, and
 *        loggedSetsMap holds no entry for any drawn card (all its rows are unlogged).
 *   [R4] immediately after a one-off re-render: the same, for the one-off cards.
 *   [R5] after a re-render, the first tap on a row's check LOGS it (its button gains the
 *        logged class) — the stale-true slot used to make that tap take the un-log branch.
 *        This asserts the TICK only. It asserts nothing about Supabase inserts/deletes or
 *        cloudSetRowIds; those are BUG-303's out-of-scope sync residuals.
 *   [R6] clearing is per card: rendering a one-off day does not clear a weekly card's
 *        logged slots, and re-rendering the weekly tracker does not clear a one-off card's.
 *   [R7] DATA, not tick: log every row, leave the tracker (showView dashboard -> tracker,
 *        ordinary navigation), re-tick row 0 until it shows logged: sessionSetsMap[id] (the
 *        store Finish saves volume from) holds each set number at most once. RED on the
 *        clear-the-map fix ([1,2,3,4,1], set 1 double-counted); green on the pre-fix file
 *        ([2,3,4,1]). Added after the 2026-12-16 pre-ship council HOLD — the fix this row's
 *        prompt specified trades the visible glitch for a silent double-count.
 * NOT covered: bodyweight/timed cards (same buildDayHTML line, no unit branch above it),
 * the saved-day re-render (also calls buildDayHTML directly).
 *
 * Exit 0 = all pass, 1 = any failure.
 */
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORT = 23600 + Math.floor(Math.random() * 400) /* inside the 10081-32767 band, see scripts/test-port-range-smoke.mjs */;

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
    setLSScope('bug303-uid');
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
  };
  window.__pick = (sel) => {
    const c = [...document.querySelectorAll(sel)].find(c => {
      const rows = c.querySelectorAll('.set-row');
      return rows.length >= 2 && [...rows].every(r => r.dataset.unit === 'reps');
    });
    return c ? c.id.slice(3) : null;
  };
  window.__rows = (id) => [...document.querySelectorAll(`#sl-${id} .set-row`)];
  window.__tapLog = (row) => row.querySelector('.set-btn').click();
  window.__tapDel = (row) => row.querySelector('.set-del').click();
  window.__tapAdd = (id) => document.querySelector(`#sl-${id} .set-act`).click();
  window.__logged = (row) => /logged|pr-set/.test(row.querySelector('.set-btn').className);
  window.__complete = (id) => !!document.getElementById('ec-' + id)?.classList.contains('completed');
  window.__focus = () => ONEOFF_FOCUSES[0];
  // log all, re-render, + Set, delete the added row
  window.__addDelAfterRerender = (id, rerender) => {
    if (!id) return { id };
    __rows(id).forEach(__tapLog);
    const loggedBefore = __rows(id).filter(__logged).length;
    rerender();
    if (!document.getElementById('ec-' + id)) return { id, missingAfterRerender: true };
    __tapAdd(id);
    const rows = __rows(id);
    __tapDel(rows[rows.length - 1]);
    return { id, loggedBefore, visiblyLogged: __rows(id).filter(__logged).length, complete: __complete(id) };
  };
  window.__staleAfterRerender = (sel) => {
    const ids = [...document.querySelectorAll(sel)].map(c => c.id.slice(3));
    const complete = ids.filter(__complete);
    const held = ids.filter(id => Object.prototype.hasOwnProperty.call(loggedSetsMap, id)
      && __rows(id).every(r => !__logged(r)));
    return { cards: ids.length, complete, held };
  };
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

    const r1 = await page.evaluate(() => {
      __fresh();
      return __addDelAfterRerender(__pick('#trackerView .ex-card, .ex-card'), () => renderTracker());
    });
    check('[R1] weekly card: log all, re-render, + Set, delete it -> the card is NOT complete with 0 rows logged',
      r1.id && r1.loggedBefore >= 2 && r1.visiblyLogged === 0 && r1.complete === false, JSON.stringify(r1));

    const r2 = await page.evaluate(() => {
      __fresh();
      renderOneOff(__focus());
      return __addDelAfterRerender(__pick('#oneoffDay .ex-card'), () => renderOneOff(__focus()));
    });
    check('[R2] one-off card: log all, re-render, + Set, delete it -> the card is NOT complete with 0 rows logged',
      r2.id && r2.id.startsWith('oneoff-') && r2.loggedBefore >= 2 && r2.visiblyLogged === 0 && r2.complete === false,
      JSON.stringify(r2));

    const r3 = await page.evaluate(() => {
      __fresh();
      document.querySelectorAll('.ex-card').forEach(c => {
        if (c.closest('#oneoffDay')) return;
        const id = c.id.slice(3); __rows(id).forEach(__tapLog);
      });
      renderTracker();
      return __staleAfterRerender('.ex-card:not(#oneoffDay .ex-card)');
    });
    check('[R3] right after a weekly re-render: no drawn card reads complete and loggedSetsMap holds nothing for its unlogged cards',
      r3.cards > 0 && r3.complete.length === 0 && r3.held.length === 0, JSON.stringify(r3));

    const r4 = await page.evaluate(() => {
      __fresh();
      renderOneOff(__focus());
      document.querySelectorAll('#oneoffDay .ex-card').forEach(c => __rows(c.id.slice(3)).forEach(__tapLog));
      renderOneOff(__focus());
      return __staleAfterRerender('#oneoffDay .ex-card');
    });
    check('[R4] right after a one-off re-render: no drawn card reads complete and loggedSetsMap holds nothing for its unlogged cards',
      r4.cards > 0 && r4.complete.length === 0 && r4.held.length === 0, JSON.stringify(r4));

    const r5 = await page.evaluate(() => {
      __fresh();
      const id = __pick('.ex-card'); if (!id) return { id };
      __tapLog(__rows(id)[0]);
      renderTracker();
      const row = __rows(id)[0];
      const shownBefore = __logged(row);
      __tapLog(row);
      return { id, shownBefore, loggedAfterTap: __logged(__rows(id)[0]) };
    });
    check('[R5] after a re-render, the first tap on an unlogged-looking row logs it (tick state only)',
      r5.id && r5.shownBefore === false && r5.loggedAfterTap === true, JSON.stringify(r5));

    const r6 = await page.evaluate(() => {
      __fresh();
      const wid = __pick('.ex-card'); if (!wid) return { wid };
      __tapLog(__rows(wid)[0]);
      renderOneOff(__focus());
      const weeklyKept = loggedSetsMap[wid]?.[0] === true;
      const oid = __pick('#oneoffDay .ex-card'); if (!oid) return { wid, oid };
      __tapLog(__rows(oid)[0]);
      renderTracker();
      const oneoffKept = loggedSetsMap[oid]?.[0] === true;
      return { wid, oid, weeklyKept, oneoffKept };
    });
    check('[R6] clearing is per card: a one-off render keeps weekly slots and a weekly re-render keeps one-off slots',
      r6.wid && r6.oid && r6.weeklyKept && r6.oneoffKept, JSON.stringify(r6));

    const r7 = await page.evaluate(() => {
      __fresh();
      const id = __pick('.ex-card'); if (!id) return { id };
      __rows(id).forEach(__tapLog);
      showView('dashboard'); showView('tracker');
      __tapLog(__rows(id)[0]);
      if (!__logged(__rows(id)[0])) __tapLog(__rows(id)[0]);
      const sets = (sessionSetsMap[id] || []).map(x => x.set);
      return { id, sets, unique: new Set(sets).size === sets.length };
    });
    check('[R7] after navigating away and back, re-ticking a logged set does not duplicate it in sessionSetsMap',
      r7.id && r7.unique, JSON.stringify(r7));
  } catch (e) {
    check(`harness ran without throwing (${e.message.slice(0, 160)})`, false);
  } finally {
    await browser.close();
    server.close();
  }
  console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
  process.exit(failures ? 1 : 0);
})();
