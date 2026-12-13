#!/usr/bin/env node
/**
 * dumbbell-cap-notice-smoke.mjs — BUG-206, the part that ships without a ruling.
 *
 * THE DEFECT. The user can tell the app their gym's dumbbells stop at N lb (Today's
 * Setup → "Max DB weight", read by resolveMaxDb()). That cap reaches exactly one place,
 * seedWeight(), so it bounds the STARTING load of an untrained lift and nothing else.
 * Once a lift has a working 1RM (or logged history), the card prescribes from that, and
 * a traveller with an earned 60 lb press is shown 60 lb at a 25 lb hotel gym, silently.
 *
 * WHAT THIS GATE ASSERTS. The row's Expected Behavior allows two answers: "progression
 * should yield to the equipment that physically exists, OR the UI should say plainly
 * that it cannot." Changing the prescribed number is the 1RM/load layer and waits on
 * Kerwin (options a/b/c on the row). This gate covers the second clause only: whenever a
 * dumbbell card's rendered weight is above the declared cap, the card says so, naming
 * both numbers; when it is not above the cap, or no cap is declared, it says nothing.
 *
 * It deliberately does NOT assert "no rendered load exceeds the cap". That assertion
 * was removed from control-reachability-walkthrough.mjs as non-evidence, and BUG-206's
 * prompt forbids re-adding it until the load behaviour is decided.
 *
 * Drives the real tracker render in Chromium with the Supabase SDK served as a stub
 * (no network). Exit 0 = all pass, 1 = any failure.
 */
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

// Render the tracker for a home-dumbbell program with `cap` declared and `oneRM` seeded
// as an EARNED working 1RM on every dumbbell lift of the day. Returns, per dumbbell card,
// the rendered first-set weight and the cap-notice text (null when absent).
async function renderWith(page, { cap, oneRM, equipment = 'home_dumbbells', seedAll = false }) {
  return page.evaluate(({ cap, oneRM, equipment, seedAll }) => {
    setLSScope('cap-notice-uid');
    cfg = {
      goal: 'build_muscle', days: 4, weeks: 8, sex: 'M', experience: 'intermediate',
      equipment, emphasis: 'balanced', weight: 200, targetWeight: 190,
      programSource: 'generated', startDate: null, maxDb: cap || null,
    };
    LS.set('tandem_cfg', cfg);
    LS.set('tandem_week', 1);
    sessionStorage.setItem('eq_max_db', String(cap || 0));
    currentWeek = 1;
    showView('tracker');
    renderTracker();
    const names = [...document.querySelectorAll('.ex-card')].map(c => c.dataset.curName);
    const work = {};
    for (const n of names) {
      const e = bankEntryByName(n);
      if (e && (seedAll || e.equipment === 'dumbbell') && oneRM) work[n] = { rm: oneRM, date: '2026-09-01', dir: 'earned' };
    }
    LS.set('tandem_working1rm', work);
    renderTracker();
    const out = [];
    for (const c of document.querySelectorAll('.ex-card')) {
      const n = c.dataset.curName;
      const e = bankEntryByName(n);
      // Heaviest weight the card pre-fills across its set rows (the weight cells are
      // the inputs whose id ends -w<i>; a D21 ladder can give rows different loads).
      const ws = [...c.querySelectorAll('.set-logger input')]
        .filter(i => /-w\d+$/.test(i.id) && i.value !== '').map(i => Number(i.value));
      const w = ws.length ? Math.max(...ws) : NaN;
      const note = c.querySelector('.db-cap-note');
      out.push({ name: n, dumbbell: !!(e && e.equipment === 'dumbbell'), w,
        note: note && getComputedStyle(note).display !== 'none' ? note.textContent.trim() : null });
    }
    return { cap: resolveMaxDb(), cards: out };
  }, { cap, oneRM, equipment, seedAll });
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

    // [D0] fixture integrity: the day has dumbbell cards, and the earned 1RM pushes at
    // least one ABOVE the cap. Without this every assertion below could pass on an empty set.
    const hi = await renderWith(page, { cap: 25, oneRM: 200 });
    const db = hi.cards.filter(c => c.dumbbell);
    const over = db.filter(c => Number.isFinite(c.w) && c.w > 25);
    check('[D0] fixture: cap 25 in force and >=1 dumbbell card renders above it', hi.cap === 25 && over.length > 0,
      `cap=${hi.cap}, dumbbell cards=${JSON.stringify(db.map(c => [c.name, c.w]))}`);

    // [D1] every over-cap dumbbell card tells the user, and names BOTH the cap and the
    // weight it actually rendered (so the message cannot drift from the number shown).
    const bad1 = over.filter(c => !c.note || !c.note.includes('25 lb') || !c.note.includes(`${c.w} lb`));
    check('[D1] each over-cap dumbbell card says so, naming the cap and its own rendered weight', over.length > 0 && bad1.length === 0,
      `missing/wrong: ${JSON.stringify(bad1.map(c => [c.name, c.w, c.note]))}`);

    // [D2] no false alarm: a dumbbell card at or under the cap, or a non-dumbbell card,
    // carries no notice.
    const lo = await renderWith(page, { cap: 25, oneRM: 0 });
    const bad2 = [...hi.cards, ...lo.cards].filter(c => c.note && (!c.dumbbell || !(c.w > 25)));
    check('[D2] no notice on a card at/under the cap or on a non-dumbbell card', bad2.length === 0,
      `spurious: ${JSON.stringify(bad2.map(c => [c.name, c.w, c.note]))}`);

    // [D2b] the cap is about DUMBBELLS. A full-gym day with a (possibly stale) cap and a
    // heavy 1RM on EVERY lift must notice its dumbbell cards only; barbell, machine and
    // cable cards above 25 lb carry nothing. The fixture asserts such cards exist, or
    // this half of the rule would pass on an empty set (it did, before this fixture).
    const gym = await renderWith(page, { cap: 25, oneRM: 200, equipment: 'full_gym', seedAll: true });
    const heavyOther = gym.cards.filter(c => !c.dumbbell && Number.isFinite(c.w) && c.w > 25);
    const bad2b = gym.cards.filter(c => c.note && !c.dumbbell);
    check('[D2b] full gym: heavy non-dumbbell cards (>=1 present) carry no notice', heavyOther.length > 0 && bad2b.length === 0,
      `heavy non-dumbbell=${heavyOther.length}, spurious: ${JSON.stringify(bad2b.map(c => [c.name, c.w, c.note]))}`);

    // [D3] no declared cap → no notice anywhere, however heavy the prescription.
    const none = await renderWith(page, { cap: 0, oneRM: 200 });
    const bad3 = none.cards.filter(c => c.note);
    check('[D3] no notice when no cap is declared', none.cap === 0 && bad3.length === 0,
      `cap=${none.cap}, spurious: ${JSON.stringify(bad3.map(c => [c.name, c.w, c.note]))}`);
  } finally {
    await browser.close();
    server.close();
  }
  console.log(failures ? `\n${failures} FAILURE(S)` : '\nALL PASS');
  process.exit(failures ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
