#!/usr/bin/env node
/**
 * stale-build-reload-smoke.mjs — an open app picks up a new deploy, but never at a moment
 * where reloading could lose something.
 *
 * Found 2026-12-02 (BUG-255 follow-up): the name fix was live at 18:12Z, yet Kerwin's phone
 * sent the old upsert at 18:54Z, because a home-screen app keeps the page it opened with.
 * Kerwin asked for a reload check ("Please", 2026-12-02).
 *
 * Runs the REAL checkForNewBuild() / staleBuildReloadIsSafe() block from the WORKING-TREE
 * tandem.html in node:vm, stamped the way netlify.toml stamps the deployed page.
 *   R1  a newer live build reloads when the user is idle on Home
 *   R2  the same build does not reload
 *   R3  a workout in progress (tandem_session_start_time) defers the reload
 *   R4  an open sheet defers it;  R5 a focused field defers it
 *   R6  the workout tracker and onboarding views defer it; Log and You allow it
 *   R7  an unstamped page (local file, dev build) never fetches
 *   R8  an unreachable or unreadable live page never reloads
 *   R9  the build command stamps EVERY __COMMIT_REF__ (sed /g), so APP_BUILD is stamped
 *   R11 look-around mode (in-memory program) defers it
 *   R12 a running cloud request defers it;  R13 so does a save in the last 30s
 *   R14 the Supabase client really sends its requests through the counter, and the counter settles
 *   R10 the check runs on return to the app (visibilitychange) and on an interval
 */
import vm from 'node:vm';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = dirname(dirname(fileURLToPath(import.meta.url)));
const html = readFileSync(process.env.STALE_BUILD_HTML || join(root, 'tandem.html'), 'utf8');   // working tree, on purpose
const toml = readFileSync(join(root, 'netlify.toml'), 'utf8');
const fails = [];
const ok = (label, cond, detail = '') => { if (!cond) fails.push(`${label}${detail ? ` — ${detail}` : ''}`); };

const start = html.indexOf("const APP_BUILD = '__COMMIT_REF__';");
const end = html.indexOf('setInterval(checkForNewBuild, STALE_BUILD_CHECK_MS);');
ok('the stale-build block exists (APP_BUILD placeholder through its interval)', start >= 0 && end > start);
const block = start >= 0 && end > start ? html.slice(start, end + 'setInterval(checkForNewBuild, STALE_BUILD_CHECK_MS);'.length) : '';

const STAMP = 'aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa';
const NEWER = 'bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb';
async function run({ stamped = true, live = NEWER, session = null, modal = false, focus = null, view = 'dashboard', fetchOk = true, fetchThrows = false, anon = false, inFlight = 0, lastSaveAgo = 1e9 } = {}) {
  const calls = { reload: 0, fetch: 0, listeners: [], intervals: 0 };
  const ctx = {
    isAnon: () => anon, cloudInFlight: inFlight, cloudLastSaveAt: Date.now() - lastSaveAgo,
    LSraw: { get: (k) => (k === 'tandem_session_start_time' ? session : null) },
    document: {
      visibilityState: 'visible',
      activeElement: focus ? { tagName: focus } : { tagName: 'BODY' },
      querySelector: (sel) => sel === '.modal-overlay.open' ? (modal ? {} : null) : sel === '.view.active' ? { id: `view-${view}` } : null,
      addEventListener: (ev) => calls.listeners.push(ev),
    },
    location: { reload: () => { calls.reload++; } },
    fetch: async () => { calls.fetch++; if (fetchThrows) throw new Error('offline');
      return { ok: fetchOk, text: async () => `<script src="programs.js?v=${live}"></script>` }; },
    setInterval: () => { calls.intervals++; },
    Date,
  };
  vm.createContext(ctx);
  const src = stamped ? block.replace(/__COMMIT_REF__/g, STAMP) : block;
  vm.runInContext(`${src}\nthis.__check = checkForNewBuild;`, ctx);
  const result = await ctx.__check();
  return { result, ...calls };
}

if (block) {
  let r = await run();
  ok('R1 a newer live build reloads when idle on Home', r.reload === 1 && r.result === 'reloaded', JSON.stringify(r));
  r = await run({ live: STAMP });
  ok('R2 the same build does not reload', r.reload === 0 && r.result === 'current', JSON.stringify(r));
  r = await run({ session: String(Date.now()) });
  ok('R3 a workout in progress defers the reload', r.reload === 0 && r.result === 'deferred', JSON.stringify(r));
  r = await run({ modal: true });
  ok('R4 an open sheet defers the reload', r.reload === 0 && r.result === 'deferred', JSON.stringify(r));
  r = await run({ focus: 'INPUT' });
  ok('R5 a focused field defers the reload', r.reload === 0 && r.result === 'deferred', JSON.stringify(r));
  for (const v of ['tracker', 'onboard', 'auth']) {
    r = await run({ view: v });
    ok(`R6 the ${v} view defers the reload`, r.reload === 0 && r.result === 'deferred', JSON.stringify(r));
  }
  for (const v of ['log', 'you']) {
    r = await run({ view: v });
    ok(`R6 the ${v} view allows the reload`, r.reload === 1, JSON.stringify(r));
  }
  r = await run({ anon: true });
  ok('R11 look-around mode defers the reload', r.reload === 0 && r.result === 'deferred', JSON.stringify(r));
  r = await run({ inFlight: 1 });
  ok('R12 a running cloud request defers the reload', r.reload === 0 && r.result === 'deferred', JSON.stringify(r));
  r = await run({ lastSaveAgo: 5000 });
  ok('R13 a save 5s ago defers the reload', r.reload === 0 && r.result === 'deferred', JSON.stringify(r));
  r = await run({ stamped: false });
  ok('R7 an unstamped page never fetches', r.fetch === 0 && r.reload === 0 && r.result === 'unstamped', JSON.stringify(r));
  r = await run({ fetchOk: false });
  ok('R8 a failed live fetch never reloads', r.reload === 0, JSON.stringify(r));
  r = await run({ fetchThrows: true });
  ok('R8 an unreachable live page never reloads', r.reload === 0, JSON.stringify(r));
  r = await run({ live: 'not-a-sha' });
  ok('R8 a live page with no readable stamp never reloads', r.reload === 0, JSON.stringify(r));
  ok('R10 the check is wired to visibilitychange and an interval', r.listeners.includes('visibilitychange') && r.intervals === 1, JSON.stringify({ listeners: r.listeners, intervals: r.intervals }));
}
{
  // Drives the REAL @supabase/supabase-js client built by tandem.html's own createClient line.
  const { createClient } = await import('@supabase/supabase-js');
  const s = html.indexOf('let cloudInFlight = 0;');
  const e = html.indexOf('\n', html.indexOf('const sb = supabase.createClient('));
  ok('R14 the request counter and client are locatable', s >= 0 && e > s);
  let release; const gate = new Promise((res) => { release = res; });
  const ctx = { supabase: { createClient: (u, k, o = {}) => createClient(u, k, { ...o, auth: { persistSession: false, autoRefreshToken: false },
      realtime: { transport: class {} } }) },   // CI's Node has no native WebSocket and the client throws without one; never connected here
    SUPABASE_URL: 'https://x.invalid', SUPABASE_ANON_KEY: 'k', Date, AbortSignal,
    fetch: async () => { await gate; return new Response('[]', { status: 200, headers: { 'content-type': 'application/json' } }); } };
  vm.createContext(ctx);
  vm.runInContext(`${s >= 0 ? html.slice(s, e) : ''}\nthis.__sb = sb; this.__n = () => cloudInFlight; this.__t = () => cloudLastSaveAt;`, ctx);
  const read = ctx.__sb.from('sets').select('id').then((x) => x);
  await new Promise((res) => setTimeout(res, 50));
  ok('R14 a read counts as running but not as a save', ctx.__n() === 1 && ctx.__t() === 0, `${ctx.__n()} ${ctx.__t()}`);
  const write = ctx.__sb.from('sets').insert({ a: 1 }).then((x) => x);
  await new Promise((res) => setTimeout(res, 50));
  ok('R14 a save counts as running and is timestamped', ctx.__n() === 2 && ctx.__t() > 0, `${ctx.__n()} ${ctx.__t()}`);
  release(); await Promise.all([read, write]);
  await new Promise((res) => setTimeout(res, 20));
  ok('R14 the counter returns to zero', ctx.__n() === 0, String(ctx.__n()));
}
ok('R9 the build command stamps every __COMMIT_REF__ (sed /g), so APP_BUILD is stamped', /sed -i [^\n]*s\/__COMMIT_REF__\/[^\n]*\/g/.test(toml.replace(/\\"/g, '"')));

if (fails.length) {
  for (const f of fails) console.error(`✗ ${f}`);
  console.error(`FAIL stale-build-reload-smoke: ${fails.length} check(s)`);
  process.exit(1);
}
console.log('✓ an open app reloads onto a newer live build only when idle on Home, Log or You; a workout in progress, an open sheet, a focused field, the tracker, onboarding and sign-in, look-around mode and a save in flight all defer it; unstamped or unreachable pages never reload');
