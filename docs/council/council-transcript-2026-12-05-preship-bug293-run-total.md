# Pre-ship council — BUG-293 run-level insert total (2026-12-05)

**Scope of the round, stated plainly:** three advisors (Contrarian, First Principles, Executor), run in
parallel as independent subagents that each read the diff themselves. No peer-review round and no
chairman round were run, because the three votes converged (this project's standing pre-ship practice).

**Question:** SHIP or DO NOT SHIP the scripts-only change to `scripts/session-resume-lookup-error-smoke.mjs`:
a run-level `__insTotal` the per-branch reset never clears, `__maxPeriod` (longest timer period created
after the first action), a tail wait after [S6] and [S7], and new assertion [S8] total == 3.

**Evidence given to each advisor:** rAF +5000 ms / rIC +7500 ms mints after the [S7] catch and session-clock
mints on the 2nd and 4th tick in [S6] exit 0 on the pre-change smoke, exit 1 on the new smoke with only
[S8] failing, exit 0 with [S8] ablated. Measured escapes: mints after the tail (rAF 12 s, clock 8th tick),
clock-tick mints in S1/S2, timers created before the first action. Independent verifier PASS. verify
"ALL 95 CHECKS PASS"; personas 13650 programs / 1050 base combos, all rules PASS. Runtime 16.4 -> 23.2 s.

## Votes

| Advisor | Vote | Condition |
|---|---|---|
| Contrarian | SHIP | Commit and tracker say BUG-293 is NARROWED (in-window late mints), not closed; keep the measured escapes listed. Also noted: [S8] cannot say which branch minted; the tail is sized from timer periods, so rAF/idle chains are caught only inside the window; the header hard-coded "3500 ms". |
| First Principles | SHIP | The header said "30.5 s per tail at the 30 s cap" but `tail()` had no cap: implement or correct it. Keep BUG-293 open for the app-side fix (single-flight / idempotent minting); a detector is not the cure. |
| Executor | SHIP | Cap the tail and fail loudly over the cap instead of waiting unbounded: doctrine.yml has no job timeout and verify.mjs no exec timeout, so an unbounded tail would slow CI silently. Node 20 (CI) vs 22 (local) judged irrelevant: no Node-version-specific API is used. |

## Conditions applied before push

1. `TAIL_CAP_MS = 30000`; a post-mark timer period above it throws, naming the period ("run-level total
   not read"). Proven red: a 60000 ms setTimeout created and immediately cleared in startWorkoutTimer
   (a pending one is already caught earlier by quiescence) fails with that message, exit 1.
2. Header corrected: the 30.5 s figure is described as a measurement taken with a temporary clamp in a
   draft; the tail length is read live; "NARROWED, not closed" and "backstop, not a diagnosis" stated.
3. BUG-293 is moved to In Fix as narrowed, with the open residual (app-side idempotent minting; mints
   after the tail; S1/S2 clock ticks; pre-mark timers) written on the row. Not Resolved.

Gates re-run on the final tree after the conditions: verify "ALL 95 CHECKS PASS"; personas 13650 programs /
1050 base combos, "All persona-matrix rules PASS"; the clock-2nd-tick mutation still fails only [S8].
