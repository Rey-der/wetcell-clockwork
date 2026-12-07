# Second check of the quiet start: what was found and what was done about it

Record of review RV-003, 7 Dec 2026.

**What was checked.** Commit `8515d54`: the mount option `quiet` of the browser adapter and the solver option `hold`. The aim of the change: an engine that runs after the reader has seen the page must not move it unless a hard rule is broken.

**Who checked.** An AI assistant in a separate context (AI-015 in `data/contributions.json`), another model of the same vendor as the assistant that wrote the change (AI-014). It got the commit, the intended behaviour in a few sentences and six questions to attack; it could read and run the code and was not allowed to change the repository. This is a second check, not an independent review, and no person was involved.

**How it checked (its own account).** It ran the unit tests and the browser tests of the adapter, then scripts of its own: the solver on the contract of the unit tests with two relaxations at a box of 520 by 180, 190 and 200 pixels, and the adapter on the bare fixture page in Edge, headless and headed. Its scripts are not part of the repository; the inputs are restated in `tests/unit/engine-core.test.js` and `tests/browser/engine-quiet.spec.js`. The frame counts in Q4 are the reviewer's.

**Outcome.** Three defects with a reproduction, two weaknesses, a list of gaps in the tests and two notes. All were repaired or answered on the same day in commits `f3f69c5` and `b8d8d29`. One of the weaknesses (Q4) turned out to be the main defect once a load measurement was made, and the first repair of it failed on the page it was tried on: see below.

## Findings

| Id | Kind | Finding | What was done |
| --- | --- | --- | --- |
| Q1 | defect | A window resize while the engine was mounted but off set the flag "the reader asked" and nothing cleared it. After `on()` the page was left alone as intended, but the next notice nobody asked for (fonts, the load event) counted as asked for and the parts moved | The flag is set only while the engine is on, and `on()` and `off()` clear it. Test: this sequence, and the same after `off()` |
| Q2 | defect | Relaxations add up. In a later step one candidate can hide more of the released parts than another, and a held candidate was returned although it hid the title and the action where the best candidate hid only the action. The comment promised the opposite | A held candidate stays only if it breaks nothing that the best candidate keeps. Test: every candidate of the contract held in turn at three heights; whatever stays hides no more than the best |
| Q3 | defect | "kept" was reported for a page whose own layout breaks the solver's rule on widths: a part with a declared minimum of 400 pixels at 300, and a label that must not break (`noWrap`) broken into three lines at 80 pixels. Nothing spilled, so the first check did not see it | The page's own layout is held to the declared minimum and to the narrowest width of each part in the page's own form, measured in one twin the way the minimums of the engine's forms are measured. Tests: both cases with a control each |
| Q4 | weakness, confirmed as a defect by measurement | The browser's record of paints arrives late: after content was inserted, two to three animation frames saw no entry, one of them later than the paint itself. A run in those frames took a painted page for unseen. An empty page has no entry at all | The engine no longer asks the paint record. See "Seen or not" below |
| Q5 | weakness | `held` was missing on results without a feasible candidate ("exhausted", "unsatisfiable") | Every result that was asked to hold says whether the candidate it returns is the one that was to stay. Test |
| Q6 | weakness | Gaps in the tests: a quiet start before any paint, Q1, Q3, holding across several relaxations, `held` without a feasible candidate; one assertion (`<=` on scores) could not fail | Each gap is a test now and the assertion is strict. Not tested: the limit of three followed notices together with `quiet` |
| Q7 | note | A function passed as `quiet` that throws turned every such run into the status "error" | A failing answer counts as "seen": the page is left alone. Test |
| Q8 | note | A change of the section's width that the reader causes without resizing the window (a sidebar that opens) counts as not asked for; the arrangement then stays at a very different width | Answered as a limit in the header of `src/dom/adapter.js`: the page calls `refresh()` when it wants a new choice there |

**What held, by the reviewer's account.** With `quiet` off the adapter and the solver behave as before (by reading, by the existing tests, and by comparing solver results in five environments). Excluded candidates are never held, an unknown key falls back to the best candidate, results are deterministic. A held candidate that the rendered page contradicts is excluded and replaced. "kept" always clears what the engine wrote before, and `off()` restores the status attribute.

**Not checked by the reviewer.** Hidden tabs, pages restored from the back/forward cache, documents without `performance`, browsers that do not record paints. The last two no longer matter, because the paint record is not used any more. A hidden document has a test now (the property is overridden in the test, no tab is actually hidden). A restored page was not tried.

## Seen or not

The first version asked `performance.getEntriesByType('paint')` whether the reader had seen the page. The reviewer's frame counts (Q4) said that this record is late. A load measurement on a private page outside this repository (one page, Edge through Playwright, hand-picked window sizes, each loaded once without and once with network and processor throttling: a probe, not a study result) then showed what that means in practice.

With the first version, the engine still moved the page in nine of ten local loads at the ordinary sizes: it ran in the frames in which the record was not yet there. That figure comes from the page as it was earlier that day. The page was being changed by other work during the day, so the earlier measurements are not comparable with each other; every figure in the table below was measured again in the evening on a frozen copy of the page.

Final series, frozen copy, Edge 158 through Playwright 1.65, 14 window sizes: ten ordinary ones and four flat ones at which the page's own layout hides its main button. Each size was loaded once locally and once throttled (150 ms latency, 1.6 Mbit/s, a quarter of the processor speed). The layout shift (CLS) was the same locally and throttled in every row; the web's own scale calls up to 0.1 good and above 0.25 poor.

| Start | CLS at the ten ordinary sizes | CLS at the four flat sizes | First picture (FCP), median, local / throttled | What the reader gets |
| --- | --- | --- | --- | --- |
| No engine | 0 at all ten | 0 at all four; the main button is hidden at all four | 120 ms / 1640 ms | The page's own layout |
| Engine as before (a module script, `quiet` off) | median 0.219, maximum 0.301; above 0.1 at 7, above 0.25 at 2 | median 0.246, maximum 0.266; above 0.1 at 3 | 124 ms / 1656 ms | The engine's choice, written after the first picture (by the time stamps in 6 of 10 local loads and in every throttled and flat one) |
| Quiet (the same script, `quiet` on) | 0 at all ten; the page was left alone ("kept") in all 20 loads | as before: the repair is seen (median 0.246, maximum 0.266, above 0.1 at 3) | 112 ms / 1648 ms | The page's own layout where it keeps the rules, the repair where it does not |
| Early (the script holds the first frame back, `renderHeld`) | 0 at all ten | 0 at all four | 184 ms / 2492 ms | The engine's choice as the first picture; the engine wrote before it in all 28 loads, and its choice was the one of the row "as before" in all 28 |

A sweep over 286 window sizes (the window is resized, which is a free choice in every case) gave the same status, the same arrangement and the same visibility for all three ways of starting: 283 sizes satisfiable and 3 unsatisfiable; the main button hidden at 82 sizes without the engine and at those 3 with it.

**What the early start costs.** Measured separately, the three variants in turn at three sizes, five times each, so 15 loads per variant and scenario. Against the load without the engine, the first picture of the early start came later by a median of 32 ms locally and 848 ms throttled (692 to 884). With the text files compressed (Brotli) it was 48 ms and 664 ms (576 to 1012). The quiet start showed no difference beyond the spread (median −4 and −12 ms; 0 and +4 ms compressed).

One throttled load at 1366 by 768 was taken apart. The style sheets were complete at 1288 ms. The engine's twelve files, fetched next to them over the same six connections, were complete at 1817 ms, and the page's own module scripts, which run before the trial's, at 1932 ms. The engine's first run began at about 2230 ms and took 114 ms; the first picture came at 2708 ms. In three further loads a second run of 80 to 94 ms, caused by the font and load notices, always fell before the first picture and a third around it. What happens between 1932 and 2230 ms (evaluating the scripts, the first style and layout) was not separated. Two things follow as candidates and neither was tried: one file instead of twelve, and fewer runs before the first picture.

**Limits of these figures.** One page, one browser, one machine, hand-picked sizes, one load per size in the main series: a probe that shows the direction, not a study result. The measurement files and the page stay outside this repository.

The engine cannot close that gap from inside: a module that arrives after the first frame has no synchronous way to learn that a frame was produced before it ran. It therefore stopped guessing. A visible page counts as seen, and a hidden document as unseen. Without further help a quiet engine only repairs at the start and shows its own choice after a resize.

A page can know more than the engine, and the first attempt to let it say so failed. Commit `f3f69c5` offered a "frame mark": one inline line for the page's head that set an attribute in the first animation frame. The page of the trial forbids inline scripts by its content security policy (`script-src 'self'`), so the line never ran, the engine took every load for seen, and the measurement showed it: an engine that demonstrably ran before the first picture left the page alone.

What is certain without an inline script: a module script that the page loads with `blocking="render"` holds the first frame back until it has run. A probe on the same page in Edge (six loads, three of them throttled) showed the first animation frame after the engine's first run every time. Commit `b8d8d29` therefore removed the mark and added `renderHeld(import.meta.url)` in `src/dom/seen.js`: it tells a script whether the browser honours the attribute for it, and the page passes that to `mount` as the function behind `quiet`. A browser that does not know the attribute loads the script like any other module; the helper answers false there and the engine starts quietly. That path was not tried in such a browser.

What stays unknown is stated in the adapter: that the page was shown does not say that this section was on the screen.

## Mutants

Fourteen single changes were made to the code of `f3f69c5`, one at a time, and the tests of the solver and of the quiet start were run against each: holding without the subset test, `held` always false, a resize that is not free, quiet although unseen, "kept" on the first check alone, never holding, "kept" although a rule is broken, the stale flag of Q1, a failing answer not caught, the frame mark ignored, each of the two minimums of Q3 ignored, and the paint record deciding again. Thirteen were caught by at least one test. The fourteenth (holding a candidate that is not feasible) changes nothing any more, because a candidate that breaks nothing the best one keeps is feasible wherever the best one is. Two of the fourteen concerned the frame mark and the paint record and went with them. Four more were made to `b8d8d29` (the helper always true, any token of the attribute, any script, a hidden document counted as seen); all four were caught.
