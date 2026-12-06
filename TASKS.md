<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Tasks

Status of every work package. Definitions and acceptance criteria: [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). A status is not evidence; `done` names its evidence.

## Infrastructure

| ID | Package | Status | Depends on | Evidence or note |
| --- | --- | --- | --- | --- |
| PX.1 | Repository, licence, state files | done | – | `file:LICENSE`; `decision:D-009`; public repository, branches main and develop, push verified with git ls-remote |
| PX.2 | Scientific credits | in progress | R.1, P2.1 | `file:research/sources/2026-12-06-credits-verification.md`; sources verified; the credits file is written once the methods in the code are final |
| PX.3 | Third-party notices | planned | P2.3 | – |

## Research

| ID | Package | Status | Depends on | Evidence or note |
| --- | --- | --- | --- | --- |
| R.3 | Hypotheses operationalised | done | – | `file:research/HYPOTHESES.md`; thresholds fixed 6 Dec 2026 |
| R.4 | Experimental protocol | done | R.3 | `file:research/EXPERIMENTAL_PROTOCOL.md`; fixed 6 Dec 2026 |
| R.1 | State of the art and bibliography | in progress | – | survey delegated, result not integrated yet |
| R.7 | Funding application draft | in progress | – | `file:research/sources/2026-12-06-anthropic-programmes.md`; programme facts verified; draft not written yet |
| R.2 | Novelty analysis | planned | R.1 | – |
| R.5 | Mathematical foundations | planned | P2.1 | – |
| R.6 | Paper draft | planned | R.1 | – |
| R.8 | Reproducibility commands | planned | X.0 | – |

## Engine

| ID | Package | Status | Depends on | Evidence or note |
| --- | --- | --- | --- | --- |
| P0.1 | Discovery and inventory | done | – | `file:IMPLEMENTATION_PLAN.md`; plan section 1 |
| P0.2 | Website audit (outside the repository) | done | – | done and stored in the website's own workspace; no reference here on purpose, so it cannot count as evidence in this repository |
| P0.3 | Demo section and native CSS baseline A2 | ready | – | – |
| B.1 | Breakpoint baseline A1 | planned | P0.3 | – |
| P1.3 | Harmonic ratios and type scale | done | – | `check:CHK-unit` |
| P1.1 | Profile schema and provisional profile | ready | – | – |
| P1.2 | Contracts and conflict policy | ready | – | – |
| P2.1 | Core solver | planned | P1.1, P1.2, P1.3 | – |
| P2.2 | Reference states and interpolation | planned | P2.1 | – |
| P2.3 | Browser adapter | planned | P2.1 | – |
| P2.4 | Development view with dials and diagnostics | planned | P2.3 | – |
| P1.4 | Moodboard-to-profile procedure | planned | P1.1 | – |
| P3.1 | Hysteresis and resize paths | planned | P2.1 | – |
| P3.2 | Accessible re-parking | planned | P2.3 | – |
| P3.3 | Transitions | planned | P3.1 | – |
| P4.4 | Independent review of the core | planned | P2.1 | – |

## Cockpit

| ID | Package | Status | Depends on | Evidence or note |
| --- | --- | --- | --- | --- |
| C.1 | Cockpit data basis and status logic | done | – | `check:CHK-unit`; logic and data integrity covered by the unit tests |
| C.2 | Cockpit interface: overview and roadmap, methods and comparisons, experiments and questions, chronicle; presentation view | in progress | C.1 | interface delegated, result not integrated yet |
| C.3 | Event and report logic without duplicates | done | C.1 | `check:CHK-unit`; derived events with deterministic ids and reports that cover each event once; tested |
| C.4 | Status documents generated from the data | done | C.1 | `check:CHK-unit`; npm run docs; the generator mark is tested |
| C.5 | Checks of the cockpit's own risks | in progress | C.2, C.3 | `check:CHK-unit`; logic risks tested; interface risks (filters, comparison, links) wait for the interface |
| C.6 | First comparison P-VIS-1 with its counter-measurement | planned | P0.3, B.1 | – |

## Experiments

| ID | Package | Status | Depends on | Evidence or note |
| --- | --- | --- | --- | --- |
| X.0 | Experiment harness | planned | P2.3, B.1 | – |
| X.1 | E1 geometry and content sweep | planned | X.0 | – |
| X.2 | E2 parameter recovery | planned | X.0 | – |
| X.3 | E3 generalisation of derived profiles | planned | X.2 | – |
| X.4 | E4 preference calibration | planned | P2.1 | the human part needs a person |
| X.5 | E5 runtime independence | planned | P2.3 | – |
| X.6 | E6 constraint preservation | planned | X.0 | – |
| X.7 | E7 efficiency | planned | X.0 | – |
| X.8 | E8 ablations | planned | X.1 | – |
| X.9 | E9 dial audit | planned | X.0 | – |

## Closing

| ID | Package | Status | Depends on | Evidence or note |
| --- | --- | --- | --- | --- |
| P5.1 | Results report and integration decision | planned | X.1, X.6, X.7 | – |
| W.1 | Website trial (outside the repository) | planned | P0.2, P3.2 | – |
