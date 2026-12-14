# Council transcript — 2026-12-14 — pre-ship, BUG-298 (cap notice refresh on Setup apply / deleteSet)

Scheduled Builder, unattended. The `escalation.pre_ship_council_gate` review was trimmed to three
advisors run in parallel: Contrarian, First Principles and Executor. This follows the BUG-206 and
BUG-236 pre-ship pattern. There was no anonymized peer-review round. The synthesis below is the
Builder's own.

**Question.** Should the BUG-298 fix ship to main: ship, ship with conditions, or not ship?

The fix (tandem.html):
1. `applySetupSelection()` refreshes every `#oneoffDay .db-cap-note` in place after `renderProgramViews()`.
2. `deleteSet()` calls `refreshDbCapNote(id)`.
3. `refreshDbCapNote()` reads every `<id>-w<digits>` input on the card, so it no longer stops at a gap.

Load is untouched.

Evidence before the review:
- Guard D8a-e: 5 FAIL before the fix, 19/19 PASS after.
- Each piece of the fix was reverted on its own, and each one turned its own assertion red.
- Independent verifier: PASS.

## Votes

| Advisor | Vote | Conditions |
|---|---|---|
| Contrarian | SHIP WITH CONDITIONS | `verify` prints ALL N CHECKS PASS; fix the comment that says the notice "describes the prescription" (refresh reads typed values); file or close the bodyweight-row gate mismatch that `deleteSet` now reaches on weekly cards; should/could/did in the commit and on Notion |
| First Principles | SHIP WITH CONDITIONS | `verify` green; file the parked load-above-cap question for one-off days as its own tracker item, not only a code comment; keep the P1 addSet id bug open and linked |
| Executor | SHIP WITH CONDITIONS | `verify` and `validate:personas` green on the final tree; audit and stated limits in the commit body; watch CI and Netlify, and revert with a new commit on failure |

**Consensus: 3/3 SHIP WITH CONDITIONS.**

## Conditions and what was done

- **verify green.** The final tree's run is quoted in the commit body.
- **Comment fixed.** The `refreshDbCapNote` and `dbCapNoteInner` docblocks and the guard header now say the recompute reads typed values. Typing alone does not trigger a recompute.
- **Bodyweight-row gate closed, not filed.** `refreshDbCapNote` now counts only `data-unit="reps"` rows, the same gate the render uses. New assertion [D8f]: PASS with the gate. Removing only that line turns [D8f] FAIL. The file was restored by copy, per SC-40.
- **Load-above-cap on one-off days filed as its own item.** It is a Parked-for-Kerwin Auto-Fix Ledger row with a question. BUG-206's load half was already parked.
- **addSet duplicate-id bug filed** as a new P1 Bug & QA Log row, 2026-12-14.
- **Should/could/did** is in the commit body and the Bug Log Code Fix note.
- **CI and Netlify** are watched after the push.

## Advisor notes worth keeping

- **Contrarian** checked whether a one-off card and a weekly card could share an id. They cannot: generated one-offs are `oneoff-<key>-<i>` (programs.js) and saved one-offs keep that day object.
- **First Principles:** the notice is now honest, but the user still does the arithmetic. The load question must stay visible.
- **Executor:** the duplicate ids from the P1 addSet bug do not break the new reader. `querySelectorAll` sees every input.
