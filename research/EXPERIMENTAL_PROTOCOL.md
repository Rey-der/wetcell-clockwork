# Experimental protocol

Fixed on 6 Dec 2026, before any experiment ran. A change after a run needs an entry in the decision log; the earlier version stays in git.

## 1. Architectures

A1 breakpoints, A2 native CSS, A3 engine with a hand-written profile, A4 engine with a model-derived profile, A5 derived and human-calibrated. Same HTML, same content, same fonts, same browser for all. Definitions: [../IMPLEMENTATION_PLAN.md](../IMPLEMENTATION_PLAN.md), section 5.1.

## 2. Factors

| Factor | Levels |
| --- | --- |
| Window width, height, aspect ratio | the geometry sets of section 3 |
| Content volume | C0 base; C1 long (headline and paragraphs about doubled); C2 long unbreakable words; C5 reduced (no supporting text) |
| Information density, component count | C3 five figures instead of three; C6 two extra detail blocks |
| Language | C4 German text (longer words and sentences) |
| Typography | T0 base; T1 root size 125 %; T2 text 200 % |
| Protected area | R0 visual at 30 % of the reference box, tolerance ±5 points, hard; R1 no area rule; R2 deliberately conflicting (60 % together with the text minimum) |
| Aesthetic target | profiles: hand-written default; generated profiles of E2; calibrated profiles of E4 |

Not every combination runs. Each experiment states its cells.

## 3. Geometry sets

Produced by `experiments/geometry.js` from fixed constants, so that no case is picked by hand after seeing results.

- Development set D (reference states and tuning may use it): widths 360, 768, 1280, 1920; heights 480, 800, 1080; all 12 pairs.
- Holdout set H (never inspected while tuning): 40 pairs from the Halton sequence (bases 2 and 3, starting index 20), mapped log-uniformly to widths 320–2560 and heights 360–1440.
- Extreme set X (reported separately as extrapolation): 2560×400, 1920×360, 3440×1440, 320×1200, 400×1400, 600×360, 320×480, 1100×380.
- Boundary cases: added by the harness around every structure switch it detects along resize paths (±1, ±8, ±24 px).

Sizes are viewport sizes in CSS pixels at device scale factor 1. The reference box of a section is the viewport minus the bars the page declares as covers (decision D-012).

## 4. Objective measures (per rendered state)

| ID | Measure | Definition |
| --- | --- | --- |
| M1 | hard-rule violations | count and names, evaluated on rendered boxes by the same rule code for every architecture |
| M2 | clipped mandatory content | pixels of a mandatory component outside its scroll container or cut by `overflow` |
| M3 | overlap | summed intersection area of component boxes |
| M4 | horizontal overflow | document `scrollWidth − clientWidth` |
| M5 | reading-order inversions | pairs whose visual order contradicts the required order |
| M6 | group contiguity | groups whose members are not adjacent |
| M7 | initially visible mandatory content | share of mandatory component area inside the reference box without scrolling |
| M8 | measure | share of text blocks with 45–75 characters per line (average line) |
| M9 | free space | share of the reference box not covered by component boxes |
| M10 | vertical fit | content height divided by reference height; above 1 means scrolling |
| M11 | area-share deviation | protected visual: absolute difference to the target share, in points |
| M12 | switches along a path | structure changes while resizing along a fixed path, and reversals when the path oscillates |
| M13 | solve time | milliseconds per decision (engine only) |
| M14 | small targets | interactive elements below 24×24 CSS px |

Reported per measure, with medians and ranges. No combined score.

## 5. Experiments

E1 Geometry and content sweep. Architectures A1–A3 (A4, A5 when they exist) × sets D, H, X × content C0–C6 (C0 with T0–T2) × rule R0. Output: M1–M11, M14, pictures. Tests H2 and H5.

E2 Parameter recovery. 24 parameter vectors from a seeded Latin hypercube over the six profile parameters; each rendered as a board of four geometries. Extractors: at least two different models; each sees only the board and the parameter definitions and returns value and uncertainty per parameter. Baselines: range midpoint; estimates reassigned at random (1,000 permutations). Analysis: Spearman correlation with bootstrap interval, mean absolute error. Tests H1. The extractor's instructions and the model versions are logged; an extractor that had access to the generating files is void.

E3 Generalisation of derived profiles. The profile recovered in E2 for a target board (or derived from a real reference) drives the engine as A4 on sets H and X with content C0, C1, C4. Compared with A2 and A3 on M1–M11, and with a model's ranking of candidates for the agreement measure. Tests H2 and H4.

E4 Preference calibration. Simulation: hidden weights drawn from a seeded generator, logistic choice noise at three levels, N = 5, 10, 20, 40 comparisons, 50 repetitions; method: a logistic (Bradley–Terry type) fit of weight differences; reported: held-out accuracy and weight error against N. People: at most 40 pairs per person in the comparison view, random order, sources hidden, six repeated pairs. Tests H3.

E5 Runtime independence. Static scan of the shipped modules for network and model access; a browser run with request logging; repeated solves on recorded inputs compared bit for bit. Tests H4.

E6 Constraint preservation. For every state of E1 the full candidate set is enumerated; chosen-candidate feasibility is compared with exhaustive feasibility; soft weights and dials are perturbed (seeded, 20 draws per state on a subsample); predicted and rendered feasibility are compared. Rule R2 must take the conflict path. Tests H5.

E7 Efficiency. Solve time over resize paths (first load and continuous resize separately), unthrottled and at four-fold processor throttling; long tasks; bytes shipped; request count. Device and browser versions recorded. Tests H6.

E8 Ablations, each changing one thing against A3: continuous ratios in place of the finite set; no interpolation (constant parameters); no switch penalty; no post-layout verification; reference states replaced by nearest-reference lookup (the "hidden breakpoint" variant). Compared on E1 measures and M12.

E9 Dial audit. One-at-a-time and pairwise perturbation of the six parameters at the development geometries; effect measured on rendered boxes (which measures move, by how much, and whether two dials move the same thing). Dials without an independent visible effect are removed or merged.

## 6. Blinding and randomisation

- Geometry and content cases are generated, not chosen.
- In comparisons by people, pair order and left/right position are randomised from a logged seed; the architecture behind a picture is hidden.
- Model-based ranking uses pictures with neutral file names and a model that did not derive the profile under test, where one is available; its use is logged.

## 7. Logging

Every run appends to [EXPERIMENT_LOG.md](EXPERIMENT_LOG.md): date, experiment, git commit, command, parameters and seeds, model names and versions if any, where the raw data lies, and a one-line outcome. Raw data lives under `experiments/data/<run>/`. A seed makes a run repeatable; it is never a design profile.

## 8. Analysis rules

- Thresholds are those in [HYPOTHESES.md](HYPOTHESES.md).
- A result that contradicts a hypothesis goes to [NEGATIVE_RESULTS.md](NEGATIVE_RESULTS.md) as well as to the results.
- Finite samples are evidence about the sampled cases, not a proof for all sizes.
