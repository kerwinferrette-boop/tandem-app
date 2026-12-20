#!/usr/bin/env node
/**
 * add-set-index-smoke.mjs — BUG-300.
 *
 * THE DEFECT. addSet() numbered the new row from loggedSetsMap[id].length. That array
 * only grows as far as the highest row LOGGED so far (logSet pads it up to the index it
 * logs), not as far as the rows on the card. So "+ Set" on a 4-row card with only row 0
 * logged created a row with index 1: the same element ids as the existing S2 row.
 * Every handler on the new row looks its cells up with document.getElementById, which
 * returns the FIRST element with an id, so the new row's check button logged S2's
 * weight instead of the weight typed into the new row.
 *
 * WHAT THIS GATE ASSERTS, per scenario, on the first weighted weekly-tracker card with
 * at least 3 rows, after tapping the card's real "+ Set" control:
 *   [Ax-ids]   every element id inside the card's set list is unique;
 *   [Ax-log]   typing a weight into the ADDED row and tapping that row's own check
 *              button records exactly that weight (sessionSetsMap's newest entry) and
 *              marks that row's button, and no other row's button changes state.
 * Scenarios (the axis is "which rows are logged, or gone, when + Set is tapped"):
 *   A1 nothing logged; A2 only row 0 logged; A3 every row logged (the case the old code
 *   already got right, kept so the fix cannot break it); A4 the middle row deleted
 *   first (so the card's indices have a gap); A5 + Set tapped twice after logging row 0.
 * NOT covered: the bodyweight and timed row modes (same addSet path, different cell
 * markup), and the one-off day (same addSet, different card ids).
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
const PORT = 22800 + Math.floor(Math.random() * 400) /* inside the 10081-32767 band, see scripts/test-port-range-smoke.mjs */;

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
  // Fresh weekly tracker, nothing logged. Returns the id of the first weighted card
  // with >= 3 rows, or null.
  window.__fresh = () => {
    setLSScope('add-set-uid');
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
  window.__ids = (id) => [...document.querySelectorAll(`#sl-${id} [id]`)].map(e => e.id);
  window.__btnStates = (id) => __rows(id).map(r => r.querySelector('.set-btn').className);
  window.__tapLog = (row) => row.querySelector('.set-btn').click();
  window.__tapAdd = (id) => document.querySelector(`#sl-${id} .set-act`).click();
};

async function scenario(page, tag, prep, addTimes = 1) {
  const res = await page.evaluate(({ prep, addTimes }) => {
    const id = __fresh();
    if (!id) return { id: null };
    const before = __rows(id).length;
    if (prep === 'log0') __tapLog(__rows(id)[0]);
    if (prep === 'logAll') __rows(id).forEach(r => __tapLog(r));
    if (prep === 'delMid') {
      const mid = __rows(id)[1];
      mid.querySelector('.set-del').click();
    }
    for (let k = 0; k < addTimes; k++) __tapAdd(id);
    const ids = __ids(id);
    const dup = ids.filter((x, i) => ids.indexOf(x) !== i);
    // Log the added (last) row with a weight nobody prescribed.
    const rows = __rows(id);
    const added = rows[rows.length - 1];
    const wIn = added.querySelector('input[id$="-w' + added.id.split('-').pop() + '"]') || added.querySelector('.set-input');
    wIn.value = '77';
    const statesBefore = __btnStates(id);
    const nBefore = (sessionSetsMap[id] || []).length;
    __tapLog(added);
    const statesAfter = __btnStates(id);
    const log = sessionSetsMap[id] || [];
    const changed = statesAfter.map((s, i) => s !== statesBefore[i] ? i : -1).filter(i => i >= 0);
    return {
      id, before, after: rows.length, dup,
      newEntries: log.length - nBefore, lastW: log.length ? log[log.length - 1].w : null,
      changed, lastIdx: rows.length - 1,
      addedLogged: /logged|pr-set/.test(added.querySelector('.set-btn').className),
    };
  }, { prep, addTimes });
  check(`[${tag}-fixture] a weighted card with >=3 rows exists and + Set added ${addTimes} row(s)`,
    res.id && res.before >= 3 && res.after === res.before + addTimes - (prep === 'delMid' ? 1 : 0),
    JSON.stringify(res));
  check(`[${tag}-ids] every id in the card's set list is unique after + Set`, res.id && res.dup.length === 0,
    `duplicate ids: ${JSON.stringify(res.dup)}`);
  check(`[${tag}-log] the added row's check logs ITS weight (77) and only its own button changes`,
    res.id && res.newEntries === 1 && res.lastW === 77 && res.addedLogged
      && res.changed.length === 1 && res.changed[0] === res.lastIdx,
    `newEntries=${res.newEntries} lastW=${res.lastW} addedLogged=${res.addedLogged} changedRows=${JSON.stringify(res.changed)} lastIdx=${res.lastIdx}`);
}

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
    await scenario(page, 'A1', 'none');
    await scenario(page, 'A2', 'log0');
    await scenario(page, 'A3', 'logAll');
    await scenario(page, 'A4', 'delMid');
    await scenario(page, 'A5', 'log0', 2);
  } catch (e) {
    check(`harness ran without throwing (${e.message.slice(0, 160)})`, false);
  } finally {
    await browser.close();
    server.close();
  }
  console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
  process.exit(failures ? 1 : 0);
})();
