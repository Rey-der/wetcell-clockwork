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
