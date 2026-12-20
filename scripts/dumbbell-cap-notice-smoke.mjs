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
 * Coverage, stated at the size of what runs: the weekly tracker render (home dumbbells and
 * full gym), a cap 1 lb under and exactly at a rendered weight, the session cap overriding
 * a different saved cap, one D21 ladder card on a build_muscle one-off (cap between rungs),
 * and three in-place applySwap() cases (dumbbell -> barbell, dumbbell -> dumbbell with a
 * rescaled weight, barbell -> dumbbell). The wording check is a word match: it requires the
 * "Over your dumbbell limit" lead and rejects "within"/"under"/"not over", so a rewording
 * that keeps those words but changes the meaning would pass (e.g. "Over your dumbbell
 * limit? No: ... that is fine" passed attempt 2's verifier). Plus a ladder-card swap and a
 * half-pound cap boundary. BUG-298 [D8a-e]: a Today's Setup apply (driven through the real
 * tier button, Max DB input and applySetupSelection) with a one-off day on screen, the cap
 * raised, introduced and lowered; and deleteSet() removing the heaviest added row, and
 * removing a lighter one so the weight-input ids have a gap. NOT covered, because the app
 * does not refresh the notice there: typing into a weight cell (no recompute until the next
 * swap, delete or Setup apply, which then reads the typed value), and a cap changed by cloud
 * sync rather than by a Setup apply. [D8f] pins the refresh to weighted rows, as the render is. The one-off's
 * WEIGHTS are not re-derived on a Setup apply (only the notice is); that is BUG-298's parked
 * half and BUG-206's parked load question, not asserted here.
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

// In-page helpers, installed once after boot. __scan(root) returns, per exercise card,
// its card id, current exercise, whether that is a bank dumbbell entry, the heaviest weight
// in its weight cells (inputs whose id ends -w<i>; a D21 ladder gives rows different
// loads) and the visible cap-notice text (null when hidden or absent).
const HELPERS = () => {
  window.__scan = (root = document) => [...root.querySelectorAll('.ex-card')].map(c => {
    const n = c.dataset.curName;
    const e = bankEntryByName(n);
    const ws = [...c.querySelectorAll('.set-logger input')]
      .filter(i => /-w\d+$/.test(i.id) && i.value !== '').map(i => Number(i.value));
    const note = c.querySelector('.db-cap-note');
    return { id: c.id.slice(3), name: n, dumbbell: !!(e && e.equipment === 'dumbbell'),
      w: ws.length ? Math.max(...ws) : NaN, wmin: ws.length ? Math.min(...ws) : NaN,
      note: note && getComputedStyle(note).display !== 'none' ? note.textContent.trim() : null };
  });
  window.__setup = ({ cap, cfgCap, oneRM, equipment, seedAll }) => {
    setLSScope('cap-notice-uid');
    // A one-off rendered by an earlier case stays in the DOM; clear it so a document-wide
    // __scan() sees only the weekly tracker this case renders.
    const oneoffHost = document.getElementById('oneoffDay');
    if (oneoffHost) oneoffHost.innerHTML = '';
    oneOffState.goal = null;
    cfg = {
      goal: 'build_muscle', days: 4, weeks: 8, sex: 'M', experience: 'intermediate',
      equipment, emphasis: 'balanced', weight: 200, targetWeight: 190,
      programSource: 'generated', startDate: null, maxDb: cfgCap || null,
    };
    LS.set('tandem_cfg', cfg);
    LS.set('tandem_week', 1);
    sessionStorage.setItem('eq_max_db', String(cap || 0));
    currentWeek = 1;
    showView('tracker');
    LS.set('tandem_working1rm', {});
    renderTracker();
    const work = {};
    for (const n of [...document.querySelectorAll('.ex-card')].map(c => c.dataset.curName)) {
      const e = bankEntryByName(n);
      if (e && (seedAll || e.equipment === 'dumbbell') && oneRM) work[n] = { rm: oneRM, date: '2026-09-01', dir: 'earned' };
    }
    LS.set('tandem_working1rm', work);
    renderTracker();
  };
};

// Render the weekly tracker with `cap` in this tab's session (and `cfgCap`, default the
// same, saved on cfg) and `oneRM` seeded as an EARNED working 1RM on every dumbbell lift
// (every lift with seedAll). Returns resolveMaxDb() and the scanned cards.
async function renderWith(page, { cap, cfgCap = cap, oneRM, equipment = 'home_dumbbells', seedAll = false }) {
  return page.evaluate((o) => { __setup(o); return { cap: resolveMaxDb(), cards: __scan() }; },
    { cap, cfgCap, oneRM, equipment, seedAll });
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

    // [D1w] wording: every shown notice leads with the "over" statement and does not
    // say the opposite. A word match (see the header for what it cannot see).
    const bad1w = hi.cards.filter(c => c.note && (!c.note.startsWith('Over your dumbbell limit') || /\b(within|under|not over)\b/i.test(c.note)));
    check('[D1w] each notice leads with "Over your dumbbell limit" and never says within/under/not over', over.length > 0 && bad1w.length === 0,
      `bad: ${JSON.stringify(bad1w.map(c => [c.name, c.note]))}`);

    // [D4] boundary: a cap 1 lb under a rendered weight shows the notice on those cards; a
    // cap exactly equal to it shows none (the rule is strictly "above").
    const W = over.length ? over[0].w : NaN;
    const justUnder = await renderWith(page, { cap: W - 1, oneRM: 200 });
    const atW1 = justUnder.cards.filter(c => c.dumbbell && c.w === W);
    const equal = await renderWith(page, { cap: W, oneRM: 200 });
    const atW2 = equal.cards.filter(c => c.dumbbell && c.w === W);
    check(`[D4] cap ${W - 1} lb: every ${W} lb dumbbell card notices; cap ${W} lb: none does`,
      atW1.length > 0 && atW1.every(c => c.note && c.note.includes(`${W} lb`) && c.note.includes(`${W - 1} lb`))
        && atW2.length > 0 && atW2.every(c => !c.note),
      `under=${JSON.stringify(atW1.map(c => [c.name, c.note]))} equal=${JSON.stringify(atW2.map(c => [c.name, c.note]))}`);

    // [D5] precedence: this tab's cap (25) wins over a different saved cfg.maxDb (1000), as
    // resolveMaxDb() documents; a notice keyed on the saved value alone would show nothing.
    const prec = await renderWith(page, { cap: 25, cfgCap: 1000, oneRM: 200 });
    const precOver = prec.cards.filter(c => c.dumbbell && c.w > 25);
    check('[D5] the session cap (25) is the one compared, not a different saved cap (1000)',
      prec.cap === 25 && precOver.length > 0 && precOver.every(c => c.note && c.note.includes('25 lb')),
      `cap=${prec.cap}, over=${JSON.stringify(precOver.map(c => [c.name, c.w, c.note]))}`);

    // [D6] D21 ladder (build_muscle one-off): with the cap between the rungs, the notice
    // names the HEAVIEST rung, not the first or lightest.
    const ladder = await page.evaluate(() => {
      __setup({ cap: 44, cfgCap: 44, oneRM: 0, equipment: 'home_dumbbells', seedAll: false });
      oneOffState.goal = 'build_muscle';
      renderOneOff('chest');
      const host = document.getElementById('oneoffDay');
      const work = {};
      for (const c of __scan(host)) work[c.name] = { rm: 60, date: '2026-09-01', dir: 'earned' };
      LS.set('tandem_working1rm', work);
      renderOneOff('chest');
      return __scan(host).filter(c => c.dumbbell);
    });
    const straddle = ladder.filter(c => c.wmin < c.w && c.wmin <= 44 && c.w > 44);
    check('[D6] one-off ladder card straddling the cap (>=1 present) names its heaviest rung',
      straddle.length > 0 && straddle.every(c => c.note && c.note.includes(`${c.w} lb`)),
      `ladder dumbbell cards=${JSON.stringify(ladder.map(c => [c.name, c.wmin, c.w, c.note]))}`);

    // [D7] in-place swap (applySwap rewrites the card without re-rendering). The notice
    // must describe the card's NEW lift and NEW weight in all three directions.
    const swapCase = (o, from, to) => page.evaluate(({ o, from, to }) => {
      __setup(o);
      const card = __scan().find(c => c.name === from);
      if (!card) return { missing: from };
      const before = card;
      applySwap(card.id, to);
      const after = __scan().find(c => c.id === card.id);
      return { before, after };
    }, { o, from, to });
    const home = { cap: 25, cfgCap: 25, oneRM: 200, equipment: 'home_dumbbells', seedAll: false };
    const gymO = { cap: 25, cfgCap: 25, oneRM: 200, equipment: 'full_gym', seedAll: true };
    const a = await swapCase(home, 'Step-Up', 'Barbell Back Squat');
    check('[D7a] dumbbell -> barbell swap: the notice goes away',
      !a.missing && a.before.note && a.after.name === 'Barbell Back Squat' && !a.after.note, JSON.stringify(a));
    const b = await swapCase(home, 'Alternating DB Bench Press', 'DB Bench Press');
    check('[D7b] dumbbell -> dumbbell swap with a rescaled weight: the notice names the new weight',
      !b.missing && b.before.note && b.after.w !== b.before.w && b.after.note && b.after.note.includes(`${b.after.w} lb`), JSON.stringify(b));
    const c7 = await swapCase(gymO, 'Flat Barbell Press', 'DB Bench Press');
    check('[D7c] barbell -> dumbbell swap above the cap: the notice appears with the new weight',
      !c7.missing && !c7.before.note && c7.after.w > 25 && c7.after.note && c7.after.note.includes(`${c7.after.w} lb`), JSON.stringify(c7));

    // [D4b] half-pound boundary: dumbbell weights step by 2.5 lb and caps are whole
    // pounds, so a 42.5 lb weight at a 42 lb cap is over it and 42 lb is not. Calls the
    // notice's one owner directly (no card renders exactly 42.5 at a chosen cap).
    const half = await page.evaluate(() => {
      sessionStorage.setItem('eq_max_db', '42');
      return { over: dbCapNoteInner('DB Bench Press', 42.5), at: dbCapNoteInner('DB Bench Press', 42) };
    });
    check('[D4b] cap 42: 42.5 lb notices, 42 lb does not', half.over.includes('42.5 lb') && half.at === '', JSON.stringify(half));

    // [D7d] in-place swap on a one-off LADDER card: the rescaled rungs differ, and the
    // notice must name the heaviest of them after the swap (not the first or lightest).
    const d = await page.evaluate(() => {
      // Cap 30 sits below every rung, so the notice shows both before and after; the check
      // is WHICH number it names. Whichever bench variant the day serves is swapped to the
      // other (different oneRmFactor, so applySwap rescales the rungs).
      __setup({ cap: 30, cfgCap: 30, oneRM: 0, equipment: 'home_dumbbells', seedAll: false });
      oneOffState.goal = 'build_muscle';
      renderOneOff('chest');
      const host = document.getElementById('oneoffDay');
      const work = {};
      for (const c of __scan(host)) work[c.name] = { rm: 60, date: '2026-09-01', dir: 'earned' };
      LS.set('tandem_working1rm', work);
      renderOneOff('chest');
      const card = __scan(host).find(c => c.dumbbell && c.wmin < c.w && /Bench Press$/.test(c.name));
      if (!card) return { missing: true, cards: __scan(host).map(c => [c.name, c.wmin, c.w]) };
      applySwap(card.id, card.name === 'DB Bench Press' ? 'Alternating DB Bench Press' : 'DB Bench Press');
      return { before: card, after: __scan(host).find(c => c.id === card.id) };
    });
    check('[D7d] ladder card swap: the rungs differ and the notice names the heaviest after the swap',
      !d.missing && d.after.wmin < d.after.w && d.after.w > 30 && d.after.note && d.after.note.includes(`${d.after.w} lb`), JSON.stringify(d));

    // [D8] BUG-298: a Today's Setup apply re-renders the weekly views but not the one-off
    // day, and deleteSet() changes a card's rows without re-rendering it. Each case renders a
    // build_muscle chest one-off (D21 ladder, earned 1RM 60) at `cap`, optionally edits rows,
    // then drives the REAL Setup control (Hotel · Small DB + the Max DB input +
    // applySetupSelection) to `apply`, and scans the one-off host. `rows` runs on the first
    // straddling-or-over dumbbell card before the apply: 'add2' appends two sets via addSet()
    // and types 60 into the second (a typed edit alone refreshes nothing, by design).
    // `del` then deletes an added row by its own ✕ button AFTER the apply.
    const oneoffCase = (o) => page.evaluate(({ cap, apply, rows, del }) => {
      __setup({ cap, cfgCap: cap, oneRM: 0, equipment: 'home_dumbbells', seedAll: false });
      oneOffState.goal = 'build_muscle';
      renderOneOff('chest');
      const host = document.getElementById('oneoffDay');
      const work = {};
      for (const c of __scan(host)) work[c.name] = { rm: 60, date: '2026-09-01', dir: 'earned' };
      LS.set('tandem_working1rm', work);
      renderOneOff('chest');
      const target = __scan(host).find(c => c.dumbbell && Number.isFinite(c.w) && c.w > 30);
      if (!target) return { missing: true, cards: __scan(host).map(c => [c.name, c.w]) };
      const id = target.id;
      let added = [];
      if (rows === 'add2') {
        const base = document.querySelectorAll(`#ec-${id} .set-row`).length;
        // Log every prescribed row first, as a user does before tapping + Set: addSet()
        // numbers the new row from loggedSetsMap's length, so on an unlogged card it would
        // reuse an existing row's ids (a separate defect, filed with this ticket's cycle).
        // loggedSetsMap is page-lifetime and keyed by card id; a previous case's one-off
        // reused this id, so start this card's log empty.
        delete loggedSetsMap[id];
        for (let i = 0; i < base; i++) logSet(id, i);
        addSet(id, target.w, 10, 'reps'); addSet(id, target.w, 10, 'reps');
        added = [base, base + 1];
        document.getElementById(`${id}-w${base + 1}`).value = '60';
      }
      const before = __scan(host);
      // The real control: the Setup card's tier button and Max DB input, then its apply.
      document.querySelectorAll('.eq-btn').forEach(b => b.classList.toggle('active', b.dataset.tier === 'hotel_small'));
      document.getElementById('eqDbWeight').value = String(apply);
      applySetupSelection();
      const afterApply = __scan(host);
      if (del != null) {
        const btn = document.querySelector(`#sr-${id}-${added[del]} .set-del`);
        if (!btn) return { missing: 'delete button', id, added };
        btn.click();
      }
      return { id, cap: resolveMaxDb(), before, afterApply, after: __scan(host) };
    }, o);
    // [D8a] cap RAISED above every rung: the one-off's stale notices go away.
    const r8a = await oneoffCase({ cap: 30, apply: 200 });
    check('[D8a] Setup apply raises the cap: the one-off card notices (>=1 before) all go away',
      !r8a.missing && r8a.cap === 200 && r8a.before.some(c => c.note) && r8a.after.every(c => !c.note), JSON.stringify(r8a).slice(0, 600));
    // [D8b] cap INTRODUCED where there was none: over-cap one-off dumbbell cards now say so.
    const r8b = await oneoffCase({ cap: 0, apply: 30 });
    const over8b = r8b.missing ? [] : r8b.after.filter(c => c.dumbbell && c.w > 30);
    check('[D8b] Setup apply introduces a cap: every over-cap one-off dumbbell card (>=1) notices, naming 30 lb and its heaviest weight',
      !r8b.missing && r8b.before.every(c => !c.note) && over8b.length > 0
        && over8b.every(c => c.note && c.note.includes('30 lb') && c.note.includes(`${c.w} lb`)), JSON.stringify(r8b).slice(0, 600));
    // [D8c] cap LOWERED: the notices name the new cap, not the old one.
    const r8c = await oneoffCase({ cap: 44, apply: 30 });
    const over8c = r8c.missing ? [] : r8c.after.filter(c => c.dumbbell && c.w > 30);
    check('[D8c] Setup apply lowers the cap 44 -> 30: every over-cap one-off notice (>=1) names 30 lb, none names 44 lb',
      !r8c.missing && over8c.length > 0 && over8c.every(c => c.note && c.note.includes('30 lb') && !c.note.includes('44 lb')),
      JSON.stringify(r8c).slice(0, 600));
    // [D8d] deleting the HEAVIEST row (the typed 60): the notice stops naming 60 and names
    // the heaviest weight still on the card.
    const r8d = await oneoffCase({ cap: 30, apply: 30, rows: 'add2', del: 1 });
    const t8d = r8d.missing ? null : r8d.after.find(c => c.id === r8d.id);
    const a8d = r8d.missing ? null : r8d.afterApply.find(c => c.id === r8d.id);
    check('[D8d] deleteSet removes the heaviest row: the notice named 60 lb before and names the new heaviest after',
      !!t8d && a8d.note && a8d.note.includes('60 lb') && t8d.w < 60 && t8d.note && t8d.note.includes(`${t8d.w} lb`) && !t8d.note.includes('60 lb'),
      JSON.stringify({ a8d, t8d, r8d: r8d.missing ? r8d : undefined }));
    // [D8e] deleting a NON-heaviest row out of the middle leaves a gap in the -w<i> ids;
    // the heaviest row (60, after the gap) is still on the card and the notice must still
    // name it, not stop reading at the gap.
    const r8e = await oneoffCase({ cap: 30, apply: 30, rows: 'add2', del: 0 });
    const t8e = r8e.missing ? null : r8e.after.find(c => c.id === r8e.id);
    check('[D8e] deleteSet leaves an id gap: the notice still names the heaviest row after the gap (60 lb)',
      !!t8e && t8e.w === 60 && t8e.note && t8e.note.includes('60 lb'), JSON.stringify({ t8e, r8e: r8e.missing ? r8e : undefined }));

    // [D8f] the recompute counts weighted ('reps') rows only, as the render does. Mark every
    // row of an over-cap dumbbell card as a bodyweight row (the unit a 'bw' card renders
    // with; its weight box is optional and editable) and recompute via a delete of an added
    // row: no notice. Synthetic on the unit attribute, because no bank dumbbell lift renders
    // bodyweight rows today; it pins that refresh and render agree on which rows count.
    const r8f = await page.evaluate(() => {
      __setup({ cap: 25, cfgCap: 25, oneRM: 200, equipment: 'home_dumbbells', seedAll: false });
      const card = __scan().find(c => c.dumbbell && c.w > 25 && c.note);
      if (!card) return { missing: true };
      const rows = document.querySelectorAll(`#ec-${card.id} .set-row`);
      delete loggedSetsMap[card.id];
      for (let i = 0; i < rows.length; i++) logSet(card.id, i);
      addSet(card.id, card.w, 10, 'reps');
      document.querySelectorAll(`#ec-${card.id} .set-row`).forEach(r => { r.dataset.unit = 'bw'; });
      document.querySelector(`#sr-${card.id}-${rows.length} .set-del`).click();
      return { before: card, after: __scan().find(c => c.id === card.id) };
    });
    check('[D8f] recompute ignores bodyweight-unit rows: an all-bw card shows no notice after a delete',
      !r8f.missing && r8f.before.note && !r8f.after.note, JSON.stringify(r8f));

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
