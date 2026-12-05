#!/usr/bin/env node
/**
 * session-resume-lookup-error-smoke.mjs — BUG-260 guard.
 *
 * startOrResumeSession() resumes a stored open workout_sessions row. It used to do
 * `const { data } = await ...maybeSingle()` and DISCARD `error`, so a transient network
 * error on a VALID open session was read as "no such session": the local pointer was
 * deleted and a second empty row minted, orphaning the first and any sets on it.
 * A lookup ERROR is "unknown", not "absent".
 *
 * Asserts (Playwright, Supabase SDK served as a stub, working-tree tandem.html):
 *   [S1] baseline  — Start with no stored id mints exactly 1 row.
 *   [S2] stale id  — a stored id the server answers "no row" for STILL mints one new row
 *                    (the documented [C11] behaviour must survive the fix).
 *   [S3] lookup ERROR on a valid open session mints NOTHING and keeps the stored id.
 *   [S4] ...and the user is told (toast), not silently left with a dead Start button.
 *   [S5] the error path reaches the logSet caller too: startOrResumeSession() rejects.
 *   [S6] a deterministic 22P02 (malformed stored id) is stale by construction: mints one new row,
 *        clears the bad pointer (council 2026-11-15 — fail closed only for UNKNOWN errors).
 *   [S7] RLS 42501 stays unknown: no mint, id kept.
 * BUG-285: every count/absence read waits for QUIESCENCE first (no workout_sessions call in
 * flight, no pending setTimeout; fail closed after 10 s), THEN the 500 ms settle. Stricter than
 * 804e4eb: a mint deferred by setTimeout past the settle now fails the assertion of the branch
 * that scheduled it, instead of passing or leaking into a later branch's count. Error-branch
 * reads now happen after the toast's 3.5 s hide timer: one measured run went 4.9 s -> 12.5 s.
 * Harness lifted from the BUG-258 diagnostic (branch claude/keen-lovelace-nrql2r, 863cd43).
 * BUG-286: quiescence also waits on setInterval: after the action under test, the session clock
 * must have ticked once and every OTHER new interval must have been cleared (an interval still
 * running fails the read closed by timeout). Success-branch reads move up to ~1 s LATER (never
 * earlier, SC-73). Stricter: a mint made by an interval that clears itself within the quiescence
 * window fails the branch that scheduled it, on any tick; one that keeps running fails closed.
 * BUG-293: [S8] RUN-LEVEL BACKSTOP. reset() clears window.__ins per branch, so a mint landing after
 * the LAST branch's read, or from a scheduler no register watches, was invisible. __insTotal counts
 * every insert for the whole run; after [S6] (its session clock still alive) and after [S7] the
 * harness waits a TAIL = longest setTimeout/setInterval period created since the first action
 * (read live each run; 3500 ms on 2026-12-05, the toast hide timer) + stub slack + the 500 ms
 * settle, then asserts total == 1+1+1 = 3. A period above TAIL_CAP_MS (30 s) fails closed.
 * [S8] is a backstop: it says THAT an extra insert happened, not which branch made it. The tail is
 * sized from timer periods, so an rAF/idle/MessageChannel chain is caught only when it lands
 * inside the tail window. BUG-293 is NARROWED by this (in-window late mints), not closed.
 * MEASURED 2026-12-05 in scratch copies of tandem.html (each also run against the pre-change smoke,
 * which exits 0 on all four, and against this smoke with [S8] ablated, also exit 0 on all four):
 * [S8] is the only failing assertion for a requestAnimationFrame-chained mint 5000 ms after the
 * [S7] catch, a requestIdleCallback-chained mint 7500 ms after it, and a mint on the session clock's
 * 2nd and 4th interval ticks in [S6]. Runtime 16.4 s -> 23.2 s (two 4.0 s tails).
 * STILL NOT COVERED, measured (exit 0): a mint later than the tail window, e.g. a rAF chain at
 * 12000 ms or the session clock's 8th tick; a clock-tick mint in [S1]/[S2] (reset() -> renderTracker()
 * clears that clock before its 2nd tick, so it never fires inside this harness); and a mint riding a
 * timer created before the first action (the boot-time 10-minute build-check interval is excluded
 * from the tail length on purpose).
 * SRL_STUB_DELAY_MS=<ms> makes every
 * workout_sessions maybeSingle()/single() resolve that late (default 0 = unchanged), so a call
 * can be observed in flight; the __inflight register was proven red with it (see the commit).
 */
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';
import { blankToast, waitForToast } from './lib/toast-wait.mjs';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORT = 22400 + Math.floor(Math.random() * 400);
// BUG-286: optional slow stub for the in-flight proof. Every wait below scales with it, so a
// slower stub can only make reads later, never turn a wait into a false timeout.
const STUB_DELAY_MS = Math.max(0, Number(process.env.SRL_STUB_DELAY_MS || 0) || 0);
const SLACK_MS = 3 * STUB_DELAY_MS;

// workout_sessions is a REAL stub (records inserts, answers the resume lookup from
// window.__open, can be told to fail); every other table is a resolving no-op.
const SUPABASE_STUB = `
  window.__ins = [];            // every workout_sessions insert row (cleared per branch by reset)
  // BUG-293: RUN-LEVEL BACKSTOP. __insTotal counts every workout_sessions insert for the whole run
  // and reset() never clears it; __maxPeriod is the longest setTimeout/setInterval period the run
  // created. After the last branch the harness waits a tail (__maxPeriod + settle) and asserts
  // [S8] __insTotal === the per-branch expected sum. A late mint from a scheduler no register
  // watches (requestAnimationFrame, requestIdleCallback, MessageChannel, an untracked call) shows
  // up in the total even when it lands after the last branch's read or in no branch at all.
  window.__insTotal = 0;
  window.__maxPeriod = 0;
  // Only timers created at or after the first action mark count: the app's boot-time 10-minute
  // build-check interval (checkForNewBuild) is registered before any start and would otherwise
  // set every tail to 10 min (measured 2026-12-05 with a temporary 30 s clamp in a draft: 30.5 s per
  // tail). A mint riding a timer created BEFORE the first action is therefore not covered by the
  // tail length.
  window.__ivMark = Infinity;
  window.__open = {};           // id -> {id, notes}: sessions the "cloud" considers open
  window.__lookupError = false; // resume lookup answers {data:null, error}
  window.__insertError = false; // insert answers {error}
  window.__delay = 0;           // BUG-286: ms before each workout_sessions maybeSingle/single resolves
  let n = 0;
  // BUG-285: QUIESCENCE REGISTERS. A gate that asserts a count or an absence must read only
  // once the start under test can do nothing more. Two ways it could still act after the
  // terminal signal: (a) a stub call still in flight whose continuation mints, and (b) a
  // setTimeout already scheduled (e.g. a mint deferred past the toast). __inflight counts
  // (a); __timers holds (b) as id -> delay. This stub runs before the app script, so every
  // app setTimeout passes through the wrapper. setInterval has its own register below (BUG-286).
  // MEASURED 2026-11-29: the TIMER register is the one that catches a deferred mint (late-mint
  // mutations at 50/700/1500 ms all turn [S3]/[S5]/[S7] red; removing the timer condition lets
  // the 1500 ms mint past [S3]).
  // MEASURED 2026-12-03 (BUG-286): the IN-FLIGHT register catches a mint chained on two delayed
  // lookups. With SRL_STUB_DELAY_MS=3000, [S3] is red with it and green (the mint escapes [S3])
  // with only the __inflight condition removed. At the default delay 0 nothing is ever in flight,
  // so in the standing run this register is a fail-closed precondition, proven but idle.
  window.__inflight = 0;
  const track = (p) => { window.__inflight++; return p.finally(() => { window.__inflight--; }); };
  window.__timers = new Map();
  const _st = window.setTimeout.bind(window), _ct = window.clearTimeout.bind(window);
  window.setTimeout = function (fn, ms, ...args) {
    const id = _st(function () { window.__timers.delete(id); return typeof fn === 'function' ? fn.apply(this, args) : (0, eval)(String(fn)); }, ms);
    window.__timers.set(id, ms || 0);
    if (performance.now() >= window.__ivMark) window.__maxPeriod = Math.max(window.__maxPeriod, Number(ms) || 0);
    return id;
  };
  window.clearTimeout = function (id) { window.__timers.delete(id); return _ct(id); };
  // BUG-286: INTERVAL REGISTER. The session clock (the app's _sessionTimerInterval) ticks forever,
  // so "no interval pending" is the wrong condition for it. Rule, for every interval registered at
  // or after window.__ivMark (set by the harness just before the action under test):
  //   - the live session clock must have FIRED at least once. That covers a mint on its FIRST tick
  //     only: a mint on the clock's 2nd+ tick is NOT covered by THIS register (verifier 2,
  //     2026-12-03: exit 0), and neither is a requestAnimationFrame/requestIdleCallback chain. Both
  //     are caught, within the tail window, by the run-level [S8] total below (BUG-293);
  //   - ANY OTHER interval must have been CLEARED. "Fired once" is not enough: the independent
  //     verifier (2026-12-03) proved a mint on the 2nd/3rd/5th tick escaped that rule entirely.
  // An interval that never clears therefore fails the read closed (timeout), never passes it.
  // Intervals registered before the mark are ignored.
  window.__intervals = new Map();   // id -> { ms, at, fired }
  const _si = window.setInterval.bind(window), _ci = window.clearInterval.bind(window);
  window.setInterval = function (fn, ms, ...args) {
    const rec = { ms: ms || 0, at: performance.now(), fired: 0 };
    const id = _si(function () { rec.fired++; return typeof fn === 'function' ? fn.apply(this, args) : (0, eval)(String(fn)); }, ms);
    window.__intervals.set(id, rec);
    if (performance.now() >= window.__ivMark) window.__maxPeriod = Math.max(window.__maxPeriod, Number(ms) || 0);
    return id;
  };
  window.clearInterval = function (id) { window.__intervals.delete(id); return _ci(id); };
  window.__undrainedIntervals = () => {
    const clock = (typeof _sessionTimerInterval !== 'undefined') ? _sessionTimerInterval : null;
    return [...window.__intervals.entries()]
      .filter(([id, r]) => r.at >= window.__ivMark && (id === clock ? r.fired === 0 : true))
      .map(([id, r]) => ({ ms: r.ms, fired: r.fired, clock: id === clock }));
  };
  // BUG-286: optional slow stub. The delay runs on the UNWRAPPED setTimeout on purpose: it must be
  // visible ONLY to __inflight, so a mutation that chains a mint on a delayed lookup proves that
  // register on its own (the timer register cannot see it).
  const later = (v) => window.__delay > 0 ? new Promise(r => _st(() => r(v), window.__delay)) : Promise.resolve(v);
  function autoMock() {
    return new Proxy(function(){}, {
      get: (t, p) => (p === 'then' ? undefined : autoMock()),
      apply: () => Promise.resolve({ data: { session: null, subscription: { unsubscribe(){} } }, error: null }),
    });
  }
  function generic() {
    const res = { data: [], error: null };
    const c = { select: () => c, eq: () => c, neq: () => c, in: () => c, order: () => c, limit: () => c,
      gte: () => c, lte: () => c,
      single: () => Promise.resolve({ data: null, error: null }),
      maybeSingle: () => Promise.resolve({ data: null, error: null }),
      insert: () => Promise.resolve({ error: null }), upsert: () => Promise.resolve({ error: null }),
      update: () => c, delete: () => c, then: (r) => Promise.resolve(r(res)) };
    return c;
  }
  function sessions() {
    let mode = null, eqId = null;
    const c = {
      select: () => c,
      eq: (k, v) => { if (k === 'id') eqId = v; return c; },
      maybeSingle: () => track(later(window.__lookupError
        ? { data: null, error: (typeof window.__lookupError === 'object' ? window.__lookupError : { message: 'network blip' }) }
        : { data: window.__open[eqId] || null, error: null })),
      insert: (row) => { mode = 'insert'; window.__ins.push(row); window.__insTotal++; c._row = row; return c; },
      single: () => {
        if (window.__insertError) return track(later({ data: null, error: { message: 'insert refused' } }));
        const id = 'sess-' + (++n); window.__open[id] = { id, notes: null };
        return track(later({ data: { id }, error: null }));
      },
      update: () => c, then: (r) => Promise.resolve(r({ data: [], error: null })),
    };
    return c;
  }
  window.supabase = { createClient: () => new Proxy(function(){}, {
    get: (t, p) => p === 'then' ? undefined : p === 'from' ? (tbl) => tbl === 'workout_sessions' ? sessions() : generic() : autoMock()[p],
    apply: () => Promise.resolve({ data: { session: null }, error: null }),
  }) };
`;

function startServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const reqPath = req.url === '/' ? '/tandem.html' : req.url.split('?')[0];
      const filePath = path.join(ROOT, reqPath);
      if (!filePath.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
      const body = await readFile(filePath);   // WORKING-TREE copy, never git show
      const ext = path.extname(filePath);
      res.writeHead(200, { 'Content-Type': ext === '.js' ? 'application/javascript' : ext === '.html' ? 'text/html' : 'application/octet-stream' });
      res.end(body);
    } catch { res.writeHead(404); res.end('not found'); }
  });
  return new Promise(r => server.listen(PORT, () => r(server)));
}

async function boot(page) {
  await page.route('**/supabase.min.js', r => r.fulfill({ contentType: 'application/javascript', body: SUPABASE_STUB }));
  await page.goto(`http://localhost:${PORT}/tandem.html`);
  await page.waitForFunction(() => typeof window.setLSScope === 'function', { timeout: 15000 });
  return page.evaluate((delay) => {
    setLSScope('bug260-uid');
    window.__delay = delay;
    currentUser = { id: 'bug260-uid' };       // signed in, so the cloud branch runs
    cfg = { goal: 'build_muscle', days: 4, weeks: 8, sex: 'M', experience: 'intermediate',
      equipment: 'full_gym', emphasis: 'balanced', weight: 200, targetWeight: 190,
      programSource: 'generated', startDate: null };
    LS.set('tandem_cfg', cfg); LS.set('tandem_week', 1); currentWeek = 1;
    showView('tracker'); renderTracker();
    return { exCards: document.querySelectorAll('.ex-card').length, day: currentDay,
      startBtn: !!document.querySelector('#sessionTimerRow .session-timer-start') };
  }, STUB_DELAY_MS);
}

const reset = (page) => page.evaluate(() => {
  window.__ins.length = 0; window.__open = {}; window.__lookupError = false; window.__insertError = false;
  LSraw.del('tandem_active_session_id'); LSraw.del('tandem_session_start_time');
  renderTracker();
});
// BUG-284: no fixed sleep after the tap. Every branch waits on a POSITIVE signal that the
// start under test has FINISHED before any state is read, so a slow run can neither fail
// falsely (a mint not landed yet) nor pass vacuously (a "nothing happened" read too early).
// BUG-286: mark the interval register immediately before the action under test.
const markIntervals = (page) => page.evaluate(() => { window.__ivMark = performance.now(); });
const tapStart = async (page) => { await markIntervals(page); await page.click('#sessionTimerRow .session-timer-start'); };
// After the terminal signal, hold a settle window before reading. A signal proves the start
// REACHED its end; it cannot prove nothing happens after it (a late second insert, or a mint
// that lands just after the error toast — the independent verifier proved a 50 ms-late mint
// slipped past a read taken at the signal). Every read is therefore strictly later than the
// old click+300 ms read, so no timing case is weaker than before.
const SETTLE_MS = 500;
// BUG-285: before the settle, wait until the start is QUIESCENT — no workout_sessions call in
// flight and no pending setTimeout — and fail closed if it never gets there. The settle is kept
// AFTER quiescence, so every read is still no earlier than before this change (SC-73). This is
// what catches a mint deferred past the 500 ms window: its timer is pending, so the read waits.
const QUIESCE_MS = 10000 + SLACK_MS;
const quiesce = async (page) => {
  try {
    await page.waitForFunction(() => window.__inflight === 0 && window.__timers.size === 0 && window.__undrainedIntervals().length === 0, null, { polling: 'raf', timeout: QUIESCE_MS });
  } catch (e) {
    if (!(e && e.name === 'TimeoutError')) throw e;
    const st = await page.evaluate(() => ({ inflight: window.__inflight, timers: [...window.__timers.values()], intervals: window.__undrainedIntervals() }));
    throw new Error(`BUG-285: start never went quiescent within ${QUIESCE_MS} ms (inflight=${st.inflight}, pending setTimeout delays=${JSON.stringify(st.timers)}, live setInterval after the mark (non-clock, or clock not yet ticked)=${JSON.stringify(st.intervals)}) — state not read`);
  }
};
const settle = async (page) => { await quiesce(page); await page.waitForTimeout(SETTLE_MS); };
// BUG-293: TAIL. Waits one full longest-period-seen (plus the stub delay slack) and the settle,
// with no condition on any register, so it is mechanism-independent. It only ever ADDS wall time
// after a read that has already happened; no read moves earlier (SC-73). It runs twice: after
// [S6], while that branch's session clock is still alive (reset() -> renderTracker() clears the
// clock, so a clock-tick mint from S1/S2 never fires inside this harness at all; S6's clock is
// the only one the run can observe), and after [S7], the last branch.
// Capped at TAIL_CAP_MS and FAILS CLOSED above it (pre-ship council 2026-12-05, 3/3): an app change
// that creates a long timer after the first action must turn the gate red with the period named,
// never silently stretch CI (doctrine.yml sets no job timeout and verify.mjs no exec timeout).
const TAIL_CAP_MS = 30000;
const tail = async (page) => {
  const maxPeriod = await page.evaluate(() => window.__maxPeriod);
  if (maxPeriod > TAIL_CAP_MS) throw new Error(`BUG-293: a timer of ${maxPeriod} ms was created after the first action, longer than the ${TAIL_CAP_MS} ms tail cap — raise TAIL_CAP_MS with a reason, or exclude that timer like the boot-time build check; run-level total not read`);
  const ms = maxPeriod + SLACK_MS + SETTLE_MS;
  await page.waitForTimeout(ms);
  return ms;
};
// Success branches show no toast (the start path toasts only in its catch), so their
// terminal signal is the stored pointer becoming a stub-minted id ('sess-N').
const waitForMint = async (page, timeout = 5000 + SLACK_MS) => {
  try {
    await page.waitForFunction(() => /^sess-\d+$/.test(LSraw.get('tandem_active_session_id') || ''), null, { timeout });
  } catch (e) {
    if (!(e && e.name === 'TimeoutError')) throw e;
    const key = await page.evaluate(() => LSraw.get('tandem_active_session_id'));
    throw new Error(`BUG-284: start never finished minting within ${timeout} ms (key=${key}) — state not read`);
  }
};

(async () => {
  const server = await startServer();
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const fails = [];
  const check = (id, ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${id} ${msg}`); if (!ok) fails.push(id); };
  try {
    const b = await boot(page);
    if (!b.startBtn || !b.exCards) { console.log('FIXTURE BROKEN — assertions would be vacuous'); process.exit(2); }
    if (STUB_DELAY_MS) console.log(`(BUG-286: stub delay ${STUB_DELAY_MS} ms on every workout_sessions maybeSingle/single)`);

    await reset(page); await tapStart(page); await waitForMint(page); await settle(page);
    const base = await page.evaluate(() => ({ ins: window.__ins.length, key: LSraw.get('tandem_active_session_id') }));
    check('[S1]', base.ins === 1 && !!base.key, `baseline mints exactly one row (inserts=${base.ins})`);

    await reset(page);
    await page.evaluate(() => { LSraw.set('tandem_active_session_id', 'ghost-id'); renderTracker(); });
    await tapStart(page); await waitForMint(page); await settle(page);
    const stale = await page.evaluate(() => ({ ins: window.__ins.length, key: LSraw.get('tandem_active_session_id') }));
    check('[S2]', stale.ins === 1 && stale.key && stale.key !== 'ghost-id', `stale id (server says no row) still mints one new row (inserts=${stale.ins}, key=${stale.key})`);

    await reset(page);
    await page.evaluate(() => { window.__open['real-open'] = { id: 'real-open', notes: null };
      LSraw.set('tandem_active_session_id', 'real-open'); window.__lookupError = true; renderTracker(); });
    // BUG-278: blank the toast first, then wait for THIS action's terminal text (fail closed),
    // instead of trusting a fixed sleep to have been long enough.
    await blankToast(page);
    await tapStart(page);
    await waitForToast(page, /could not start/i, { mode: 'throw', timeout: 5000 + SLACK_MS });
    await settle(page);
    const blip = await page.evaluate(() => ({ ins: window.__ins.length, key: LSraw.get('tandem_active_session_id'),
      toast: (document.getElementById('prToast')?.textContent || '').trim() }));
    check('[S3]', blip.ins === 0 && blip.key === 'real-open', `lookup ERROR mints nothing and keeps the stored id (inserts=${blip.ins}, key=${blip.key})`);
    check('[S4]', /could not start/i.test(blip.toast), `user is told (toast="${blip.toast}")`);

    await markIntervals(page);
    const rejected = await page.evaluate(async () => {
      try { await startOrResumeSession(); return false; } catch (e) { return true; } });
    // BUG-285 (verifier, 2026-11-29): [S5] asserts "no mint" too, so it waits for quiescence like
    // every other count read. Before this it read immediately after the direct call.
    await settle(page);
    const after = await page.evaluate(() => ({ ins: window.__ins.length, key: LSraw.get('tandem_active_session_id') }));
    check('[S5]', rejected && after.ins === 0 && after.key === 'real-open', `startOrResumeSession rejects on lookup error, no mint (rejected=${rejected}, inserts=${after.ins})`);

    await reset(page);
    await page.evaluate(() => { LSraw.set('tandem_active_session_id', 'not-a-uuid');
      window.__lookupError = { code: '22P02', message: 'invalid input syntax for type uuid' }; renderTracker(); });
    await tapStart(page); await waitForMint(page); await settle(page);
    const bad = await page.evaluate(() => ({ ins: window.__ins.length, key: LSraw.get('tandem_active_session_id') }));
    check('[S6]', bad.ins === 1 && bad.key && bad.key !== 'not-a-uuid', `22P02 malformed id self-heals: one new row, bad pointer replaced (inserts=${bad.ins}, key=${bad.key})`);
    const tail6 = await tail(page);   // BUG-293: S6's clock is alive here; see tail()

    await reset(page);
    await page.evaluate(() => { window.__open['real-open'] = { id: 'real-open', notes: null };
      LSraw.set('tandem_active_session_id', 'real-open');
      window.__lookupError = { code: '42501', message: 'permission denied' }; renderTracker(); });
    // BUG-284: [S7] asserts that nothing happened, so it must first see the start FINISH:
    // the error branch's terminal toast, waited on fail-closed exactly as [S3] does.
    await blankToast(page);
    await tapStart(page);
    await waitForToast(page, /could not start/i, { mode: 'throw', timeout: 5000 + SLACK_MS });
    await settle(page);
    const rls = await page.evaluate(() => ({ ins: window.__ins.length, key: LSraw.get('tandem_active_session_id') }));
    check('[S7]', rls.ins === 0 && rls.key === 'real-open', `RLS 42501 stays unknown: no mint, id kept (inserts=${rls.ins}, key=${rls.key})`);

    // BUG-293: [S8] run-level backstop. Expected = [S1] 1 + [S2] 1 + [S6] 1 = 3; every other branch
    // asserts 0. Any insert the per-branch reads missed, from any scheduler, makes this differ.
    const tail7 = await tail(page);
    const total = await page.evaluate(() => window.__insTotal);
    const EXPECTED_TOTAL = 1 + 1 + 1;
    check('[S8]', total === EXPECTED_TOTAL, `run-level insert total after tails (${tail6} ms after S6, ${tail7} ms after S7) equals the branches' sum (total=${total}, expected=${EXPECTED_TOTAL})`);
  } finally { await browser.close(); server.close(); }
  if (fails.length) { console.log(`\nBUG-260 smoke FAILED: ${fails.join(' ')}`); process.exit(1); }
  console.log('\nBUG-260 session-resume lookup-error smoke: all assertions hold');
})();
