# Council transcript — 2026-12-15 — pre-ship, BUG-300 (+ Set row index) and BUG-302 (logged state after delete)

Scheduled Builder, unattended. The `escalation.pre_ship_council_gate` review was trimmed to three
advisors run in parallel (Contrarian, First Principles, Executor), the same pattern as BUG-206, BUG-236
and BUG-298. There was no anonymized peer-review round. The synthesis below is the Builder's own.

## Round 1 — BUG-300 (`fc664ff`, shipped)

**Question.** Ship the fix to `addSet()`? It now numbers a new "+ Set" row one past the highest row on
the card, not from `loggedSetsMap[id].length`.

| Advisor | Vote | Conditions |
|---|---|---|
| Contrarian | SHIP WITH CONDITIONS | Add an assertion for delete → add → completion, or name it as a residual. Ticket the `deleteSet` splice. Note that `lastW` falls back to the prescribed weight after a gap. |
| First Principles | SHIP WITH CONDITIONS | File the splice as its own bug (the root fix is a map keyed by DOM index). Say in COULD that the fix is relative to the DOM. Bodyweight, timed and one-off are not covered by the gate. |
| Executor | SHIP WITH CONDITIONS | Stage the new smoke in the same commit. Wait for the verifier. Put the audit in the commit body. Watch CI and Netlify. |

**Consensus: 3/3 SHIP WITH CONDITIONS.** The Contrarian found one narrow case that got worse: delete a
middle row, + Set, log everything, and the card never completes. Before the fix the same sequence
completed, but it logged the wrong row's weight. Resolution: the splice was filed as BUG-302 and fixed
the same cycle. The `lastW` fallback is named in `fc664ff`'s body. The independent verifier PASSED (reps,
bodyweight, timed and one-off cards; the pre-fix copy failed 14 of 21).

## Round 2 — BUG-302 attempt 1 (`edcd0b9`, `673944f`)

**Question.** Ship the change? `deleteSet` clears the slot instead of splicing, and `checkExComplete`
counts the rows on the card. Completion is recomputed on delete and on + Set.

| Advisor | Vote | Conditions |
|---|---|---|
| Contrarian | SHIP WITH CONDITIONS | Name the progress-bar and pace semantics change. Flag "a card emptied by deletes never completes" as a product question. Confirm the verify/floor edits only wire the gate. |
| First Principles | SHIP WITH CONDITIONS | Commit the gate with the floor raise, and prove each piece red. Name the progress-bar change. File the stale map after a re-render as its own bug. |
| Executor | SHIP WITH CONDITIONS | Wait for the verifier. Re-run the gates on the committed tree. Audit in the body. Watch CI. |

**Consensus: 3/3 SHIP WITH CONDITIONS.** The independent verifier then **FAILED** attempt 1. `logSet()`
returns early for `oneoff-` ids, above its `checkExComplete` call, so a one-off card never recomputed
completion after a log. Not pushed to main.

## Round 3 — BUG-302 attempt 2 (`67f304c`, `615bfe9`, shipped)

**Question.** Ship attempt 2? It recomputes completion inside the one-off early return. It adds gate
cases [B6] (one-off) and [B7] (bodyweight, timed), corrects two comments, and adds SC-92.

| Advisor | Vote | Conditions |
|---|---|---|
| Contrarian | SHIP WITH CONDITIONS | Measured: log every row, re-render, + Set, then delete the new row, and the card shows complete with 0 rows logged. Weekly and one-off cards both do it. Log it as a bug with this repro, or fix it. |
| First Principles | SHIP | Checked every `return` in logSet, addSet, deleteSet and checkExComplete. Only the one-off branch mattered, and it is now fixed. Follow-up: the stale map on re-render. |
| Executor | SHIP WITH CONDITIONS | The verified diff is byte-identical to what was committed. Re-run verify on the final tree. Fast-forward push. Watch CI and revert as a new commit if red. |

**Consensus: 3/3 for shipping.** The re-render defect already existed (`loggedSetsMap` is never cleared),
but BUG-302's recompute on add and delete makes it reachable by a new path. Per the Contrarian's own
condition, it was raised to P2 with the measured repro on its Bug Log row. It was not folded in, because
attempt 2 is this story's last allowed attempt (safety.max_fix_attempts_per_story = 2). The final
`npm run verify` ran after the last edit and printed ALL 99 CHECKS PASS. The independent verifier's
attempt 2 PASSED: 458 completion checks across all 9 one-off focuses with 0 failures, while the pre-fix
file fails 378. One-off logging makes no new Supabase calls.
