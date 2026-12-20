# Council transcript — 2026-12-06 — pre-ship, BUG-162 [C-inert] cadence pin + BUG-244 comment

Scheduled Builder, unattended. Required by loop-config `escalation.pre_ship_council_gate`.

**Format, stated plainly:** three advisors (Contrarian, First Principles, Executor), run in parallel
and independently. No peer-review round and no chairman round were run; all three converged on the
same verdict, as in the 2026-12-03 and 2026-12-05 pre-ship councils.

## Question

Should the BUG-162 change ship to main? Scope-locked by BUG-162's prompt (step 6 of the BUG-205
batch): change no RECOVERY_PARAMS value and no rounding; document that transform's 36h collapses onto
the same weekly gap as 48h; add a gate that fails a tuning change no weekly schedule would show. Plus a
comment-only BUG-244 finding (the leaderboard view's theme_color is not broken).

The advisors reviewed attempt 1 (446df5c). The Executor's review overlapped attempt 2 (0df8e68) and
reviewed both.

## Verdicts

| Advisor | Verdict | Load-bearing point |
| --- | --- | --- |
| Contrarian | SHIP WITH CONDITIONS | The BUG-244 reason "it also feeds partnerTargets" was circular. The real reasons are `hasPartner`, the partner-name fallback, and a `'#888888'` colour fallback where the view gives `'#1B5E38'`. Also flagged: the GOALS list was hard-coded, the probe reads gap and maxConsecutive together, and failures were mislabelled "BUG-30". |
| First Principles | SHIP WITH CONDITIONS | A pair-based check is blind to a goal whose gap no other goal shares. State that limit or close it, and keep BUG-162 open as "guarded, awaiting ruling": whether transform should actually be intermediate is still Kerwin's call. |
| Executor | SHIP WITH CONDITIONS (ship 0df8e68, not 446df5c) | No extraction breakage: no `};` or `sameGroupHours:` text in the new comment, D20 and daylabel/program-start smokes pass, check floor unchanged at 95, nothing Node-20-specific. The trailing `// intermediate` comment on transform now contradicts the block below it. |

## Independent verifier

- **Attempt 1 (446df5c): FAIL.** Moving fat_burn and maintenance together (24 -> 20) changed none of
  97,675 schedules, and the guard passed. Re-run by the author: exit 0. Logged as SC-85.
- **Attempt 2 (0df8e68): PASS.** 156 mutations, single and joint. Every hours change failed except
  numerically identical literals and a runtime assignment outside the object literal (none exists in
  tandem.html). Comment claims were checked against code and the live view. Two wordings were
  overstated: "the comment is enforced" and "only D20 sees it".

## Conditions applied before push

- BUG-244 comment: the real reasons (Contrarian).
- `Object.keys(RECOVERY_PARAMS)` instead of a goal list; the probe limit is stated; the failure header
  is relabelled (Contrarian).
- Every goal pinned, which closes both the pair blind spot and the joint hole (First Principles, verifier).
- The trailing `// intermediate` comment and the two overstated wordings are corrected (Executor, verifier 2).
- BUG-162 stays open, with no Status flip, per its own prompt and the First Principles condition.
