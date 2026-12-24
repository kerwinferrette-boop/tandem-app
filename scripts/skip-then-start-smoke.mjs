#!/usr/bin/env node
/**
 * skip-then-start-smoke.mjs — BUG-261 guard. Static + vm, no browser, so it runs anywhere.
 *
 * The defect (VERIFIED in prod, 2026-11-15): skipAhead() wrote a session_type='skipped'
 * row for today, and the next Start tap failed 23505 on the one-program-row-per-day index,
 * which only exempted one-offs. Kerwin's ruling: "A skipped day should not count as a
 * workout that day. It should count as me skipping it" — keep the skip, free the slot.
 *
 * Runs the REAL startOrResumeSession() / claimTodaysProgramRow() from tandem.html against a
 * fake workout_sessions table that ENFORCES the unique index, under both the pre-0026 and
 * the 0026 predicate, plus the REAL history functions the program queue reads.
 *
 *   [T1] new index: skip, then Start -> a real session is minted for today, the skip row
 *        is untouched and still 'skipped'.
 *   [T2] a stored pointer to the skipped row is never resumed into.
 *   [T3] old index: skip, then Start -> no conversion of the skip, and the user is told
 *        why (userMessage), not "try again".
 *   [T4] an OPEN real row for today with no local pointer -> 23505 resumes into it, no
 *        second row.
 *   [T5] an 'abandoned' row (server sweep) is reopened and resumed, not duplicated.
 *   [T6] a COMPLETED program row today -> userMessage says it is already finished.
 *   [T7] startWorkoutTimer() surfaces e.userMessage.
 *   [H1] local history: a skip and a real workout on the same day + day key keep separate
 *        keys, and the real one counts (the old union let completed:false uncount it).
 *   [H2] an open cloud twin hydrated mid-workout cannot uncount the finished local row.
 *   [H3] a cloud row the server completed later (auto-finish / hand repair) PROMOTES the
 *        stale local completed:false copy, and the queue advances.
 *   [Q1]-[Q6] BUG-262: Skip ahead forfeits the slot it skipped (and only that one): the queue
 *        and week move on, a stale or duplicate skip moves nothing, a skip is never volume.
 *   [M1] migrations/0026 frees the slot for 'skipped' and still exempts one-offs.
 *   [M2] migrations/0027 sweeps from the LAST SET, closes zero-set rows without credit,
 *        excludes one-offs and skips, revokes client EXECUTE, and is scheduled.
 *   [M3] NO migration file anywhere under migrations/ (recursively) defines
 *        workout_sessions_user_date_program_key with a predicate that EXEMPTS 'abandoned' from
 *        the index, whatever its name or order — and at least one definition must be found, or [M3] fails closed. [M1] pins
 *        0026's FILE only, so a later migration re-creating the index with 'abandoned' exempted
 *        would leave [M1] green. Not "judge the last definition": migrations/ holds
 *        un-numbered files, so filename order is not apply order. The predicate is judged by
 *        meaning (only `<> 'v'`, `not in (...)` and Postgres's own `<> ALL (ARRAY[...])` are
 *        understood; anything else fails closed as "cannot verify"), not by whether the word
 *        'abandoned' appears. Literals compare case-sensitively, as Postgres does. Comments are
 *        stripped outside '...', E'...', "..." and $tag$ quoting; block comments nest, as in
 *        Postgres. Known limits, not caught here: a migration that DROPS the index and never
 *        re-creates it; one that RENAMES another index to this name (ALTER INDEX ... RENAME
 *        TO); and DDL assembled at run time (EXECUTE format(...) / string concatenation),
 *        whose text never contains the full statement. Forms the lexer does not model fail
 *        closed for the whole file instead: standard_conforming_strings, a non-ASCII
 *        dollar-quote tag, U&"..." identifiers, and a CONSTRAINT carrying the index's name.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(join(root, 'tandem.html'), 'utf8');
const fails = [];
const check = (id, ok, msg) => { console.log(`${ok ? 'ok  ' : 'FAIL'} ${id} ${msg}`); if (!ok) fails.push(id); };
const grab = (name, re) => { const m = html.match(re); if (!m) throw new Error(`could not locate ${name} in tandem.html`); return m[0]; };

const src = [
  grab('ONEOFF_SESSION_TYPE', /const ONEOFF_SESSION_TYPE = '[^']*';/),
  grab('VOID_SESSION_TYPES', /const VOID_SESSION_TYPES = [^\n]*\nfunction isVoidSessionType[^\n]*/),
  grab('localDateStr', /function localDateStr\([\s\S]*?\n\}/),
  grab('startOrResumeSession', /async function startOrResumeSession\(\) \{[\s\S]*?\n\}/),
  grab('claimTodaysProgramRow', /async function claimTodaysProgramRow\([\s\S]*?\n\}/),
  'const WORKOUT_IDLE_MS = 0; const workoutDraft = () => null;', // no workout left open here: unfinished-workout-smoke.mjs owns that
  grab('startWorkoutTimer', /async function startWorkoutTimer\(\) \{[\s\S]*?\n\}/),
  grab('isProgramHistoryRow', /function isProgramHistoryRow\([\s\S]*?\n\}/),
  grab('isVoidHistoryRow', /function isVoidHistoryRow\([\s\S]*?\n\}/),
  grab('isBeforeProgramStart', /function isBeforeProgramStart\([\s\S]*?\n\}/),
  grab('isFromBeforeCurrentProgram', /function isFromBeforeCurrentProgram\([\s\S]*?\n\}/),
  grab('completedSessionCount', /function completedSessionCount\(\) \{[\s\S]*?\n\}/),
  grab('programQueuePosition', /function programQueuePosition\(\) \{[\s\S]*?\n\}/),
  grab('deriveProgramWeek', /function deriveProgramWeek\(\) \{[\s\S]*?\n\}/),
  grab('nextProgramDayKey', /function nextProgramDayKey\(\) \{[\s\S]*?\n\}/),
  grab('_historyDateKey', /function _historyDateKey\([\s\S]*?\n\}/),
  grab('_historyRowKey', /function _historyRowKey\([\s\S]*?\n\}/),
  grab('_historySortKey', /function _historySortKey\([\s\S]*?\n\}/),
  grab('_historyIsMidnightTwin', /const HISTORY_TWIN_MAX_MS[\s\S]*?function _historyIsMidnightTwin\([\s\S]*?\n\}/),
  grab('dedupeLocalHistory', /function dedupeLocalHistory\([\s\S]*?\n\}/),
  grab('historyDisplayDate', /function historyDisplayDate\([\s\S]*?\n\}/),
  grab('exercisesFromCloudSets', /function exercisesFromCloudSets\([\s\S]*?\n\}/),
  grab('historyExLabel', /function historyExLabel\([\s\S]*?\n\}/),
  grab('historyRowFromCloudSession', /function historyRowFromCloudSession\([\s\S]*?\n\}/),
  grab('mergeCloudSessionsIntoHistory', /function mergeCloudSessionsIntoHistory\([\s\S]*?\n\}/),
].join('\n');

const UID = 'u-1';

// A workout_sessions table that enforces the partial unique index the way Postgres does.
function makeDb(exempt) {
  const rows = [];
  let n = 0;
  const occupies = (r) => r.session_type == null || !exempt.includes(r.session_type);
  const clash = (cand) => occupies(cand) && rows.some(r => r !== cand && occupies(r)
    && r.user_id === cand.user_id && r.session_date === cand.session_date);
  function q() {
    const f = []; let op = 'select', payload = null, orderDesc = false;
    const match = () => rows.filter(r => f.every(fn => fn(r)));
    const run = () => {
      if (op === 'insert') {
        const row = { id: 'row-' + (++n), session_type: 'strength', created_at: new Date(Date.now() + n).toISOString(), ...payload };
        if (clash(row)) return { data: null, error: { code: '23505', message: 'duplicate key value violates unique constraint "workout_sessions_user_date_program_key"' } };
        rows.push(row); return { data: { id: row.id }, error: null };
      }
      if (op === 'update') {
        for (const r of match()) { const before = { ...r }; Object.assign(r, payload);
          if (clash(r)) { Object.assign(r, before); return { data: null, error: { code: '23505' } }; } }
        return { data: null, error: null };
      }
      let out = match().slice().sort((a, b) => a.created_at < b.created_at ? -1 : 1);
      if (orderDesc) out.reverse();
      return { data: out, error: null };
    };
    const c = {
      select: () => c, limit: () => c,
      eq: (k, v) => { f.push(r => r[k] === v); return c; },
      neq: (k, v) => { f.push(r => r[k] !== v); return c; },
      order: (k, o) => { orderDesc = o && o.ascending === false; return c; },
      insert: (p) => { op = 'insert'; payload = p; return c; },
      update: (p) => { op = 'update'; payload = p; return c; },
      single: () => Promise.resolve(run()),
      maybeSingle: () => { const r = run(); return Promise.resolve({ data: (r.data || [])[0] || null, error: r.error }); },
      then: (res, rej) => Promise.resolve(run()).then(res, rej),
    };
    return c;
  }
  return { rows, sb: { from: () => q() } };
}

function ctxFor(db) {
  const ls = new Map(), store = { tandem_history: [] };
  const ctx = {
    console: { log() {}, warn() {}, error() {} }, Date, Math, JSON, Promise, Error, Object, Array, Number, String, Set, Map, isNaN,
    sb: db ? db.sb : null, currentUser: { id: UID }, cfg: { goal: 'build_muscle', weeks: 8, days: 4, startDate: null },
    currentWeek: 1, currentDay: 'day3', getPhase: () => ({ name: 'Accumulation' }),
    LSraw: { get: k => ls.has(k) ? ls.get(k) : null, set: (k, v) => ls.set(k, v), del: k => ls.delete(k) },
    LS: { get: k => store[k] ?? null, set: (k, v) => { store[k] = v; }, del: k => { delete store[k]; } },
    toasts: [], renderSessionTimer() {}, document: { getElementById: () => null },
  };
  ctx.showToast = (m) => ctx.toasts.push(m);
  vm.createContext(ctx);
  vm.runInContext(src, ctx);
  return ctx;
}
const today = (ctx) => vm.runInContext('localDateStr()', ctx);
const OLD = ['oneoff'], NEW = ['oneoff', 'skipped'];
const skipRow = (d) => ({ user_id: UID, session_date: d, day_type: 'day2', completed: false, session_type: 'skipped' });

(async () => {
  { // [T1] [T2]
    const db = makeDb(NEW); const ctx = ctxFor(db); const d = today(ctx);
    db.rows.push({ id: 'skip-1', created_at: '2026-11-15T18:47:33Z', ...skipRow(d) });
    ctx.LSraw.set('tandem_active_session_id', 'skip-1');
    let id = null, err = null;
    try { id = await ctx.startOrResumeSession(); } catch (e) { err = e; }
    const real = db.rows.filter(r => r.session_type !== 'skipped');
    check('[T1]', !err && real.length === 1 && real[0].session_date === d && db.rows.find(r => r.id === 'skip-1').session_type === 'skipped',
      `skip then Start mints a real session and keeps the skip (err=${err && (err.message || err.code)}, real rows=${real.length})`);
    check('[T2]', id && id !== 'skip-1', `never resumes into the skipped row (resumed id=${id})`);
  }
  { // [T3]
    const db = makeDb(OLD); const ctx = ctxFor(db); const d = today(ctx);
    db.rows.push({ id: 'skip-1', created_at: '2026-11-15T18:47:33Z', ...skipRow(d) });
    let err = null; try { await ctx.startOrResumeSession(); } catch (e) { err = e; }
    check('[T3]', err && /skip/i.test(err.userMessage || '') && db.rows.length === 1 && db.rows[0].session_type === 'skipped',
      `old index: the skip is not converted and the user is told why (msg="${err && err.userMessage}")`);
  }
  { // [T4]
    const db = makeDb(NEW); const ctx = ctxFor(db); const d = today(ctx);
    db.rows.push({ id: 'open-1', user_id: UID, session_date: d, completed: false, session_type: 'strength', created_at: '2026-11-15T10:00:00Z' });
    let id = null, err = null; try { id = await ctx.startOrResumeSession(); } catch (e) { err = e; }
    check('[T4]', !err && id === 'open-1' && db.rows.length === 1 && ctx.LSraw.get('tandem_active_session_id') === 'open-1',
      `23505 on an open real row resumes it, no duplicate (id=${id}, rows=${db.rows.length})`);
  }
  { // [T5]
    const db = makeDb(NEW); const ctx = ctxFor(db); const d = today(ctx);
    db.rows.push({ id: 'ab-1', user_id: UID, session_date: d, completed: false, session_type: 'abandoned', created_at: '2026-11-15T08:00:00Z' });
    let id = null, err = null; try { id = await ctx.startOrResumeSession(); } catch (e) { err = e; }
    check('[T5]', !err && id === 'ab-1' && db.rows.length === 1 && db.rows[0].session_type === 'strength',
      `an abandoned row is reopened and resumed, not duplicated (id=${id}, type=${db.rows[0].session_type})`);
  }
  { // [T6]
    const db = makeDb(NEW); const ctx = ctxFor(db); const d = today(ctx);
    db.rows.push({ id: 'done-1', user_id: UID, session_date: d, completed: true, session_type: 'strength', created_at: '2026-11-15T08:00:00Z' });
    let err = null; try { await ctx.startOrResumeSession(); } catch (e) { err = e; }
    check('[T6]', err && /already finished/i.test(err.userMessage || '') && db.rows.length === 1,
      `a completed day says so instead of "try again" (msg="${err && err.userMessage}")`);
  }
  { // [T7]
    const db = makeDb(OLD); const ctx = ctxFor(db); const d = today(ctx);
    db.rows.push({ id: 'skip-1', created_at: '2026-11-15T18:47:33Z', ...skipRow(d) });
    await ctx.startWorkoutTimer();
    check('[T7]', ctx.toasts.length === 1 && /skip/i.test(ctx.toasts[0]), `Start shows the specific reason (toast="${ctx.toasts[0]}")`);
  }

  { // [H1] skip + real workout, same day and day key
    const ctx = ctxFor(null);
    const hist = [
      { id: 1700000002000, session_date: '2026-11-15', day: 'day2', exercises: { a: [{ set: 1, w: 100, r: 5 }] } },
      { id: 1700000001000, session_date: '2026-11-15', day: 'day2', completed: false, skipped: true, exercises: {} },
    ];
    const out = ctx.dedupeLocalHistory(hist);
    ctx.LS.set('tandem_history', out);
    const count = ctx.completedSessionCount();
    check('[H1]', out.length === 2 && count === 1, `skip and workout keep separate keys; the workout counts (rows=${out.length}, counted=${count})`);
  }
  { // [H2] open cloud twin hydrated mid-workout vs the finished local row
    const ctx = ctxFor(null);
    const hist = [
      { id: 1700000009000, session_date: '2026-11-05', day: 'day2', exercises: { a: [{ set: 1, w: 100, r: 5 }] } },
      { id: 'c213', session_date: '2026-11-05', day_type: 'day2', day: 'day2', completed: false, session_type: 'strength', exercises: { a: [{ set: 1, w: 100, r: 5 }] } },
    ];
    const out = ctx.dedupeLocalHistory(hist);
    ctx.LS.set('tandem_history', out);
    check('[H2]', out.length === 1 && ctx.completedSessionCount() === 1, `an open twin cannot uncount a finished session (rows=${out.length}, counted=${ctx.completedSessionCount()})`);
  }
  { // [H3] the server finished it later; the local copy was hydrated while still open
    const ctx = ctxFor(null);
    const local = [
      { id: 'acc1', session_date: '2026-11-04', day_type: 'day1', day: 'day1', completed: true, session_type: 'strength' },
      { id: 'c213', session_date: '2026-11-05', day_type: 'day2', day: 'day2', completed: false, session_type: 'strength' },
    ];
    const cloud = [
      { id: 'acc1', session_date: '2026-11-04', day_type: 'day1', completed: true, session_type: 'strength', created_at: '2026-11-05T05:33:28Z' },
      { id: 'c213', session_date: '2026-11-05', day_type: 'day2', completed: true, total_volume_lbs: 26160, session_type: 'strength', created_at: '2026-11-06T03:44:26Z' },
    ];
    ctx.LS.set('tandem_history', local);
    const before = ctx.nextProgramDayKey();
    const merged = ctx.mergeCloudSessionsIntoHistory(local, cloud, {});
    ctx.LS.set('tandem_history', merged);
    check('[H3]', before === 'day2' && ctx.nextProgramDayKey() === 'day3',
      `a server-side completion reaches the queue (before=${before}, after=${ctx.nextProgramDayKey()})`);
  }

  { // [Q1]-[Q6] BUG-262: "Skip ahead" forfeits the served slot
    const ctx = ctxFor(null);
    const run = (days, hist) => { ctx.cfg.days = days; ctx.LS.set('tandem_history', hist);
      return { next: ctx.nextProgramDayKey(), week: ctx.deriveProgramWeek(), done: ctx.completedSessionCount() }; };
    const done = (date, day, id) => ({ id, session_date: date, day, exercises: { a: [{ set: 1, w: 100, r: 5 }] } });
    const skip = (date, day, id) => ({ id, session_date: date, day, completed: false, skipped: true, exercises: {} });
    let r = run(4, [done('2026-11-01', 'day1', 1000), skip('2026-11-02', 'day2', 2000)]);
    check('[Q1]', r.next === 'day3' && r.done === 1, `skipping the served day moves the queue on (next=${r.next}, completed=${r.done})`);
    r = run(5, [done('2026-11-04', 'day1', 1000), done('2026-11-05', 'day2', 2000), skip('2026-11-15', 'day2', 3000)]);
    const stale = r.next;
    r = run(5, [done('2026-11-04', 'day1', 1000), done('2026-11-05', 'day2', 2000), skip('2026-11-15', 'day2', 3000), done('2026-11-15', 'day3', 4000)]);
    check('[Q2]', stale === 'day3' && r.next === 'day4', `a skip of an already-done day forfeits nothing (Kerwin's 2026-11-15 case: before day3=${stale}, after=${r.next})`);
    r = run(4, [done('2026-11-01', 'day1', 1000), skip('2026-11-02', 'day2', 2000),
      { id: 'cloud-skip', session_date: '2026-11-02', day_type: 'day2', day: 'day2', completed: false, session_type: 'skipped', created_at: '2026-11-02T18:00:00Z' }]);
    check('[Q3]', r.next === 'day3', `a duplicate skip row moves the queue once (next=${r.next})`);
    check('[Q4]', r.done === 1, `a skip never counts as a completed session (completed=${r.done})`);
    r = run(4, [done('2026-11-01', 'day1', 1), done('2026-11-02', 'day2', 2), done('2026-11-03', 'day3', 3), skip('2026-11-04', 'day4', 4)]);
    check('[Q5]', r.next === 'day1' && r.week === 2, `skipping the week's last workout starts the next week (next=${r.next}, week=${r.week})`);
    r = run(4, [done('2026-11-01', 'day1', 1)]);
    check('[Q6]', r.next === 'day2', `a missed day with no skip is still delayed, not dropped (next=${r.next})`);
  }

  { // [M1] [M2]
    const m26 = readFileSync(join(root, 'migrations', '0026_bug261_skipped_frees_program_slot.sql'), 'utf8').replace(/--.*$/gm, '');
    check('[M1]', /create unique index workout_sessions_user_date_program_key[\s\S]*session_type not in \('oneoff', 'skipped'\)/i.test(m26),
      '0026 frees the program slot for skipped rows and still exempts one-offs');
    const m27 = readFileSync(join(root, 'migrations', '0027_bug261_auto_finish_stale_sessions.sql'), 'utf8').replace(/--.*$/gm, '');
    const ok = /interval '6 hours'/.test(m27)
      && /having max\(s\.created_at\) < now\(\) - p_idle/.test(m27)          // clock runs from the LAST SET
      && /set session_type = 'abandoned'[\s\S]*not exists \(select 1 from public\.sets/.test(m27) // zero sets: closed
      && !/'abandoned'[\s\S]{0,80}completed\s*=\s*true/.test(m27)             // ...never credited
      && (m27.match(/not in \('oneoff', 'skipped', 'abandoned'\)/g) || []).length === 2
      && /revoke all on function public\.auto_finish_stale_sessions[\s\S]*from anon, authenticated/.test(m27)
      && /cron\.schedule\(\s*'tandem-auto-finish-stale-sessions'/.test(m27);
    check('[M2]', ok, '0027 credits from the last set, closes zero-set rows uncredited, skips one-offs/skips, revokes client EXECUTE, is scheduled');
  }

  { // [M3] — BUG-261: 'abandoned' must KEEP the program slot (its 23505 is what triggers the
    // reopen in claimTodaysProgramRow()). Read every .sql file under migrations/ (recursively),
    // strip comments outside string literals, find every CREATE [UNIQUE] INDEX [CONCURRENTLY]
    // [IF NOT EXISTS] [public.]workout_sessions_user_date_program_key statement, and judge its
    // WHERE predicate by meaning (abandonedExemptBy below) — never by whether a word appears.
    const migDir = join(root, 'migrations');
    const files = readdirSync(migDir, { recursive: true }).map(String).filter(f => /\.sql$/i.test(f)).sort();
    // Comment stripper that follows Postgres's lexer (with standard_conforming_strings on, the
    // default; files that change it fail closed below) for these quoting and comment forms: '...' literals ('' escapes), E'...' literals (backslash escapes
    // too), "..." quoted identifiers ("" escapes — a policy name like "Users can't edit" must
    // not flip the quote parity), $tag$...$tag$ bodies (tag = optional ASCII identifier, digits
    // allowed after the first character; a non-ASCII tag fails closed below), -- line comments, and NESTED /* */ block comments. A '--' or '/*' inside a string therefore neither cuts a
    // predicate nor swallows a definition.
    const stripSqlComments = (src) => {
      let out = '', i = 0;
      while (i < src.length) {
        const c = src[i], n = src[i + 1];
        if (c === "'") {
          const eStr = /[eE]/.test(src[i - 1] || '') && !/[A-Za-z0-9_$]/.test(src[i - 2] || '');
          let j = i + 1;
          while (j < src.length) {
            if (eStr && src[j] === '\\') j += 2;
            else if (src[j] === "'" && src[j + 1] === "'") j += 2;
            else if (src[j] === "'") break;
            else j++;
          }
          out += src.slice(i, j + 1); i = j + 1; continue;
        }
        if (c === '"') {
          let j = i + 1;
          while (j < src.length) { if (src[j] === '"' && src[j + 1] === '"') j += 2; else if (src[j] === '"') break; else j++; }
          out += src.slice(i, j + 1); i = j + 1; continue;
        }
        if (c === '$' && !/[A-Za-z0-9_]/.test(src[i - 1] || '')) {
          const t = src.slice(i).match(/^\$(?:[A-Za-z_][A-Za-z0-9_]*)?\$/);
          if (t) { const e = src.indexOf(t[0], i + t[0].length); const stop = e < 0 ? src.length : e + t[0].length; out += src.slice(i, stop); i = stop; continue; }
        }
        if (c === '-' && n === '-') { while (i < src.length && src[i] !== '\n') i++; continue; }
        if (c === '/' && n === '*') {
          let depth = 1; i += 2;
          while (i < src.length && depth > 0) {
            if (src[i] === '/' && src[i + 1] === '*') { depth++; i += 2; }
            else if (src[i] === '*' && src[i + 1] === '/') { depth--; i += 2; }
            else i++;
          }
          out += ' '; continue;
        }
        out += c; i++;
      }
      return out;
    };
    const defRe = /create\s+(?:unique\s+)?index\s+(?:concurrently\s+)?(?:if\s+not\s+exists\s+)?(?:"?public"?\s*\.\s*)?"?workout_sessions_user_date_program_key"?\b[^;]*/gi;
    const defs = [], offenders = [], unverifiable = [];
    // Decide from the predicate's MEANING, not from whether the word appears. Three shapes are
    // understood: `session_type <> 'v'` (or !=), `session_type not in ('a', ...)`, and
    // Postgres's own `session_type <> ALL (ARRAY['a', ...])` (or != ALL), each with optional
    // ::text casts and parens. Any other predicate (an allowlist such as `in ('strength', ...)`,
    // an AND/OR, a function call, a varchar-cast array) cannot be shown to keep 'abandoned'
    // indexed, so it fails closed as "cannot verify" instead of passing.
    const abandonedExemptBy = (stmt) => {
      const w = stmt.match(/\bwhere\b([\s\S]*)$/i);
      if (!w) return null; // no predicate: every row is indexed, so 'abandoned' keeps the slot
      // Normalise keywords and layout only; literal CONTENTS keep their case.
      const pred = w[1].replace(/::\s*text\b/gi, '').replace(/[()\s]+/g, ' ').trim()
        .replace(/'[^']*'|[^']+/g, seg => seg.startsWith("'") ? seg : seg.toLowerCase());
      const lits = (txt) => [...txt.matchAll(/'([^']*)'/g)].map(x => x[1]);
      const ne = pred.match(/^"?session_type"? (?:<>|!=) ('[^']*')$/);
      // A comma is REQUIRED between items: `'aband' 'oned'` on two lines is ONE literal to
      // Postgres (adjacent-literal continuation), so it must not parse as two values.
      const nin = pred.match(/^"?session_type"? not in ('[^']*'(?: ?, ?'[^']*')*)$/);
      const nall = pred.match(/^"?session_type"? (?:<>|!=) all array ?\[ ?('[^']*'(?: ?, ?'[^']*')*) ?\] ?$/);
      const excluded = ne ? lits(ne[1]) : nin ? lits(nin[1]) : nall ? lits(nall[1]) : null;
      if (!excluded) return { cannotVerify: true, msg: `unrecognised predicate "${pred}"` };
      return excluded.includes('abandoned') ? { cannotVerify: false, msg: `predicate excludes 'abandoned': "${pred}"` } : null;
    };
    // Forms the stripper and defRe deliberately do NOT model. Any file using one cannot be
    // read reliably, so it fails closed as "cannot verify" rather than risking a false pass:
    // standard_conforming_strings (turns backslash into an escape in plain '...'); a dollar tag
    // starting with a non-ASCII letter (Postgres allows it, the stripper's tag regex does not);
    // U&"..." identifiers (an escaped index name defRe cannot see); and a CONSTRAINT carrying
    // the index's name (an exclusion/unique constraint builds an index of that name).
    const unmodelled = (raw, stripped) =>
      /standard_conforming_strings/i.test(raw) ? 'sets standard_conforming_strings'
      : /(^|[^A-Za-z0-9_])\$[^\x00-\x7F]/.test(raw) ? 'non-ASCII dollar-quote tag'
      : /\bU&"/i.test(raw) ? 'U&"..." identifier'
      : /\bconstraint\s+(?:"?public"?\s*\.\s*)?"?workout_sessions_user_date_program_key\b/i.test(stripped) ? 'a CONSTRAINT named like the index'
      : null;
    for (const f of files) {
      const raw = readFileSync(join(migDir, f), 'utf8');
      const sql = stripSqlComments(raw);
      const um = unmodelled(raw, sql);
      if (um) unverifiable.push(`${f} (${um})`);
      for (const m of sql.matchAll(defRe)) {
        defs.push(f);
        const why = abandonedExemptBy(m[0]);
        if (why) (why.cannotVerify ? unverifiable : offenders).push(`${f} (${why.msg})`);
      }
    }
    check('[M3]', defs.length > 0 && offenders.length === 0 && unverifiable.length === 0,
      defs.length === 0
        ? `no definition of workout_sessions_user_date_program_key found in ${files.length} migration files — failing closed`
        : offenders.length
          ? `'abandoned' is exempted from the program-slot index by: ${offenders.join(', ')} — this reintroduces the unstartable session claimTodaysProgramRow() exists to prevent`
          : unverifiable.length
            ? `cannot verify that 'abandoned' stays in the program-slot index: ${unverifiable.join(', ')} — teach [M3] this predicate shape or rewrite it as <> / not in / <> ALL (ARRAY[...])`
            : `${defs.length} definition(s) of the program-slot index across ${files.length} files (${[...new Set(defs)].join(', ')}); none exempts 'abandoned'`);
  }

  if (fails.length) { console.log(`\nBUG-261 skip-then-start smoke FAILED: ${fails.join(' ')}`); process.exit(1); }
  console.log('\nBUG-261 skip-then-start smoke: all assertions hold');
})().catch(e => { console.error(e); process.exit(1); });
