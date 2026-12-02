# Pre-ship council — BUG-236, home-tier Band Overhead Press (2026-12-02)

Scheduled Builder cycle, unattended. Brief: the candidate diff (8bf14d7 working tree) plus one open
fork — BUG-231's A5 ratchet failed on 8 NEW forced cells (`{build_muscle, fat_burn, maintenance,
transform}/2d/{male,female}/home — anterior_delt`). Options: A ship + justify the growth in writing,
B hold until the engine splits delt volume, C other. Three advisors, each told to verify by running
code; no peer-review or chairman round (votes converged), stated here rather than implied.

## Votes

| Advisor | Vote | What they verified | Condition |
|---|---|---|---|
| Executor / process | A | Ran per-exercise-cap smoke (exactly the 8 cells, 140 vs 132); fixture already pins strength/2d/home anterior_delt; the gate's own text sanctions written growth via --write-fixture; traced SC-68 load (seedWeight 0, no alias -> no prescribed weight) | List the 8 cells; update DOCTRINE.md's "132"; file the band-press -> OHP-1RM seam as Needs Human; re-run gates after the fixture write |
| First-principles / science | A | Ran the cap smoke on HEAD vs candidate: lifts >6 sets 698 -> 590, at 11 sets 72 -> 24 (stacking FELL); the 8 cells moved from D6d's below-MEV list | Soften the Saeterbakken wording (abstract names no single prime mover); commit body cites the numbers and muscle_tag_rescope |
| Contrarian | A (blocking condition) | Ran allForcedTokens: press is forced on BOTH anterior_delt and lateral_delt; weekly credit anterior 12-15 (>MEV via Push-Up secondary), lateral 8-10 (= MEV from the press alone) | Name lateral_delt as the binding muscle; the related lift is Band Lateral Raise, not Band Front Raise; file the split as a follow-up |

## Verdict
A, 3/3. All conditions applied in b9c7380: wording softened (comment + why), DOCTRINE.md D33/D35 counts
updated 132 -> 140 with the reason, fixture regenerated only via `--write-fixture`, lateral_delt named
as binding (verified by re-running the contrarian's script), gates re-run: verify ALL 92 CHECKS PASS,
validate:personas 13650 programs / 1050 base combos PASS. Follow-ups filed as Bug & QA Log rows.
