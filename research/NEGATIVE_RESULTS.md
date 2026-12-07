<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Negative results

Failed hypotheses, approaches that did not work, limits and things that could not be shown. Recorded with the same care as successes.

## Several well-known attributions could not be verified (2026-12-06, limit-found)

- Question: Which scientific sources can the credits name as fact?
- What happened: A web verification of 45 items confirmed most bibliographic data, but not these: the 'two great treasures' sentence as Kepler's own (earliest source found: Fink 1890); the exact consonance list of Harmonices Mundi, Book III; where Pareto states the optimum; that Zadeh 1963 establishes weighted-sum scalarisation; Bringhurst's line-length range from the book itself.
- Evidence: `file:research/sources/2026-12-06-credits-verification.md`
- Uncertainty: Publisher pages were partly unreachable; DOI metadata confirms bibliographic data, not the content of a paper.
- Consequence: The credits will name only what is verified and list the rest as unverified. The Kepler sentence is not used.

## No Anthropic programme fits the project cleanly (2026-12-06, negative-result)

- Question: Which funding programmes exist that this project could apply to?
- What happened: Of ten programmes found, only AI for Science fits in part (API credits, rolling). The fellowships are full-time and bound to the US, UK or Canada; the researcher access programme is limited to safety and alignment; the open-source programme has usage thresholds a new project does not meet.
- Evidence: `file:research/sources/2026-12-06-anthropic-programmes.md`
- Uncertainty: The pages conflict on who may apply and on the credit ceiling; quotations came through a summarising fetch and must be re-read before use.
- Consequence: The application draft targets AI for Science and states the weak points (no institutional affiliation, not a natural science).

## Native CSS is ahead of breakpoints in direction; the size of the advantage is not settled (2026-12-06, limit-found)

- Question: Does the native CSS baseline keep mandatory content visible in more unseen window sizes than the breakpoint baseline?
- What happened: 27 against 20 of 48 states fully visible, a difference of 14.6 points with a 95 % interval from 6.3 to 25.0. The interval excludes zero but reaches below the practical threshold of 10 points fixed beforehand.
- Evidence: `finding:F-002`, `run:R-0004`, `run:R-0006`
- Uncertainty: One section, one content variant, one browser; both stylesheets written inside the project.
- Consequence: The statement allowed is: A2 is ahead. Not allowed: A2 is ahead by at least 10 points.

## Native CSS drops the call to action in short, wide windows while keeping lower priorities visible (2026-12-06, limit-found)

- Question: Where do the CSS baselines lose mandatory content?
- What happened: In 6 of 48 states, all 360 to 435 px high and at least 1100 px wide, the native CSS baseline pushed the action partly or wholly below the fold while the visual and the figures stayed fully visible. All losses of either baseline happened below 923 px height; none sideways.
- Evidence: `finding:F-004`, `run:R-0004`, `run:R-0005`
- Uncertainty: Exploratory: seen after the run, no threshold fixed beforehand; one author's stylesheet.
- Consequence: This is a concrete case the engine has to solve: priority before proportion in low windows.

## A second check refuted six of nine claims about the first solver; the findings are repaired and each is a test (2026-12-07, failure)

- Question: Does the first solver do what its author claimed: feasibility before score, reading order kept, a grid that reproduces the cells, contracts it can handle?
- What happened: Another AI assistant in a separate context attacked nine claims with random contracts and hand-made cases (review RV-002). One claim held; six were refuted with reproductions. The most serious: a valid arrangement could be shown in an order that reads against the declared one, and a mandatory region left of or above the visible box counted as visible. All findings with a reproduction were repaired the same day; reading order is now a hard rule checked on the geometry of every candidate (D-019), and a contract is bounded (D-020). 14 unit tests, among them 3,000 random contracts compared with a second layout, and 10 browser tests were added.
- Evidence: `review:RV-002`, `file:research/sources/2026-12-07-solver-second-check.md`, `check:CHK-engine-review`, `check:CHK-engine-browser`, `decision:D-019`, `decision:D-020`
- Uncertainty: The second check is not an independent review: same vendor's model family as the author, no person. The adapter was read by the reviewer, not run; its repairs are tested in one browser. The order rule is a geometric rule of thumb that has not been compared with how people read. Passing random tests does not show the absence of further defects.
- Consequence: No milestone and no hypothesis changes. The first engine was wrong in ways its author's tests did not show; statements about it rest on the repaired state from commit b7592b1 on. The local website trial has to be repeated with the repaired engine before its numbers are quoted.

## The checks of a contract and a profile accept field names they do not know (2026-12-07, limit-found)

- Question: Does a contract that passes the check carry every rule its author wrote into it?
- What happened: No. Tried with validateContract on 2026-12-07: a component with minInlin instead of minInline, gapbefore instead of gapBefore, a row with split instead of splits, a top-level relaxation or fallBack, and an arrangement with costs instead of cost are accepted, and the rule or cost is absent without notice. A profile with switchpenalty next to the valid field is accepted as well. This is the class of finding S7 of the second check, one level up: there a wrong type switched a rule off, here a wrong name does.
- Evidence: `file:research/UX_PRINCIPLES_FEASIBILITY.md`, `file:research/LIMITATIONS.md`, `task:P1.5`
- Uncertainty: Six misspellings were tried, not all fields. The trial is described in the analysis and is not yet a test in the repository.
- Consequence: A contract can look valid and lack a minimum width, a gap, a restriction of proportions, its relaxations or its fallback. Recorded as limitation 14 and task P1.5.

## Two ways of learning whether the reader has seen the page failed: the record of paints is late, and an inline mark is blocked by a strict content security policy (2026-12-07, failure)

- Question: Can an engine that starts late find out whether a frame was shown before it ran?
- What happened: Not by itself. The first version asked the browser's record of paints. The record arrives one to three frames late (review RV-003, finding Q4), and in the first load measurement the engine still moved the page in nine of ten local loads. The repair, one inline line in the head of the page that marks the first frame, never ran on the page of the trial: its content security policy allows scripts from its own files only. The engine then took every load for seen and left a page alone that it had reached before the first picture. Both were removed. The engine now takes a visible page as seen unless the page says otherwise through a function, and a script that holds the first frame back can say so with certainty (renderHeld in src/dom/seen.js).
- Evidence: `file:research/sources/2026-12-07-quiet-start-second-check.md`, `review:RV-003`, `file:src/dom/seen.js`, `file:src/dom/adapter.js`
- Uncertainty: The frame counts are the reviewer's, taken on the fixture page in Edge; other browsers were not tried. The figure of nine in ten comes from a page that was being changed during that day.
- Consequence: The start no longer depends on a record that the browser writes late. A quiet engine that is loaded late shows its own choice only where the page breaks a rule or after a resize.

## Holding the first frame back for the engine cost 0.7 to 0.85 s on a throttled connection in the trial (2026-12-07, limit-found)

- Question: What does it cost to let the engine choose before the first picture?
- What happened: Measured with the variants in turn, 15 loads per variant and scenario: the first picture came later than without the engine by a median of 32 ms locally and 848 ms throttled (692 to 884 ms); with compressed files 48 ms and 664 ms (576 to 1012 ms). The quiet start showed no difference beyond the spread. One throttled load taken apart: the style sheets were complete at 1288 ms, the engine's twelve files at 1817 ms, the page's own module scripts at 1932 ms; the first run began at about 2230 ms and took 114 ms; the first picture came at 2708 ms. In three further loads a second run of 80 to 94 ms fell before the first picture.
- Evidence: `file:research/sources/2026-12-07-quiet-start-second-check.md`, `task:P2.5`, `file:research/LIMITATIONS.md`
- Uncertainty: One page, one machine, one throttling profile (150 ms latency, 1.6 Mbit/s, a quarter of the processor speed). The engine came as twelve separate files over HTTP/1.1. The time between the last file and the first run was not separated, and no remedy was tried.
- Consequence: The early start is not free on a slow connection; the quiet start is. Which of the two a page uses is a trade between the first picture and the engine's choice in it, and it is the owner's decision.

## The comfort goal saturates, so cost cannot mark a form of last resort (2026-12-07, limit-found)

- Question: Can an author add a form for a tiny box by giving it a high cost?
- What happened: No. Comfort is one minus the summed cost of a candidate, capped at zero, so the most reduced designed form and a still smaller one end at the same value, and the other goals then favour the smaller form wherever both fit. On the page of the trial, with the reserve marks taken off its final contract, the engine chose another form at 69 of the 71 ordinary window sizes where it shows a reduced density, and at 1 of 18 common sizes. The first version of the check that a contract is not made of reserves only could also be passed by restricting an arrangement to a reserve option (review RV-004, round 2); that is repaired.
- Evidence: `file:research/sources/2026-12-07-edges-second-check.md`, `decision:D-022`, `review:RV-004`, `file:src/core/solve.js`, `check:CHK-engine-core`
- Uncertainty: The figures are from one page and one contract, each size loaded once. Whether a goal that does not saturate would serve as well as a separate standing was not tried.
- Consequence: Reserve is a standing beside the score, not a part of it. A study that compares forms at one size cannot use a reserve as a candidate; it is then a second condition (decision D-022).
