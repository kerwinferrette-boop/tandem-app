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
 * WHAT THIS GATE ASSERTS. Kerwin ruled on 2026-12-24 (option B): the prescription is the
 * heaviest dumbbell the gym has, for the reps that estimate the same 1RM, at most 30. So:
 *   [C1] no dumbbell card prescribes above the cap; the held ones ask for more reps and say why
 *   [C2] those reps match the original target's estimated 1RM, or stop at 30
 *   [C3] nothing but dumbbell lifts changes
 *   [C4] this tab's cap wins over a different saved one
 *   [C5] a D21 ladder keeps its lighter rungs and holds only those over the cap
 *   [C6] a swap scales from the real target, not from the held weight, and obeys the cap itself
 *   [N1-N5] the "Over your dumbbell limit" notice still speaks for weights the app did not
 *        prescribe: a typed weight, a one-off built before the cap changed, rows left after a delete
 * NOT covered: a cap changed by cloud sync, and typing alone (the notice refreshes on the next
 * swap, delete or Setup apply).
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

    const repsOf = (which) => page.evaluate((sel) => Object.fromEntries([...document.querySelectorAll(sel + ' .ex-card')].map(c => {
      const id = c.id.slice(3);
      return [id, { reps: [...c.querySelectorAll('.set-row')].map((_, i) => Number(document.getElementById(`${id}-r${i}`)?.value)),
        w: [...c.querySelectorAll('.set-row')].map((_, i) => Number(document.getElementById(`${id}-w${i}`)?.value)),
        text: c.querySelector('.po-reason')?.textContent || '' }];
    })), which);
    const V = '#workoutViews';
    const full = await renderWith(page, { cap: 0, oneRM: 200, seedAll: true });
    const fullReps = await repsOf(V);
    const held = await renderWith(page, { cap: 25, oneRM: 200, seedAll: true });
    const heldReps = await repsOf(V);
    const pairs = full.cards.map(f => ({ f, h: held.cards.find(c => c.id === f.id), fr: fullReps[f.id], hr: heldReps[f.id] }));
    const wasOver = pairs.filter(p => p.f.dumbbell && p.f.w > 25);
    check('[C0] fixture: without a cap some dumbbell cards ask for more than 25 lb', wasOver.length > 0, JSON.stringify(full.cards.filter(c => c.dumbbell)));
    const bad1 = held.cards.filter(c => c.dumbbell && c.w > 25).map(c => [c.name, c.w])
      .concat(wasOver.filter(p => !(p.h.w === 25 && p.hr.reps[0] > p.fr.reps[0] && p.hr.reps[0] <= 30 && /dumbbells stop at 25/.test(p.hr.text) && !p.h.note)).map(p => [p.f.name, p.h, p.hr]));
    check(`[C1] cap 25: ${wasOver.length} card(s) held at 25 lb for more reps, each saying why; none above`, held.cap === 25 && !bad1.length, JSON.stringify(bad1).slice(0, 500));

    // [C2] a cap just under the target, so the matching reps are reachable
    const W = wasOver[0].f.w, R = wasOver[0].fr.reps[0];
    await renderWith(page, { cap: W - 5, oneRM: 200, seedAll: true });
    const near = (await repsOf(V))[wasOver[0].f.id];
    const rm = await page.evaluate(([w, r, cw, cr]) => [calcRM(w, r), calcRM(cw, cr), calcRM(cw, cr - 1)], [W, R, W - 5, near.reps[0]]);
    check('[C2] the reps are the fewest that match the target\'s estimated 1RM', near.w[0] === W - 5 && near.reps[0] < 30 && rm[1] >= rm[0] && rm[2] < rm[0],
      `${W}x${R} -> ${near.w[0]}x${near.reps[0]}, 1RM ${rm.join(' / ')}`);

    // A rack beside limited dumbbells is a one-off at home (the weekly setups that have barbells never
    // ask for a limit, BUG-329): only the dumbbell lifts may move.
    const garage = (cap, swapTo) => page.evaluate(({ cap, swapTo }) => {
      __setup({ cap: 0, cfgCap: 0, oneRM: 0, equipment: 'full_gym', seedAll: false });
      LS.set('tandem_working1rm', Object.fromEntries(Object.values(EXERCISE_BANK).map(e => [e.name, { rm: 200, date: '2026-09-01', dir: 'earned' }])));
      forgetWorkout('oneoff'); oneOffState.fromSaved = false; oneOffState.goal = 'build_muscle';
      Object.assign(oneOffSpot, { place: 'home', has: ['dumbbell', 'barbell'], maxDb: cap });
      renderOneOff('chest');
      const host = document.getElementById('oneoffDay');
      let id = null;
      if (swapTo) { const c = __scan(host).find(c => bankEntryByName(c.name)?.equipment === 'barbell'); id = c?.id; if (id) applySwap(id, swapTo); LS.del('tandem_swaps_today'); }
      const out = __scan(host).map(c => ({ ...c, reps: [...document.querySelectorAll(`#ec-${c.id} .set-row`)].map((_, i) => Number(document.getElementById(`${c.id}-r${i}`)?.value)) }));
      oneOffSpot.place = null; oneOffSpot.has = ['dumbbell']; oneOffSpot.maxDb = 0;
      return swapTo ? out.find(c => c.id === id) || null : out;
    }, { cap, swapTo });
    const gFree = await garage(0), gHeld = await garage(25);
    const others = [...pairs.map(p => ({ f: { ...p.f, reps: p.fr.reps }, h: { ...p.h, reps: p.hr.reps } })), ...gFree.map(f => ({ f, h: gHeld.find(c => c.id === f.id) }))].filter(p => !p.f.dumbbell);
    const sameCard = p => p.h && Object.is(p.f.w, p.h.w) && !p.h.note && JSON.stringify(p.f.reps) === JSON.stringify(p.h.reps);
    check(`[C3] the ${others.length} other cards are untouched`, others.some(p => p.f.w > 25) && gHeld.some(c => c.dumbbell && c.w === 25) && others.every(sameCard), JSON.stringify(others.filter(p => !sameCard(p))).slice(0, 500));

    // BUG-318: the tab and the account can disagree; the cards follow the lower limit, either way round.
    for (const [cap, cfgCap] of [[25, 1000], [1000, 25]]) {
      const low = await renderWith(page, { cap, cfgCap, oneRM: 200 });
      check(`[C4] tab limit ${cap}, account limit ${cfgCap}: cards stop at 25`, low.cap === 25 && low.cards.some(c => c.dumbbell && c.w === 25) && low.cards.every(c => !c.dumbbell || !(c.w > 25)),
        `cap ${low.cap}; ${low.cards.filter(c => c.dumbbell).slice(0, 4).map(c => `${c.name} ${c.w}`).join(', ')}`);
    }

    // BUG-329: a limit belongs to the setups that ask for one. The REAL Setup card is driven: hotel
    // with a limit, then every setup in turn. Setups that hide the field must end up with no limit
    // and the cards they would show had none ever been set, before and after a reload of the tab's
    // state; setups that show it keep it.
    const moved = await page.evaluate(() => {
      const pick = (t) => { const b = document.querySelector(`.eq-btn[data-tier="${t}"]`); selectEquipmentTier(b); };
      const cards = () => __scan().map(c => [c.name, c.w]);
      return [...document.querySelectorAll('.eq-btn')].map(b => b.dataset.tier).map(to => {
        const seed = (cap) => { __setup({ cap: 0, cfgCap: 0, oneRM: 0, equipment: 'full_gym', seedAll: false });
          LS.set('tandem_working1rm', Object.fromEntries(Object.values(EXERCISE_BANK).map(e => [e.name, { rm: 200, date: '2026-09-01', dir: 'earned' }])));
          document.getElementById('eqDbWeight').value = '';
          if (cap) { pick('hotel_small'); document.getElementById('eqDbWeight').value = '25'; applySetupSelection(); } };
        seed(0); pick(to); applySetupSelection(); const never = cards();
        seed(25); const hotelCap = resolveMaxDb();
        pick(to); applySetupSelection();
        const out = { to, asks: document.getElementById('eqDbRow').classList.contains('show'), hotelCap, cap: resolveMaxDb(), saved: cfg.maxDb, field: document.getElementById('eqDbWeight').value, same: JSON.stringify(cards()) === JSON.stringify(never), over: cards().filter(c => c[1] > 25).length };
        pick('hotel_small'); applySetupSelection(); out.back = resolveMaxDb(); // back to the hotel, nothing retyped
        pick(to); applySetupSelection();
        sessionStorage.removeItem('eq_tier'); sessionStorage.removeItem('eq_tier_baseline'); sessionStorage.removeItem('eq_max_db');
        cfg = LS.get('tandem_cfg'); renderTracker();
        out.reloadCap = resolveMaxDb();
        // another phone still holding the old limit: a cloud null does not clear it (cfgFromUserRow keeps its own)
        cfg = cfgFromUserRow({ equipment: cfg.equipment, max_db: null, goal: cfg.goal }, { ...cfg, maxDb: 25 });
        out.otherPhone = [cfg.maxDb, resolveMaxDb()];
        return out;
      });
    });
    check('[C7] fixture: every setup is driven, some ask for a limit and some do not, and the hotel limit took', moved.length === 6 && moved.some(m => m.asks) && moved.some(m => !m.asks) && moved.every(m => m.hotelCap === 25 && m.otherPhone[0] === 25), JSON.stringify(moved));
    for (const m of moved) {
      check(`[C7] hotel at 25 lb, then ${m.to}: ${m.asks ? 'the limit stays' : 'no limit is left, here, after a reload, or once another phone has pulled the account; a hotel shows it again'}`,
        m.asks ? m.cap === 25 && m.saved === 25 && m.reloadCap === 25 && m.otherPhone[1] === 25
          : m.cap === 0 && m.saved === null && m.field === '25' && m.back === 25 && m.same && m.reloadCap === 0 && m.otherPhone[1] === 0, JSON.stringify(m));
    }

    // A build_muscle chest one-off whose lifts each have a 60 lb earned 1RM.
    const oneOffAt = (cap) => page.evaluate((cap) => {
      __setup({ cap, cfgCap: cap, oneRM: 0, equipment: 'home_dumbbells', seedAll: false });
      forgetWorkout('oneoff'); oneOffSpot.place = null; oneOffState.fromSaved = false; oneOffState.goal = 'build_muscle';
      renderOneOff('chest');
      const host = document.getElementById('oneoffDay'), work = {};
      for (const c of __scan(host)) work[c.name] = { rm: 60, date: '2026-09-01', dir: 'earned' };
      LS.set('tandem_working1rm', work);
      renderOneOff('chest');
      return __scan(host).filter(c => c.dumbbell);
    }, cap);
    const L0 = await oneOffAt(0), l0 = await repsOf('#oneoffDay');
    const L1 = await oneOffAt(44), l1 = await repsOf('#oneoffDay');
    const lad = L0.find(c => c.wmin <= 44 && c.w > 44), la = lad && l0[lad.id], lb = lad && l1[lad.id];
    check('[C5] ladder: rungs over 44 lb are held there for more reps, lighter rungs are unchanged', !!lad
      && la.w.every((w, i) => w > 44 ? lb.w[i] === 44 && lb.reps[i] > la.reps[i] : lb.w[i] === w && lb.reps[i] === la.reps[i]), JSON.stringify({ la, lb }));

    const swapCase = (o, from, to) => page.evaluate(({ o, from, to }) => {
      const run = (cap) => {
        __setup({ ...o, cap, cfgCap: cap });
        const card = __scan().find(c => c.name === from);
        if (!card) return { missing: from };
        applySwap(card.id, to);
        const r = Number(document.getElementById(`${card.id}-r0`).value);
        LS.del('tandem_swaps_today');
        return { ...__scan().find(c => c.id === card.id), reps: r };
      };
      return { capped: run(25), free: run(0) };
    }, { o, from, to });
    const homeO = { oneRM: 200, equipment: 'home_dumbbells', seedAll: false };
    const a = await swapCase(homeO, 'Step-Up', 'Barbell Back Squat');
    check('[C6a] dumbbell to barbell: same weight and reps as with no cap', !a.capped.missing && a.capped.w > 25 && a.capped.w === a.free.w && a.capped.reps === a.free.reps && !a.capped.note, JSON.stringify(a));
    const b = await swapCase(homeO, 'Alternating DB Bench Press', 'DB Bench Press');
    check('[C6b] dumbbell to dumbbell: held at the cap', !b.capped.missing && b.capped.w === 25 && b.free.w > 25 && !b.capped.note, JSON.stringify(b));
    const c6 = { capped: await garage(25, 'DB Bench Press') || { missing: 'barbell card' }, free: await garage(0, 'DB Bench Press') || {} };
    check('[C6c] barbell to dumbbell: held at the cap', !c6.capped.missing && c6.capped.w === 25 && c6.free.w > 25 && !c6.capped.note, JSON.stringify(c6));

    // ── the notice ──
    const n1 = await page.evaluate(() => {
      __setup({ cap: 25, cfgCap: 25, oneRM: 200, equipment: 'home_dumbbells', seedAll: false });
      const c = __scan().find(x => x.dumbbell);
      document.getElementById(`${c.id}-w0`).value = '42.5'; refreshDbCapNote(c.id);
      const typed = __scan().find(x => x.id === c.id).note;
      document.querySelectorAll(`#ec-${c.id} .set-row`).forEach(r => { r.dataset.unit = 'bw'; }); refreshDbCapNote(c.id);
      return { typed, bw: __scan().find(x => x.id === c.id).note, over: dbCapNoteInner('DB Bench Press', 25.5), at: dbCapNoteInner('DB Bench Press', 25) };
    });
    check('[N1] a typed weight over the cap is named, with the cap', /^Over your dumbbell limit/.test(n1.typed || '') && n1.typed.includes('42.5 lb') && n1.typed.includes('25 lb'), JSON.stringify(n1));
    check('[N2] exactly at the cap says nothing, half a pound over speaks', n1.over.includes('25.5 lb') && n1.at === '');
    check('[N3] bodyweight rows are not weights', !n1.bw);

    const apply = async (from, to) => { await oneOffAt(from); return page.evaluate((to) => {
      document.querySelectorAll('.eq-btn').forEach(b => b.classList.toggle('active', b.dataset.tier === 'hotel_small'));
      document.getElementById('eqDbWeight').value = String(to);
      applySetupSelection();
      return __scan(document.getElementById('oneoffDay')).filter(c => c.dumbbell);
    }, to); };
    for (const [from, label] of [[0, 'none'], [44, '44']]) {
      const cards = (await apply(from, 30)).filter(c => c.w > 30);
      check(`[N4] a one-off already open when the cap goes from ${label} to 30: every heavier card says so`, cards.length > 0 && cards.every(c => c.note && c.note.includes('30 lb') && c.note.includes(`${c.w} lb`)), JSON.stringify(cards).slice(0, 400));
    }
    const n5 = async (del) => { const cards = await oneOffAt(30); return page.evaluate(([id, del]) => {
      const n = document.querySelectorAll(`#ec-${id} .set-row`).length;
      addSet(id, 30, 10, 'reps'); addSet(id, 30, 10, 'reps');
      document.getElementById(`${id}-w${n + 1}`).value = '60'; refreshDbCapNote(id);
      const note = () => __scan(document.getElementById('oneoffDay')).find(c => c.id === id).note;
      const before = note();
      document.querySelector(`#sr-${id}-${n + del} .set-del`).click();
      return { before, after: note() };
    }, [cards[0].id, del]); };
    const heavy = await n5(1), light = await n5(0);
    check('[N5] deleting the heavy row clears the notice; deleting a lighter one keeps it', heavy.before?.includes('60 lb') && !heavy.after && light.after?.includes('60 lb'), JSON.stringify({ heavy, light }));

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
