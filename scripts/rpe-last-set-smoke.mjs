#!/usr/bin/env node
/**
 * rpe-last-set-smoke.mjs — BUG-174.
 *
 * KERWIN'S RULING (Decision Queue rpe_optional_or_prompted, 2026-09-28): prompt for RPE
 * ONCE PER EXERCISE, ON THE LAST SET ONLY; RPE stays skippable.
 *
 * MECHANISM UNDER TEST. refreshRpeAsk(id) puts .rpe-ask on the FINAL row's picker of a
 * card when every other row is logged and the final row is neither logged nor rated. It
 * fires BEFORE the final set is logged because logSet() reads the picker once and inserts
 * the set at that moment — a rating asked for after the tap would never reach `sets`.
 * Unrated pickers on non-final rows recede (CSS opacity); every picker stays usable.
 *
 * WHAT THIS GATE ASSERTS (real app in Chromium, Supabase SDK stubbed, no network):
 *   [R0] the picker markup: first option '' then exactly Object.keys(RPE_ANCHORS);
 *        readSetRpe() is null for '' and the number for every anchored value.
 *   [R1] fresh card (>=3 rows): no picker is promoted; non-final unrated pickers render
 *        at opacity < 1, the final one at 1.
 *   [R2] logging the first row only: still no promotion.
 *   [R3] logging every row but the last: ONLY the final picker is promoted — for 1-, 3-
 *        and 5-row cards (rows deleted / added to reach each count).
 *   [R4] rating the final picker clears the promotion; logging the set then stores that
 *        number on the final set and null on every earlier set (no back-fill).
 *   [R5] skipping: logging the final set unrated still logs it, stores rpe null, and
 *        clears the promotion (never blocks).
 *   [R6] + Set on a fully logged card promotes the new final row.
 *   [R7] a one-off card: log all but the last row -> the final picker is promoted.
 * NOT covered: the cloud insert payload (the stub swallows it; logSet reads the same
 * readSetRpe() for both sessionSetsMap and the insert, which [R4] exercises through
 * sessionSetsMap only); journal-entry RPE (.j-rpe, a separate control).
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
    setLSScope('rpe-last-set-uid');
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
    const card = [...document.querySelectorAll('.workout-view.active .ex-card, .ex-card')].find(c => {
      const rows = c.querySelectorAll('.set-row');
      return rows.length >= 3 && [...rows].every(r => r.dataset.unit === 'reps') && c.offsetParent !== null;
    }) || [...document.querySelectorAll('.ex-card')].find(c => c.querySelectorAll('.set-row').length >= 3);
    return card ? card.id.slice(3) : null;
  };
  window.__oneoff = () => {
    __fresh();
    renderOneOff(ONEOFF_FOCUSES[0]);
    const c = [...document.querySelectorAll('#oneoffDay .ex-card')]
      .find(c => c.querySelectorAll('.set-row').length >= 3);
    return c ? c.id.slice(3) : null;
  };
  window.__rows = (id) => [...document.querySelectorAll(`#sl-${id} .set-row`)];
  window.__pick = (row) => row.querySelector('.set-rpe');
  window.__tapLog = (row) => row.querySelector('.set-btn').click();
  window.__tapDel = (row) => row.querySelector('.set-del').click();
  window.__tapAdd = (id) => document.querySelector(`#sl-${id} .set-act`).click();
  window.__logged = (row) => /logged|pr-set/.test(row.querySelector('.set-btn').className);
  window.__asked = (id) => __rows(id).map(r => __pick(r).classList.contains('rpe-ask'));
  window.__rate = (row, v) => { const p = __pick(row); p.value = String(v); p.dispatchEvent(new Event('change')); };
  // Bring a fresh card to n rows (delete from the end, or + Set).
  window.__toRows = (id, n) => {
    while (__rows(id).length > n) {
      const rows = __rows(id); const last = rows[rows.length - 1];
      const del = last.querySelector('.set-del');
      if (del.style.display === 'none') del.style.display = 'inline';
      __tapDel(last);
    }
    while (__rows(id).length < n) __tapAdd(id);
    return __rows(id).length;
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

    const r0 = await page.evaluate(() => {
      const id = __fresh(); if (!id) return { id };
      const p = __pick(__rows(id)[0]);
      const opts = [...p.options].map(o => o.value);
      const keys = Object.keys(RPE_ANCHORS);
      const reads = {};
      p.value = ''; reads.blank = readSetRpe(id, 0);
      for (const k of keys) { p.value = k; reads[k] = readSetRpe(id, 0); }
      p.value = '';
      return { id, opts, keys, reads };
    });
    check('[R0] picker options are "" then exactly the RPE_ANCHORS keys; readSetRpe is null for blank and the number for each anchor',
      r0.id && r0.opts[0] === '' && JSON.stringify(r0.opts.slice(1)) === JSON.stringify(r0.keys)
        && r0.reads.blank === null && r0.keys.every(k => r0.reads[k] === Number(k)), JSON.stringify(r0));

    const r1 = await page.evaluate(() => {
      const id = __fresh(); if (!id) return { id };
      const rows = __rows(id);
      const op = rows.map(r => Number(getComputedStyle(__pick(r)).opacity));
      return { id, n: rows.length, asked: __asked(id), op };
    });
    check('[R1] fresh card: no picker promoted; non-final unrated pickers recede (opacity < 1), the final one does not',
      r1.id && r1.n >= 3 && r1.asked.every(a => !a) && r1.op.slice(0, -1).every(o => o < 1) && r1.op[r1.n - 1] === 1,
      JSON.stringify(r1));

    const r2 = await page.evaluate(() => {
      const id = __fresh(); if (!id) return { id };
      __tapLog(__rows(id)[0]);
      return { id, asked: __asked(id) };
    });
    check('[R2] logging only the first row of a multi-row card promotes nothing',
      r2.id && r2.asked.every(a => !a), JSON.stringify(r2));

    for (const n of [1, 3, 5]) {
      const r3 = await page.evaluate((n) => {
        const id = __fresh(); if (!id) return { id };
        const got = __toRows(id, n);
        const before = __asked(id);
        __rows(id).slice(0, -1).forEach(__tapLog);
        return { id, got, before, asked: __asked(id) };
      }, n);
      const want = Array.from({ length: n }, (_, i) => i === n - 1);
      check(`[R3-${n}] ${n}-row card: once every row but the last is logged, ONLY the final picker is promoted`,
        r3.id && r3.got === n && JSON.stringify(r3.asked) === JSON.stringify(want)
          && (n === 1 || r3.before.every(a => !a)), JSON.stringify(r3));
    }

    const r4 = await page.evaluate(() => {
      const id = __fresh(); if (!id) return { id };
      const rows = __rows(id);
      rows.slice(0, -1).forEach(__tapLog);
      const last = rows[rows.length - 1];
      __rate(last, 8);
      const askedAfterRate = __asked(id);
      __tapLog(last);
      return { id, askedAfterRate, rpes: sessionSetsMap[id].map(s => s.rpe) };
    });
    check('[R4] rating the final picker clears the request; the final set stores that rating and every earlier set stays null',
      r4.id && r4.askedAfterRate.every(a => !a) && r4.rpes[r4.rpes.length - 1] === 8
        && r4.rpes.slice(0, -1).every(v => v === null), JSON.stringify(r4));

    const r5 = await page.evaluate(() => {
      const id = __fresh(); if (!id) return { id };
      const rows = __rows(id);
      rows.forEach(__tapLog);
      return { id, allLogged: __rows(id).every(__logged), asked: __asked(id), rpes: sessionSetsMap[id].map(s => s.rpe) };
    });
    check('[R5] skipping the rating: the final set still logs, stores null, and the request clears',
      r5.id && r5.allLogged && r5.asked.every(a => !a) && r5.rpes.every(v => v === null), JSON.stringify(r5));

    const r6 = await page.evaluate(() => {
      const id = __fresh(); if (!id) return { id };
      __rows(id).forEach(__tapLog);
      __tapAdd(id);
      return { id, asked: __asked(id) };
    });
    check('[R6] + Set on a fully logged card promotes the new final row only',
      r6.id && r6.asked[r6.asked.length - 1] === true && r6.asked.slice(0, -1).every(a => !a), JSON.stringify(r6));

    const r7 = await page.evaluate(() => {
      const id = __oneoff(); if (!id) return { id };
      __rows(id).slice(0, -1).forEach(__tapLog);
      return { id, asked: __asked(id) };
    });
    check('[R7] one-off card: once every row but the last is logged, only the final picker is promoted',
      r7.id && r7.id.startsWith('oneoff-') && r7.asked[r7.asked.length - 1] === true
        && r7.asked.slice(0, -1).every(a => !a), JSON.stringify(r7));
  } catch (e) {
    check(`harness ran without throwing (${e.message.slice(0, 160)})`, false);
  } finally {
    await browser.close();
    server.close();
  }
  console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
  process.exit(failures ? 1 : 0);
})();
