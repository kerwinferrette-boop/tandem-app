#!/usr/bin/env node
/**
 * control-reachability-walkthrough.mjs — EPIC-63's browser gate.
 *
 * WHY THIS EXISTS
 * ---------------
 * EPIC-63 fixed controls that LOOKED wired and were not. Every gate written for
 * it was static text-matching or Node-`vm` execution of an extracted function —
 * i.e. the same category of evidence that produced the original wrong answer
 * ("1 dead handler of 159"), one level up. CLAUDE.md is explicit: "Verify at the
 * surface the USER sees, not the layer you edited."
 *
 * Two facts that forced this file, both verified rather than assumed:
 *   · `scripts/verify.mjs` wired exactly ONE Playwright check before this one
 *     (bug128-bottomnav-pin-smoke). Neither `walkthrough:onboarding` nor
 *     `walkthrough:render` is in `verify` — so a 36/36 green run had never opened
 *     a browser on any path this branch touches.
 *   · BUG-192 and BUG-193 cancelled each other out and ALL gates stayed green
 *     (see docs/self-corrections.md SC-37). Assertion [1] below is that exact
 *     regression, observed in the DOM. It is the merge gate.
 *
 * SHAPE. The program is built as a FIXTURE in-page (seed cfg, call the real
 * generator, render). The CONTROLS are then driven with real clicks/keys and every
 * assertion reads the rendered DOM. Fixture-by-JS is deliberate: driving 20
 * onboarding steps to reach the tracker makes this script fail for reasons that
 * have nothing to do with the controls under test.
 *
 * Signed-in scope via setLSScope(): anonymous mode is backed by an in-memory Map
 * that is never persisted (by design — "look-around mode"), so a reload-persistence
 * assertion under skipAuth() would be vacuous.
 */
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const PORT = 22000 + Math.floor(Math.random() * 400) /* >10080 (Chromium refuses 10080 with ERR_UNSAFE_PORT) and <32768 (Linux ephemeral range): see scripts/test-port-range-smoke.mjs */;

const SUPABASE_STUB = `
  function autoMock() {
    return new Proxy(function(){}, {
      get: (t, prop) => { if (prop === 'then') return undefined; return autoMock(); },
      apply: () => Promise.resolve({ data: { session: null, subscription: { unsubscribe(){} } }, error: null }),
    });
  }
  // exercise_notes gets a REAL table stub, not the auto-mock: BUG-195's cloud half
  // is a two-way reconcile, so the gate has to be able to hand the page a cloud row
  // and then watch what it pushes back. Every other table keeps the auto-mock.
  window.__notesCloud = [];
  window.__notesCalls = [];
  function notesTable() {
    return {
      select: () => ({ eq: () => Promise.resolve({ data: window.__notesCloud || [], error: null }) }),
      upsert: (row) => { window.__notesCalls.push({ op: 'upsert', row }); return Promise.resolve({ error: null }); },
      delete: () => { const f = { _eq: {}, eq(k, v) { this._eq[k] = v; return this; },
        then: (r) => { window.__notesCalls.push({ op: 'delete', eq: f._eq }); return Promise.resolve(r({ error: null })); } };
        return f; },
    };
  }
  // Every other table restoreFromCloud() touches needs to resolve, or the function
  // throws before it reaches the notes hydrate and the assertion proves nothing.
  function genericTable() {
    const res = { data: [], error: null };
    const chain = {
      select: () => chain, eq: () => chain, neq: () => chain, in: () => chain,
      order: () => chain, limit: () => chain, gte: () => chain, lte: () => chain,
      single: () => Promise.resolve({ data: null, error: null }),
      maybeSingle: () => Promise.resolve({ data: null, error: null }),
      insert: () => Promise.resolve({ error: null }),
      upsert: () => Promise.resolve({ error: null }),
      update: () => chain, delete: () => chain,
      then: (r) => Promise.resolve(r(res)),
    };
    return chain;
  }
  function stubClient() {
    const base = autoMock();
    return new Proxy(function(){}, {
      get: (t, prop) => {
        if (prop === 'then') return undefined;
        if (prop === 'from') return (tbl) => (tbl === 'exercise_notes' ? notesTable() : genericTable());
        return base[prop];
      },
      apply: () => Promise.resolve({ data: { session: null, subscription: { unsubscribe(){} } }, error: null }),
    });
  }
  window.supabase = { createClient: () => stubClient() };
`;

function startServer() {
  const server = http.createServer(async (req, res) => {
    try {
      const reqPath = req.url === '/' ? '/tandem.html' : req.url.split('?')[0];
      const filePath = path.join(ROOT, reqPath);
      if (!filePath.startsWith(ROOT)) { res.writeHead(403); res.end(); return; }
      let body = await readFile(filePath);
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

// Boot the app with a DURABLE storage scope and a generated program in place.
async function boot(page) {
  // The stub must be SERVED AS the SDK, not injected ahead of it. addInitScript() runs
  // before any page script — and then tandem.html:8 loads the real @supabase/supabase-js
  // UMD bundle, whose last act is `global.supabase = factory()`. That assignment
  // OVERWRITES the stub, so `const sb = supabase.createClient(...)` (tandem.html:2731)
  // built a REAL client pointed at production and every table above was dead code.
  // Observed, not reasoned: the page emitted `400` + `invalid input syntax for type uuid:
  // "walkthrough-uid"` for each query, hydrateNotesFromCloud() returned {pulled:0,pushed:0}
  // from its catch, and [3b]/[3c] failed against CORRECT app code. Serving the stub at the
  // CDN URL is what the other six browser gates in this directory already do
  // (bug128-bottomnav-pin-smoke:135, program-render-fidelity-walkthrough:390,
  // onboarding-lifecycle-walkthrough:250, shots-wave4..8) — this file was the lone outlier.
  await page.route('**/supabase.min.js', route =>
    route.fulfill({ contentType: 'application/javascript', body: SUPABASE_STUB }));
  await page.goto(`http://localhost:${PORT}/tandem.html`);
  await page.waitForFunction(() => typeof window.setLSScope === 'function', { timeout: 15000 });
  return page.evaluate(() => {
    setLSScope('walkthrough-uid');           // durable scope, not the anon in-memory map
    cfg = {
      goal: 'build_muscle', days: 4, weeks: 8, sex: 'M', experience: 'intermediate',
      // 'home_dumbbells', NOT 'hotel_small'. cfg.equipment takes the CFG vocabulary;
      // 'hotel_small' is a BUTTON tier name (EQ_TIER_TO_CFG maps one to the other,
      // tandem.html:3484). Seeding the button name silently fell through to full-gym,
      // so the fixture generated barbell/cable/machine work and the dumbbell-cap
      // assertions below matched an EMPTY SET and passed vacuously. Caught only by
      // mutation-testing them — the first draft of this gate proved nothing at the
      // pixel while appearing to. Do not "simplify" this back to the tier name.
      equipment: 'home_dumbbells', emphasis: 'balanced', weight: 200, targetWeight: 190,
      programSource: 'generated', startDate: null,
    };
    LS.set('tandem_cfg', cfg);
    LS.set('tandem_week', 1);
    currentWeek = 1;
    showView('tracker');
    renderTracker();
    return !!(getActiveProgram() || []).length;
  });
}

(async () => {
  const server = await startServer();
  const browser = await chromium.launch();
  const page = await browser.newPage();
  page.on('pageerror', e => { check(`no uncaught page error (${e.message.slice(0, 90)})`, false); });

  try {
    const ok = await boot(page);
    check('[0] app boots with a generated program rendered', ok, 'fixture failed — later assertions would be vacuous');

    // [0a] FIXTURE INTEGRITY: is the stub the client the app actually holds? Asserted by
    // ROUND-TRIPPING the table the gate later depends on, not by inspecting `sb`'s shape —
    // the first draft of this check used `typeof sb === 'object'` and failed on a working
    // fixture, because stubClient() returns a Proxy whose target is a function and `typeof`
    // reports 'function'. The probe discriminates for a reason that cannot drift: a real
    // client answers user_id 'x' with a 400 (`invalid input syntax for type uuid`), and an
    // offline one answers with an error too, so `data` is only an array when OUR body ran.
    // Stated as its own check because the alternative is what happened: the stub was
    // silently replaced by the real client and the symptom surfaced three assertions later
    // as a notes-reconcile failure against correct app code.
    const stubbed = await page.evaluate(async () => {
      const probe = await sb.from('exercise_notes').select('exercise_name').eq('user_id', 'x');
      return Array.isArray(window.__notesCalls) && Array.isArray(probe?.data) && !probe?.error;
    });
    check('[0a] the Supabase stub is the client the page holds (no live network)', stubbed,
      'the real UMD bundle won — every table assertion below would measure production, not the app');

    // ── [1] THE MERGE GATE: the BUG-192/193 seam, observed in the DOM ──
    // Drive the REAL Today's Setup controls, then simulate exactly what
    // syncFromCloud() does on boot (cfg = cfgFromUserRow(row, cfg)) and assert the
    // cap still holds in the rendered prescription.
    await page.evaluate(() => { document.getElementById('setupCard')?.classList.add('open'); });
    await page.click('.eq-btn[data-tier="hotel_small"]');
    await page.fill('#eqDbWeight', '25');
    await page.click('.eq-set-btn');
    await page.waitForTimeout(400);

    // WHY THERE IS NO DOM-LEVEL "rendered load <= cap" ASSERTION HERE
    // ------------------------------------------------------------------
    // One was written, and it was REMOVED as non-evidence rather than left green.
    // `dbCap` is consumed in exactly one place — seedWeight() (programs.js:232, via
    // :2484/:2933/:3787) — so it governs the STARTING load for an uncalibrated lift.
    // On that path the generator's natural dumbbell seeds already sit under 25 lb, so
    // "no rendered load exceeds 25" is true whether the cap works or not; mutation-
    // testing confirmed it passed with the cap fix removed.
    // Forcing the rendered number above the cap required seeding a 200 lb working 1RM,
    // which pushes the render onto the CALIBRATED branch that dbCap was never designed
    // to clamp — so the assertion then failed on correct code. Either way it measures
    // something other than the fix. [1c] below is the real detector: it reads
    // resolveMaxDb() after the exact cloud rebuild that caused SC-37, and it does
    // discriminate (mutation-tested).
    // The investigation did surface a genuine separate gap — an EARNED dumbbell 1RM is
    // not clamped by the gym's cap, so a traveller with an earned 60 lb press is
    // prescribed 60 lb at a 25 lb gym. Filed rather than fixed here: it needs an
    // exercise-science ruling on whether progression should yield to equipment
    // availability, which is not this gate's call.

    const capBefore = await page.evaluate(() => resolveMaxDb());
    check('[1a] the cap the user typed is in force after Apply', capBefore === 25, `resolveMaxDb() = ${capBefore}`);

    // Now the cloud rebuild that runs on app boot for any signed-in user.
    const afterSync = await page.evaluate(() => {
      const row = { program_goal: 'build_muscle', program_days_per_week: 4, program_weeks: 8,
        sex: 'M', fitness_level: 'intermediate', equipment: 'home_dumbbells', program_source: 'generated' }; // what Setup saves for a hotel (EQ_TIER_TO_CFG)
      cfg = cfgFromUserRow(row, cfg);          // exactly syncFromCloud()'s assignment
      LS.set('tandem_cfg', cfg);
      sessionStorage.removeItem('eq_max_db');  // a fresh tab has no session override
      renderTracker();
      return { maxDb: cfg.maxDb, resolved: resolveMaxDb() };
    });
    check('[1c] SEAM: the cap survives the cloud rebuild + a fresh tab', afterSync.resolved === 25,
      `cfg.maxDb=${JSON.stringify(afterSync.maxDb)}, resolveMaxDb()=${afterSync.resolved} — 0 means UNCAPPED dumbbell prescriptions, the BUG-192 defect restored by BUG-193 (SC-37)`);

    // ── [2] BUG-196: the "Today" button actually moves the week ──
    await page.evaluate(() => { currentWeek = 1; LS.set('tandem_week', 1); renderTracker(); });
    await page.click('.wn-btn[onclick*="changeWeek(1)"]');
    await page.click('.wn-btn[onclick*="changeWeek(1)"]');
    await page.waitForTimeout(200);
    const browsed = await page.evaluate(() => currentWeek);
    await page.click('.wn-reset');
    await page.waitForTimeout(250);
    const afterToday = await page.evaluate(() => ({ cw: currentWeek, stored: LS.get('tandem_week') }));
    check(`[2] "Today" moves the pointer back (browsed to ${browsed})`,
      browsed === 3 && afterToday.cw === 1 && afterToday.stored === 1,
      `after Today: currentWeek=${afterToday.cw}, stored=${afterToday.stored} — expected 1/1`);

    // ── [3] BUG-195: a typed note survives a re-render ──
    const noteRT = await page.evaluate(async () => {
      const ta = document.querySelector('textarea.ex-notes');
      if (!ta) return { err: 'no .ex-notes rendered' };
      const card = ta.closest('.ex-card');
      const name = card?.querySelector('.ex-name')?.textContent?.trim();
      ta.value = 'left knee twinged at 185';
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      renderTracker();
      const again = [...document.querySelectorAll('.ex-card')]
        .find(c => c.querySelector('.ex-name')?.textContent?.trim() === name)
        ?.querySelector('textarea.ex-notes');
      return { name, back: again ? again.value : null };
    });
    check('[3] a typed note is still there after a re-render',
      noteRT.back === 'left knee twinged at 185',
      `got ${JSON.stringify(noteRT.back)} for "${noteRT.name}" ${noteRT.err || ''} — the pre-fix behaviour was silent discard`);

    // ── [3b] BUG-195 CLOUD HALF, at the pixel ──
    // [3] only proves the LOCAL store survives a re-render. The cloud half is what
    // 0022 was applied for, and "a value written to Supabase is not evidence it is
    // read" (CLAUDE.md, SC-33) cuts the other way too: a reconciler that resolves
    // correctly in a node-vm is not evidence the tracker ever shows the other device's
    // note. So: hand the page a NEWER cloud row for the lift whose note [3] just typed
    // locally, run the real hydrate through the real client, re-render, and read the
    // textarea the user looks at. Then check the reverse direction pushed.
    const seeded = await page.evaluate(async () => {
      // Take the note key from the textarea's own oninput attribute, NOT from
      // .ex-name's textContent: that element also contains a "compound" badge, so its
      // textContent is "Decline Barbell Presscompound" while the store is keyed on
      // ex.name. The first draft of this assertion seeded the cloud under the polluted
      // string, hydrate wrote a row nothing rendered, and the check failed on correct
      // code. The attribute IS the key the app uses.
      window.__keyOf = (ta) => ((ta.getAttribute('oninput') || '').match(/saveExNote\('([^']*)'/) || [])[1];
      const notes = [...document.querySelectorAll('textarea.ex-notes')];
      const name = window.__keyOf(notes[0]);
      // a second lift whose LOCAL note is newer than anything in the cloud
      const other = notes.map(window.__keyOf).filter(n => n && n !== name)[0];
      saveExNote(other, 'logged on this phone just now');
      currentUser = { id: 'walkthrough-uid' };
      window.__wt = { name, other };
      return { name, other };
    });
    // Let both debounce timers drain. hydrateNotesFromCloud() deliberately SKIPS a name
    // with a pending push (the user is typing in that box right now), so hydrating inside
    // the 900 ms window would measure the guard, not the reconcile.
    await page.waitForTimeout(1200);

    const cloudRT = await page.evaluate(async () => {
      const { name, other } = window.__wt;
      window.__notesCalls = [];
      window.__notesCloud = [
        { exercise_name: name,  note: 'typed on the other phone', updated_at: '2099-01-01T00:00:00Z' },
        { exercise_name: other, note: 'stale cloud copy',          updated_at: '2020-01-01T00:00:00Z' },
      ];
      // Drive the REAL production path, not hydrateNotesFromCloud() directly. An earlier
      // draft called the hydrate and then renderTracker() ITSELF — and restoreFromCloud()
      // did not re-render at all, so the harness was supplying the step production omitted
      // and the green tick asserted a path no user has. That is exactly the "green gate on
      // a value the render layer discards" case CLAUDE.md names. Found by llm-council
      // (First Principles + Contrarian), 2026-09-30. Nothing below renders on the app's
      // behalf: if restoreFromCloud() stops re-rendering, these two checks fail.
      await restoreFromCloud();
      const valueOf = (n) => [...document.querySelectorAll('textarea.ex-notes')]
        .find(ta => window.__keyOf(ta) === n)?.value;
      return { shown: valueOf(name), mine: valueOf(other),
               pushed: window.__notesCalls.filter(c => c.op === 'upsert')
                 .map(c => ({ n: c.row.exercise_name, at: c.row.updated_at })) };
    });
    check('[3b] a note from another device is RENDERED in the textarea after a real Restore',
      cloudRT.shown === 'typed on the other phone',
      `textarea for "${seeded.name}" shows ${JSON.stringify(cloudRT.shown)} — either the cloud half reaches no pixel, or restoreFromCloud() hydrates without re-rendering`);
    check('[3c] a newer LOCAL note is not clobbered by a stale cloud row, and is pushed up',
      cloudRT.mine === 'logged on this phone just now' &&
      cloudRT.pushed.some(x => x.n === seeded.other),
      `"${seeded.other}" shows ${JSON.stringify(cloudRT.mine)}; upserts: ${JSON.stringify(cloudRT.pushed)} — one-way hydrate silently eats the newer side`);

    // ── [4] BUG-200: Enter on the role=button element does what a click does ──
    const kb = await page.evaluate(async () => {
      showView('dashboard');
      await new Promise(r => setTimeout(r, 150));
      const el = document.querySelector('.dash-competition[role="button"]');
      if (!el) return { err: 'element not found' };
      el.focus();
      el.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
      await new Promise(r => setTimeout(r, 250));
      // 0030: with no duel the card opens the duel LIST (#modal-duels); with one it opens that duel's sheet.
      return { duelActive: !!document.querySelector('#view-duel.active, #modal-duel.open, #modal-duels.open, [data-tab="duel"].active') };
    });
    check('[4] Enter on the competition card activates it (not just the handler existing)',
      kb.duelActive === true, `${kb.err || 'duel surface did not become active'} — keyboard users could not reach it`);

    // ── [5] B1: the durable swap, at the pixel ──
    // swap-persistence-smoke.mjs proves the STORE + render-seam in a node-vm;
    // this section proves the CONTROLS: a real tap opens the picker, a real tap
    // on an option changes the card, the substitute survives a re-render AND a
    // full page reload (fresh JS scope — the exact surface the vm cannot see),
    // and Undo walks it back. All reads are of the rendered DOM.
    await page.evaluate(() => {
      // [4] legitimately opened the duel modal; it overlays the tracker and
      // intercepts every click until dismissed.
      document.querySelectorAll('.modal-overlay.open').forEach(m => m.classList.remove('open'));
      showView('tracker'); renderTracker();
    });
    const swapOpen = await page.evaluate(() => {
      // First card whose picker yields at least one substitute under this tier.
      for (const card of document.querySelectorAll('.ex-card[id^="ec-"]')) {
        const id = card.id.slice(3);
        // The picker lives in the card body, which is display:none until the card
        // is expanded — exactly the path a real user takes (tap card, tap Swap).
        // Without this the option exists in the DOM but is invisible, and
        // page.click() correctly refuses to tap an element no user could see.
        // card.click(), not toggleExCard(card): the handler reads the ambient
        // `event` to ignore taps on inputs, so it must arrive via a real dispatch.
        if (!card.classList.contains('open')) card.click();
        openSwapPicker(id);
        const opts = document.querySelectorAll(`#swap-${id}.open .swap-opt`);
        if (opts.length) {
          window.__swap = { id, orig: card.dataset.origName || null,
            sub: opts[0].textContent.trim() };
          return window.__swap;
        }
        openSwapPicker(id); // close the empty one again
      }
      return null;
    });
    check('[5a] the Swap control opens a picker with at least one substitute',
      !!swapOpen && !!swapOpen.orig,
      `got ${JSON.stringify(swapOpen)} — no card produced options, or data-orig-name is missing (resolveUserSwap would have no key)`);

    if (swapOpen) {
      await page.click(`#swap-${swapOpen.id} .swap-opt`);
      await page.waitForTimeout(150);
      const afterPick = await page.evaluate(() => {
        const { id } = window.__swap;
        renderTracker();   // the render seam — a DOM-only swap dies right here
        return {
          shown: document.getElementById('en-' + id)?.textContent?.trim(),
          stored: LS.get('tandem_swaps_today')?.map?.[window.__swap.orig] || null,
        };
      });
      check('[5b] the chosen substitute SURVIVES a full re-render (resolveUserSwap seam)',
        afterPick.shown === swapOpen.sub && afterPick.stored === swapOpen.sub,
        `card shows ${JSON.stringify(afterPick.shown)}, store has ${JSON.stringify(afterPick.stored)}, expected ${JSON.stringify(swapOpen.sub)} — the pre-B1 behaviour was a DOM-only mutation that evaporated`);

      // Full reload: new JS scope, nothing survives but storage. This is the
      // "follows the user to tomorrow's session" claim, observed rather than argued.
      await page.reload();
      await page.waitForFunction(() => typeof window.setLSScope === 'function', { timeout: 15000 });
      const afterReload = await page.evaluate((wt) => {
        setLSScope('walkthrough-uid');
        cfg = LS.get('tandem_cfg');
        currentWeek = LS.get('tandem_week') || 1;
        showView('tracker');
        renderTracker();
        window.__swap = wt;
        const card = [...document.querySelectorAll('.ex-card[id^="ec-"]')]
          .find(c => (c.dataset.origName || '') === wt.orig);
        if (!card) return null;
        const id = card.id.slice(3);
        // BUG-256 d4: the heading is a DISPLAY string and the identity is data-cur-name. Both are
        // returned and both are asserted — comparing only the heading to a storage name passed
        // here purely because this substitute has no displayName, so it was a latent false pass.
        return {
          cur: card.dataset.curName || null,
          shown: document.getElementById('en-' + id)?.textContent?.trim(),
          wantShown: typeof exDisplayName === 'function' ? exDisplayName(wt.sub) : wt.sub,
        };
      }, swapOpen);
      check('[5c] the swap survives a PAGE RELOAD (fresh scope, storage only)',
        !!afterReload && afterReload.cur === swapOpen.sub && afterReload.shown === afterReload.wantShown,
        `after reload the card for "${swapOpen.orig}" has identity ${JSON.stringify(afterReload && afterReload.cur)} (want ${JSON.stringify(swapOpen.sub)}) and shows ${JSON.stringify(afterReload && afterReload.shown)} (want ${JSON.stringify(afterReload && afterReload.wantShown)})`);

      const afterUndo = await page.evaluate(() => {
        const { orig } = window.__swap;
        const card = [...document.querySelectorAll('.ex-card[id^="ec-"]')]
          .find(c => (c.dataset.origName || '') === orig);
        if (!card) return { err: 'swapped card not found after reload' };
        const id = card.id.slice(3);
        if (!card.classList.contains('open')) card.click();   // the note lives in the card body
        const undo = [...document.querySelectorAll(`#swapnote-${id} .swap-link`)].find(b => b.textContent === 'Undo');
        if (!undo) return { err: 'no Undo control on the swapped card' };
        // VISIBLE means visible: offsetParent is null for the element or any
        // display:none ancestor. Mutation M4 (swap-note forced hidden) stayed
        // green against a bare querySelector — a hidden Undo is a dead one.
        undo.closest('.wk-block')?.classList.add('open'); // its block may be closed after a reload
        if (undo.offsetParent === null) return { err: 'Undo exists but is not visible' };
        undo.click();
        renderTracker();
        return {
          cur: card.dataset.curName || null,
          shown: document.getElementById('en-' + id)?.textContent?.trim(),
          wantShown: typeof exDisplayName === 'function' ? exDisplayName(orig) : orig,
          stored: LS.get('tandem_swaps_today')?.map?.[orig] ?? null,
        };
      });
      check('[5d] Undo is VISIBLE on the swapped card and restores the original (store entry deleted)',
        afterUndo.cur === swapOpen.orig && afterUndo.shown === afterUndo.wantShown && afterUndo.stored === null,
        `${afterUndo.err || ''} card identity ${JSON.stringify(afterUndo.cur)} (want ${JSON.stringify(swapOpen.orig)}), shows ${JSON.stringify(afterUndo.shown)} (want ${JSON.stringify(afterUndo.wantShown)}), store entry ${JSON.stringify(afterUndo.stored)} — a stored no-op would shadow future legality changes`);
    } else {
      for (const l of ['[5b]', '[5c]', '[5d]']) check(`${l} (skipped — no swappable card)`, false);
    }

    // ── [6] B2: the note's date reaches the card; the structured action reaches B1 ──
    const noteStamp = await page.evaluate(() => {
      const keyOf = (ta) => ((ta.getAttribute('oninput') || '').match(/saveExNote\('([^']*)'/) || [])[1];
      const ta = document.querySelector('textarea.ex-notes');
      if (!ta) return { err: 'no .ex-notes rendered' };
      const name = keyOf(ta);
      saveExNote(name, 'elbow felt it on the last set');
      renderTracker();
      const card = [...document.querySelectorAll('textarea.ex-notes')]
        .find(t => keyOf(t) === name)?.closest('.ex-card');
      const stamp = card?.querySelector('.ex-note-stamp');
      const act = card?.querySelector('.ex-note-swap');
      window.__b2 = { cardId: card?.id?.slice(3) };
      return { name, stamp: stamp ? stamp.textContent.trim() : null, hasAction: !!act };
    });
    check('[6a] a saved note renders its DATE back on the card ("Your note · <date>")',
      !!noteStamp.stamp && /Your note/.test(noteStamp.stamp) && noteStamp.stamp.length > 'Your note ·'.length + 1,
      `${noteStamp.err || ''} stamp = ${JSON.stringify(noteStamp.stamp)} — the stored \`at\` never reached a pixel`);
    check('[6b] the notes area carries the structured "Swap this for me" action',
      noteStamp.hasAction === true, 'free text would be the only path, and the engine never parses prose');

    const actionRoutes = await page.evaluate(() => {
      const id = window.__b2?.cardId;
      if (!id) return { err: 'no card id from [6a]' };
      document.querySelector(`#ec-${id} .ex-note-swap`)?.click();
      return { open: !!document.querySelector(`#swap-${id}.open`) };
    });
    check('[6c] tapping it opens the SAME swap picker B1 drives (routes into openSwapPicker)',
      actionRoutes.open === true,
      `${actionRoutes.err || ''} picker did not open — the action is decoration, not a route`);

  } finally {
    await browser.close();
    server.close();
  }

  console.log(failures === 0
    ? '\ncontrol-reachability-walkthrough: PASS'
    : `\ncontrol-reachability-walkthrough: ${failures} FAILURE(S)`);
  process.exit(failures === 0 ? 0 : 1);
})();
