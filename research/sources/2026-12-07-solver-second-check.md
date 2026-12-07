# Second check of the first solver: what was refuted and what was done about it

Record of review RV-002, 7 Dec 2026.

**Who checked.** An AI assistant in a separate context (AI-011 in `data/contributions.json`). It got the code of `src/core` and `src/dom`, nine claims about it, and the task to refute them; it did not get the author's reasoning and was not allowed to change the repository. This is a second check, not an independent review: the assistant comes from the same vendor's model family as the assistant that wrote the code (AI-010), and no person was involved.

**How it checked (its own account).** About 16,000 random valid contracts in four batches, each solved and re-laid out by a reference evaluator it wrote itself, plus hand-made cases. Two batches left out sub-pixel sizes and regions with negative offsets, to separate findings that need such inputs from findings that do not. The adapter was read, not run. The counts in this record are the reviewer's; they were not recounted.

**Outcome.** Six of the nine claims did not hold. All findings with a reproduction were repaired on the same day (commit `b7592b1`), each with a test; the reviewer's reproduction scripts were rerun afterwards and no longer show the defects. The scripts themselves are not part of the repository: the inputs are restated in `tests/unit/engine-review.test.js` and `tests/browser/engine-adapter.spec.js`.

## The nine claims

| # | Claim | Verdict | Now |
| --- | --- | --- | --- |
| 1 | Same input, same result; the inputs are not changed | held | unchanged, still tested with frozen inputs |
| 2 | A candidate that breaks a hard rule is never returned as satisfiable | refuted (S2, S7) | repaired |
| 3 | Relaxations are tried in order and release only what they name | refuted only through S2 | repaired with S2 |
| 4 | "Unsatisfiable" names its violations and returns the declared fallback | refuted (S4, S5) | repaired |
| 5 | The geometry keeps the reading order, has no overlaps, stays in the content box | order refuted (S1); the rest held | repaired |
| 6 | The grid reproduces the cells | refuted (S3) | repaired |
| 7 | A contract that passes the check is one the solver can handle | refuted (S4, S7 to S10) | repaired |
| 8 | Every need the solver looks up was requested | refuted (S6) | repaired |
| 9 | The adapter leaves the page as it found it and cannot loop | read only; six points raised (A1 to A6) | four repaired, two answered as limits |

## Solver and contract

| Id | Finding | Cause | What was done |
| --- | --- | --- | --- |
| S1 | A valid arrangement was shown in an order that reads a, c, b for a declared order a, b, c | The depth-first order of a slicing tree was taken as its reading order. A short part beside a stack sits level with the stack's first part and is read before the second | The order is read back from the geometry of every candidate with the project's own instrument (bands, then columns); a candidate that contradicts the declared order breaks the new hard rule `order`. The check of the rendered page does the same. Decision D-019 |
| S2 | A mandatory region left of or above the visible box counted as visible | Only the lower and the right edge were tested; the adapter's check tested the left edge as well, so the two disagreed | One measure for all four edges (`outside` in `geometry.js`), used by the solver and by the check of the rendered page |
| S3 | A cell 100.2 px high got grid rows that add up to 100 px | Cell edges closer than 0.25 px were merged into one grid line | Edges are taken at a hundredth of a pixel and never merged. A cell without height gets a place whose end lies after its start |
| S4 | A fallback that names an option that does not exist passed the check; the result then had no candidate although a fallback was declared | Only the fallback's arrangement was checked | Dimension, option and the arrangement's own restriction are checked |
| S5 | "Unsatisfiable" with an empty list of violations | The result did not distinguish "nothing satisfies the rules" from "everything that does was excluded by the caller" | New status `exhausted` for the second case; `unsatisfiable` always names a violation |
| S6 | A cell 7 px wide was never measured at a measuring step of 8 px, and the only candidate was dropped as unmeasured; a fallback could come back without a geometry | Widths below one step were rounded down to 0 and skipped | Such a cell is measured at whole pixels. A cell narrower than one pixel breaks the rule `inline`. A result with a candidate always has a geometry |
| S7 | A minimum width given as text ("300px") passed the check and switched the minimum of that part off | The field was not checked; the comparison with a value that is not a number is always false | Every number in a contract and a profile has to be a finite number inside stated limits (`LIMITS` in `contract.js`) |
| S8 | Valid contracts produced infinite heights or a score that is not a number | Any positive number was accepted, including 1e308 and denormal values | as S7 |
| S9 | A tree nested 2,500 deep passed the check and overflowed the stack in the solver; at 20,000 the check itself failed | No limit on depth | Depth and number of nodes are limited; the check rejects without recursing further |
| S10 | Five variants with six options and one row gave 1.75 million candidates; the solver ran out of memory | Only the proportions of one arrangement were limited | The number of candidates of a contract is limited (2,048) |
| S11 | Ids containing `\|` made two parts share one measurement key | Keys are built by joining ids | Ids are restricted to letters, digits, `_`, `.` and `-`; a split may be named once per row |
| S12 | A need wider than its cell was narrowed without notice | No comparison | It breaks the rule `inline` |
| S13 | A measuring step that is not a whole number gave widths with rounding noise | Any number of at least 1 was accepted | The step is a whole number from 1 to 64 |

## Adapter

| Id | Finding | What was done |
| --- | --- | --- |
| A1 | A fallback without geometry made `apply` throw; the page kept half of the previous layout | The solver no longer returns such a result. Any failure of a run restores the page's own CSS and gives a result with status `error`. A section without width is left alone (`not-rendered`) |
| A2 | The copy in which content is measured dropped the section's id and inline style, so rules that name the id did not apply | The copy keeps both. Not solved, and stated in the code and in `research/LIMITATIONS.md`: rules that size a component by its position among its siblings, by the chosen arrangement, or by a percentage of the section's width as padding are not seen by the measurement |
| A3 | The adapter's own write can change the width it measured: a taller or shorter section makes the page's scrollbar come or go | A run reads the surroundings again after writing and solves for what is there. If two widths chase each other, the answer for the narrower one is kept and checked as rendered. Tested with real scrollbars |
| A4 | Switching off removed a status attribute even if the page had set it itself | It is saved and given back like every other attribute |
| A5 | The check of the rendered page and the solver used different rules for the left edge | as S2 |
| A6 | A cell without height was written as `grid-row: k / k`, which a browser reads as the next track | as S3 |

One more defect was found while writing the tests, not by the reviewer: a copied radio button took the checked state from the original in the same group. Copies of radio buttons now lose their group name.

## What stays open

- The half pixel of tolerance in the rules (`EPS`) and the one pixel in the check of the rendered page are kept. They are now named constants and part of what a rule means (decision D-016); the reviewer is right that "never" in the earlier wording was too strong.
- The reading-order instrument is a geometric rule of thumb. It is stricter than some readers would be: two columns whose gaps happen to line up are read as bands. Nobody has compared it with how people read.
- Copies are measured next to the section, in the normal flow. While they are there the page can be taller; measured sizes do not depend on that, with the exception named under A2.
- The solver assumes a contract that passed the check. Calling it with one that did not is outside what it promises.
- The adapter is tested in one browser (Edge). Zoom, right-to-left pages and sections that are not the first on their page are not tested.
- A person has not reviewed the solver. Task P4.4 stays open for that.
