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
