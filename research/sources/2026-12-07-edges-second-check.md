# The engine at the edges: what was built, what a second check found, what a probe showed

Record of review RV-004, 7 Dec 2026.

**The question.** Does the engine work in very small and in very wide windows, and if not, what is missing?

**What was there.** On its own demo page the engine already stayed inside its rules at ten very small windows (200 by 240 to 1920 by 300 pixels) and five very wide ones (2560 to 7680 pixels wide): it reported a status, named what it could not keep, left nothing behind, and showed what it had predicted. That is now a browser test (`tests/browser/engine-edges.spec.js`). It says nothing about whether those layouts are good.

**What was missing.** A way for an author to add forms for the edges without disturbing everything else. Two reasons:

1. *Cost cannot express a last resort.* The comfort goal is one minus the summed cost of a candidate, capped at zero. The most reduced designed form of a contract typically sits at that cap already, so a still smaller form for a tiny box gets the same comfort. The other goals (how much is visible, how well the content fits) then favour the smaller form wherever both are feasible. Tried on the private page of the trial, with its final contract and the reserve marks taken off: at 69 of the 71 ordinary window sizes where the engine shows one of the two reduced densities, it then chose another form, the smallest density in one column, in place of the designed one. At 18 common sizes from 360 by 640 to 2560 by 1440 the choice changed at one. The unit test "a reserve changes nothing where the contract can be met without it" shows the same on the test contract.
2. *The reading order is one list.* In a small box a long optional part between two mandatory ones pushes the second mandatory part out of sight, and no arrangement may show it earlier.

**What was built.** Two optional fields of the contract (decision D-022):

- `reserve: true` on an arrangement or a variant option. Candidates that use a reserve are considered only if no other candidate is feasible, in every relaxation step and before the next relaxation.
- `alternativeOrders`: further reading orders of the same components. An arrangement and the geometry of a candidate must follow one permitted order as a whole. The result names the order (`geometry.orderIndex`; `null` where none is followed), and the check of the rendered page uses the same orders. The DOM order never changes.

## The second check

**Who checked.** An AI assistant in a separate context (AI-017 in `data/contributions.json`), another model of the same vendor as the assistant that wrote the change (AI-016). It could read and run the code and was not allowed to change the repository. It ran the unit tests and scripts of its own, among them a comparison of 4,000 random contracts with the core before the change; it ran no browser tests, so what it says about the adapter comes from reading the code. Its scripts are not part of the repository. This is a second check, not an independent review, and no person was involved.

### Round 1: alternative reading orders (commit `c9aede5`)

| Id | Kind | Finding | What was done |
| --- | --- | --- | --- |
| E1 | defect | An alternative order with a hole (a sparse list, which JSON cannot express but JavaScript can) passed the check, because `every` skips holes. The component at the hole was then outside the order: with `readingOrder` a, b, c, the alternative `[, 'b', 'c']` and a stack b, c, a, the contract was valid and the solver called it satisfiable | The list is spread before it is checked. Test: a hole and a `null` entry are refused |
| E2 | weakness | In a forced fallback the result named the nearest order although the geometry did not follow it, against the stated meaning of the field | The field is `geometry.orderIndex` and is `null` where no permitted order is followed. Test |
| E3 | note | The declared order gets no preference in the score: a tree written in the declared order whose geometry happens to read as an alternative is accepted at no cost | By design, now stated in `src/core/contract.js`: whether a form in an alternative order is taken is decided by the cost or the reserve standing of its arrangement |
| E4 | note, older than this change | With every component declared `orderFree`, a `readingOrder` that is a string passed the check and the solver threw | `readingOrder` must be a list. Test |
| E5 | test gaps | One assertion could not fail (the order index of a contract without alternatives); nothing tested the index in a fallback result; a test name said "declared order" where the body checked the permitted orders | The assertion was removed, the fallback is tested, the edge test checks the index against the declared order, and the adapter test compares the index read from the page with the predicted one |
| E6 | weakness, reasoned from the code, not tried | The check of the rendered page accepts any permitted order and does not compare it with the predicted one. The solver reads without regard to the direction of the text, the adapter with it, so on a page that reads from right to left the two can follow different permitted orders | Answered, not repaired: every permitted order is one the author accepts, and the check now reports which one the page follows (`orderIndex`). Recorded as part of limitation 16 |

**What held in round 1, by the reviewer's account.** No accepted tree or geometry followed a mixture of two orders (4,000 random contracts with order-free components, alignments, parts without height and shuffled trees). `nearestOrder` was right on ties, empty lists and ids present on one side only. Entries that are `null`, nested, numbers or objects, more than eight orders, and order-free ids inside an alternative were refused. Without `alternativeOrders`, validation results, error texts and solver results were identical to the core before the change. Nothing in the demo, the tools or the cockpit reads the new field.

### Round 2: the repairs and the reserve forms (commit `b514076`)

The reviewer again read and ran only the core and its unit tests, this time with 3,423 random contracts that were satisfiable without reserves and got reserve arrangements and options inserted at random positions, together with a random previous candidate, exclusions and a candidate to hold.

| Id | Kind | Finding | What was done |
| --- | --- | --- | --- |
| E7 | weakness | The check that a contract is not made of reserves only looked at the flags, not at what the arrangements can reach: one arrangement without the flag, restricted by `with` to a reserve option, passed, and every candidate of that contract was a reserve | Validation now asks for one arrangement that is no reserve and that every variant leaves an option that is none. Test, with the opposite case (one restricted arrangement beside others stays valid) |
| E8 | weakness of wording | A reserve also stands in for a designed form that is excluded, not only where none is feasible. Without the reserve the result was `exhausted`, with it `satisfiable`. For the adapter that means: where the designed forms fail the check of the rendered page, a reserve is tried before the section is reported as unverified | Kept, by decision: a form that keeps the rules on the page is worth more than none, which is the same reasoning that puts a reserve before a relaxation. The wording in `src/core/contract.js` and `src/core/solve.js` now says "feasible and not excluded". A test pins it. The consequence for the adapter is reasoned from the code and was not tried in a browser |
| E9 | note | A fallback that leaves a variant open takes its first listed option, which can be a reserve. Only results with the status `unsatisfiable` are affected | Not changed: the fallback is shown only where nothing keeps the rules, and the result says that it is a reserve. Stated in `src/core/solve.js`; a test covers a fallback that is a reserve form |
| E10 | note | The counts of a result include the reserve forms while the ranking lists only the forms that were ranked; reserve forms count towards the limit of 2,048 candidates, so adding some can make a contract invalid | Stated in both files |
| E11 | test gaps | The test "inside a relaxed step the designed forms come first" did not assert that the reserve was feasible there; the test "a reserve changes nothing" used no previous candidate, no exclusion and no hold; nothing tested E7 or a reserve in the fallback | The premise is asserted (as an ordinary form the reserve is the one taken in that box); the grid test now also runs with a held form in a grown box and after the chosen form is excluded; tests for E7 and E9 as above |

**What held in round 2, by the reviewer's account.** The three repairs of round 1. Adding reserves changed nothing where the contract was satisfiable without them: status, candidate, score, geometry and the hold flag were identical in all 3,423 cases. A held reserve cannot hide a released part that the best designed form shows and cannot need a relaxation a designed form avoids. Among themselves the designed candidates keep their order when reserves are added.

**Not checked in either round.** The adapter and the demo in a browser, by the reviewer. Those are covered by the project's own browser tests only.

## Mutants

Twenty-three single changes were made to the code after the repairs of round 2, one at a time, and the unit tests of the core and the browser tests of the adapter were run against each: the alternatives ignored (in the helper, in the solver, in the check of the tree, in the check of the page), any alternative excusing everything, an alternative that need not list the same components, a repeated order, a hole, no limit on the number of orders, a tie going to the later order, the index always zero, the index claimed in a fallback (solver and page), `readingOrder` as a string, a reserve competing like any form, a reserve never taken, a reserve option or a reserve arrangement not counted as one, the result not saying that a reserve is shown, a contract of reserves only (by its flags, by what its arrangements reach, with the restriction ignored, with a reserve arrangement counted as designed). All twenty-three were caught, twenty-one by a unit test and two by a browser test. The script that makes the changes is not part of the repository.

## A probe on a private page

The trial page outside this repository (one page, Edge 158 through Playwright 1.65, a frozen copy of the page, the window resized from size to size: a probe, not a study result) got two reserve forms: a fourth, smallest density, and an arrangement that shows the action before the introduction, with that order permitted as an alternative.

| Grid | Without the engine | Engine before | Engine with the reserve forms |
| --- | --- | --- | --- |
| 70 sizes at the edges (200 to 320 pixels wide by 240 to 653 high, fifteen low landscape sizes, fifteen sizes from 2560 to 7680 wide): a mandatory part hidden | at 55 | at 37 (40 reported unsatisfiable) | at 0 (70 satisfiable) |
| 286 ordinary sizes (320 to 2560 wide, 360 to 1080 high): a mandatory part hidden | at 82 | at 3 (3 reported unsatisfiable) | at 0 (286 satisfiable) |

At the 283 ordinary sizes that were satisfiable before, the engine chose the same candidate as before, at every one. The three others now get the smallest density. In the grid at the edges the reserve arrangement was shown at 24 sizes.

What the probe also showed is a limit of the engine's reach, not of its rules: at very wide windows the text column of that page became narrower as the window grew, because the page's own side padding grows with the window while the section's width is capped. The engine works in the box it is given. The trial holds the padding still beyond a certain window width in its own stylesheet; that is a correction of the page, not something the engine did.

**Limits of these figures.** One page, one browser, one machine, hand-picked sizes, one pass per grid. The reserve forms of the trial were written for it and have not been judged by a person. The measurement files and the page stay outside this repository.
