# llm-council: BUG-204 pre-ship review (rotation.phase, ex.role, day.authored/templateSlug)

Date: 2026-12-08. Mode: read-only. Three advisors (Contrarian, First Principles, Executor), run by one agent, as the caller asked. The skill's five-agent fan-out was not available because this agent cannot spawn subagents.

## Framed question
Can this uncommitted diff ship? It removes three outputs that nothing reads, with no user-visible change: (1) `rotationContext()` in tandem.html now returns `{week}`, so `phase`, `getPhase`, `scaledPhases` and `findIndex` are gone; (2) `materializeTemplate()` no longer adds `role` to each exercise; (3) it no longer adds `authored: true` or `templateSlug` to each day. Are there any readers the author missed? Are the new comments accurate?

## Evidence gathered (shared by all advisors)
- **Callers.** `rotationContext()` has one caller, `tandem.html:3954`, which passes the result to `getProgram`. Inside programs.js, `rotation` is only passed along or read as `.week`: `programs.js:3052-3053` (`rot.week`) and `:4296` (`rotation.week`). No code spreads it, reads its keys or destructures it.
- **`.phase` reads.** Repo-wide, `.phase` appears only in comments (`programs.js:3036`, `selection-reachability-smoke.mjs:16`) and in an unrelated CSS class and `phase.subs` (`tandem.html:287`, `:5814`, where `phase` is the getPhase() object, not the rotation object).
- **Purity.** `getPhase()` and `scaledPhases()` (`tandem.html:3201-3226`) have no side effects, so removing the calls changes nothing else.
- **`authored` / `templateSlug`.** No reader anywhere in `*.js`, `*.mjs`, `*.html` or `*.ts`. The only hits are the local variable `authored` at `programs.js:4431`, `source_provenance.authored` in `author-seeds.mjs` (a seed object, not program output) and prose.
- **`.role` reads.** Every `.role` read works on template rows or generated slots, not on materialized output: doctrine.mjs:2134/2138 (seed `b.days[].exercises`), tandem.html:4252/4328/4426/4475/4577/4735 (Supabase rows and the builder state), programs.js:4440/4451 (template row `ex.role`, which is still read to compute `compound`/`isCore`), and programs.js:3218-3686 (`slot.role` / `s.role` in buildDynamicProgram).
- **Spreads.** `{..._ex}` (`tandem.html:5814`) and `resolveUserSwap` `{...ex}` (`:6878`) copy every key, but nothing downstream reads `role`, `authored` or `templateSlug`. No `Object.keys`/`for..in` runs over an ex or day.
- **Persistence.** localStorage stores only the source bundle (`tandem_adopted_program`, `:4336`, `:4492`) and a day key (`tandem_current_day`). The materialized days are never serialized, so no stale copy elsewhere can keep reading the removed fields.
- **Snapshots.** `scripts/snapshots/*.json` contain no `"role"`, `"authored"`, `"templateSlug"` or `"phase"` keys.
- **Source-text checks.** No script or CI check matches the removed source text (`authored: true`, `role: ex.role`, `phaseIdx`, `rotationContext`).
- **Edge functions.** The only `role` hit is the chat message role in expand-and-log-bug/index.ts:63, which is unrelated.
- **Detecting authored programs.** The app decides a program is authored from `AUTHORED_SOURCES.includes(cfg.programSource)` (`tandem.html:3916`, `:4014`) and `cfg.programSource === 'library'` (`:4215`), never from the day. The new programs.js comment says this correctly.
- **Stale comment.** The three-line header just above `rotationContext()` (`tandem.html:3876-3878`, left unchanged) still says "current week and phase index, so ... primary compounds rotate only at phase boundaries". It now contradicts the BUG-204 note directly below it and the function body. It was already wrong before this diff, because primaries rotate on the week via primaryBlockIndex (D15).

## Contrarian: SHIP WITH CONDITIONS
I tried to find a reader through bracket access, destructuring, spreads, the localStorage cache, snapshots and edge functions, and found none. The risk left is in the comments. The old header still says the function returns a "phase index", and the next reader will believe the header over the body. Delete or rewrite it. Also note the smoke test still passes `{week, phase}` (`selection-reachability-smoke.mjs:101`), so its input no longer matches what production sends. That is harmless because selection ignores `phase`, but a comment there would help.

## First Principles: SHIP
The goal is that every value the engine produces has an owner. These three have none. Postgres cannot hide a reader here, because the materialized days are never persisted. The comment's claim about how the app detects authored programs is true. Removing them is correct. The same audit row (`docs/control-reachability-audit-2026-09-30.md:158`) also lists `ex.constant` and `ex.supersetGroup`. Leaving them out is correct under this slice's scope lock, but that row should not be marked fully closed.

## Executor: SHIP WITH CONDITIONS
The repro is red on main, green on the fix and red again when the fix is removed. All 144 materializations are byte-identical with the three fields stripped. That is enough. The one-line edit before commit is to replace tandem.html:3876-3878 with an accurate header, or delete it, since the BUG-204 note already covers it.

## Consensus
No reader was found by any route checked: dot access, bracket access, destructuring, spreads, key iteration, localStorage, snapshots, scripts or edge functions. The materialized program is never persisted, so no reader can be hiding in Postgres. The new programs.js comment is accurate. The diff should ship once one wording issue is fixed: the stale header above `rotationContext()` at tandem.html:3876-3878 still says the function returns a phase index and that primaries rotate at phase boundaries, which contradicts the new note and the code. Two optional follow-ups: a note in selection-reachability-smoke.mjs that `phase` in its synthetic rotation is now never sent by production, and not marking the audit row's remaining items (`ex.constant`, `ex.supersetGroup`, etc.) as closed. Verdict: SHIP WITH CONDITIONS (2 of 3), SHIP (1 of 3).
