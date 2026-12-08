<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Tasks

Status of every work package. Definitions and acceptance criteria: [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md). A status is not evidence; `done` names its evidence.

## Infrastructure

| ID | Package | Status | Depends on | Evidence or note |
| --- | --- | --- | --- | --- |
| PX.1 | Repository, licence, state files | done | – | `file:LICENSE`; `decision:D-009`; repository public from 6 to 8 Dec 2026 and private since, branches main and develop, push verified with git ls-remote |
| PX.2 | Scientific credits | in progress | R.1, P2.1 | `file:research/sources/2026-12-06-credits-verification.md`; sources verified; the credits file is written once the methods in the code are final |
| PX.3 | Third-party notices | planned | P2.3 | – |

## Research

| ID | Package | Status | Depends on | Evidence or note |
| --- | --- | --- | --- | --- |
| R.3 | Hypotheses operationalised | done | – | `file:research/HYPOTHESES.md`; thresholds fixed 6 Dec 2026 |
| R.4 | Experimental protocol | done | R.3 | `file:research/EXPERIMENTAL_PROTOCOL.md`; fixed 6 Dec 2026 |
| R.1 | State of the art and bibliography | in review | – | `file:research/STATE_OF_THE_ART.md`; `file:research/BIBLIOGRAPHY.bib`; `file:research/sources/2026-12-06-bibliography-spot-check.md`; 163 entries from the survey of 2026-12-06 (the bibliography has grown since), abstracts and records only; a second assistant compared 20 seeded entries with their primary records and found no differing field; full texts unread; not yet reviewed by a person |
| R.7 | Funding application draft | in progress | – | `file:research/sources/2026-12-06-anthropic-programmes.md`; programme facts verified; draft not written yet |
| R.2 | Novelty analysis | in review | R.1 | `file:research/NOVELTY_ANALYSIS.md`; no component is new; five conditional candidates; thirteen reviewer objections listed; rests on an abstract-level search |
| R.5 | Mathematical foundations | planned | P2.1 | – |
| R.6 | Paper draft | planned | R.1 | – |
| R.8 | Reproducibility commands | in progress | X.0 | `check:CHK-unit`; tests/unit/reproduce.test.js recomputes every number of the findings from the raw data; a one-command re-run of the measurement and a continuous-integration job are still open (QF.5) |
| R.9 | Read the closest prior work in full | planned | R.2 | SUPPLE and its preference elicitation, SMT-Layout, the multi-agent UI optimisation paper, ReDeCheck, the five unread candidates named in the novelty analysis; no novelty sentence is published before this |
| R.10 | Take the reviewer objections into the protocol | planned | R.2 | correction for multiple comparisons, a baseline written or reviewed by an outside practitioner, an equivalence test before a model judge is reported, an extraction test on boards the project did not render; each is a new protocol version, not an edit |
| R.11 | UX principles as formal terms: feasibility analysis | in review | P2.1 | `file:research/UX_PRINCIPLES_FEASIBILITY.md`; `file:research/sources/2026-12-07-ux-principles-sources.md`; an analysis asked for by the owner: twenty named UX principles, each with its evidence, its model and its place in the engine; a model in three layers and a staged integration are proposed, nothing is decided. 85 sources cited, 69 of them new in the bibliography; reading levels in the source record. Not yet reviewed by a person |

## Engine

| ID | Package | Status | Depends on | Evidence or note |
| --- | --- | --- | --- | --- |
| P0.1 | Discovery and inventory | done | – | `file:IMPLEMENTATION_PLAN.md`; plan section 1 |
| P0.2 | Website audit (outside the repository) | done | – | done and stored in the website's own workspace; no reference here on purpose, so it cannot count as evidence in this repository |
| P0.3 | Demo section and native CSS baseline A2 | done | – | `file:demo/index.html`; `file:baselines/a2-native.css`; `file:demo/data/contract.json`; A2 was written once, before any measurement, and is not tuned against results; the contract is partial until P1.2 |
| B.1 | Breakpoint baseline A1 | done | P0.3 | `file:baselines/a1-breakpoints.css`; written by an assistant that did not see A2 or the measuring tools |
| P1.3 | Harmonic ratios and type scale | done | – | `check:CHK-unit` |
| P1.1 | Profile schema and provisional profile | in progress | – | `file:src/core/profile.js`; `file:demo/data/profile.json`; `check:CHK-engine-core`; a profile format (cw/profile@1) with seven weighted goals, a switch advantage, the allowed ratios and a measuring step exists and is validated; the weights are set by hand. Missing against the plan: origin, meaning, range, default, uncertainty and couplings written per parameter, and the separation of observed, interpreted and fixed values |
| P1.2 | Contracts and conflict policy | in progress | – | `file:src/core/contract.js`; `file:demo/data/engine-contract.json`; `check:CHK-engine-core`; a contract format (cw/contract@1) exists and is validated: components with priority and a mandatory flag, reading order, arrangements as slicing trees, variants, permitted relaxations in order, a fallback; ids, numbers, depth and the number of candidates are bounded (D-020). Hard rules and style goals are separate (contract and profile). Missing against the plan: the reference box and the tolerances as declared fields of the contract (they are fixed in the code and described in D-016), and a written conflict policy |
| P1.5 | Contract and profile checks reject unknown field names | ready | P1.2 | found on 2026-12-07 while writing the UX-principles analysis (its section 8): a misspelt optional field such as minInlin, gapbefore, split, relaxation, fallBack or costs passes the check and the rule or cost it was meant to set is absent without notice. Needs a list of the fields that are documentation only |
| P2.1 | Core solver | in review | P1.1, P1.2, P1.3 | `file:src/core/solve.js`; `check:CHK-engine-core`; `check:CHK-engine-review`; `review:RV-002`; first solver: candidates as arrangement, consonant split and variant; hard rules before score (inline, visible, order); relaxations; fallback with named violations. A second check by another AI assistant refuted six of nine claims about it (RV-002); the findings are repaired and each is a test, among them 3,000 random contracts compared with a second layout. In review because its inputs P1.1 and P1.2 are not complete and no person has reviewed it (task P4.4) |
| P2.2 | Reference states and interpolation | planned | P2.1 | – |
| P2.3 | Browser adapter | in review | P2.1 | `file:src/dom/adapter.js`; `file:demo/engine.js`; `check:CHK-engine-browser`; `review:RV-002`; first adapter: needs measured in hidden copies, the answer written as grid lines, the rendered result checked with the solver's own measures, off() restores the stylesheet, a failed run gives the page back. Browser tests on the demo page cover the plan's four points (no observer cycle, late fonts, baseline on failure; results cannot go stale because one run is synchronous); tests on a fixture page cover the points of the second check (RV-002), among them a scrollbar that comes and goes with the arrangement. Not tested: other browsers than Edge, zoom, right-to-left, a section that is not the first on its page |
| P2.4 | Development view with dials and diagnostics | planned | P2.3 | – |
| P2.5 | Quiet start: an engine that arrives late does not move the page | in review | P2.3 | `file:src/dom/adapter.js`; `file:src/dom/seen.js`; `file:src/core/solve.js`; `check:CHK-engine-quiet`; `check:CHK-engine-core`; `review:RV-003`; `file:research/sources/2026-12-07-quiet-start-second-check.md`; mount option quiet (off by default) and solver option hold, built on 2026-12-07 after a load measurement on the local website trial showed the page jumping when the engine wrote after the first picture. With quiet, a run nobody asked for leaves the page's own layout alone while it keeps the hard rules, repairs it when it does not, and keeps a shown arrangement while it is feasible; a resize by the reader and refresh() choose freely. The engine does not guess whether the reader has seen the page: a visible page counts as seen unless the page says otherwise, which a script that holds the first frame back can do with certainty (renderHeld in src/dom/seen.js). A second AI check found three defects in the first version, all repaired and tested (RV-003). Measured on one private page in one browser only (figures in research/sources/2026-12-07-quiet-start-second-check.md); not yet reviewed by a person |
| P2.6 | Edges: forms in reserve and alternative reading orders, so that a contract can be met in very small boxes | in review | P2.3 | `file:src/core/contract.js`; `file:src/core/solve.js`; `file:src/core/geometry.js`; `file:src/dom/adapter.js`; `check:CHK-engine-core`; `check:CHK-engine-edges`; `check:CHK-engine-browser`; `review:RV-004`; `file:research/sources/2026-12-07-edges-second-check.md`; Built on 2026-12-07 after the owner asked for very small and very wide windows. On its own demo page the engine already stayed inside its rules at ten very small and five very wide windows (now a browser test). What was missing is a way for an author to add forms for the edges without disturbing the rest: the comfort goal saturates, so a form of last resort could not be told from the most reduced designed form by cost. Two additions to the contract: reserve (an arrangement or a variant option that is considered only where no other form is feasible) and alternativeOrders (further reading orders the author accepts, followed as a whole; the DOM order never changes). A second AI check in two rounds found one defect and two weaknesses, repaired and tested, and one behaviour that is kept and now stated: a reserve also stands in for a form that failed verification (RV-004). Tried on one private page in one browser; not yet reviewed by a person |
| P1.4 | Moodboard-to-profile procedure | planned | P1.1 | – |
| P3.1 | Hysteresis and resize paths | planned | P2.1 | a first advantage for the arrangement that is shown exists in the solver (profile.switchPenalty) and is unit-tested; resize paths and slow oscillation are not tested, so the task is not started |
| P3.2 | Accessible re-parking | planned | P2.3 | – |
| P3.3 | Transitions | planned | P3.1 | – |
| P4.4 | Independent review of the core | in progress | P2.1 | `review:RV-002`; `file:research/sources/2026-12-07-solver-second-check.md`; a second check by an AI assistant in a separate context is done and its findings are repaired (RV-002). That is not an independent review: same model family as the author, no person. Open: a review by a person who did not write the code |

## Cockpit

| ID | Package | Status | Depends on | Evidence or note |
| --- | --- | --- | --- | --- |
| C.1 | Cockpit data basis and status logic | done | – | `check:CHK-unit`; logic and data integrity covered by the unit tests |
| C.2 | Cockpit interface: overview and roadmap, methods and comparisons, experiments and questions, chronicle; presentation view | done | C.1 | `check:CHK-cockpit-browser`; five views and a marked demo mode; 16 browser tests in Edge; not checked in other browsers, in print or with a screen reader |
| C.3 | Event and report logic without duplicates | done | C.1 | `check:CHK-unit`; derived events with deterministic ids and reports that cover each event once; tested |
| C.4 | Status documents generated from the data | done | C.1 | `check:CHK-unit`; npm run docs; the generator mark is tested |
| C.5 | Checks of the cockpit's own risks | done | C.2, C.3 | `check:CHK-unit`; `check:CHK-cockpit-browser`; logic risks tested; interface risks (filters, comparison, links) wait for the interface |
| C.6 | First comparison P-VIS-1 with its counter-measurement | done | P0.3, B.1 | `finding:F-002`; `finding:F-003`; `decision:D-013`; protocol version 2 fixed before the first run; controls, pilot, two passes with both methods |
| V.2 | Limits of the first comparison: other content, edge cases, an attempt to refute | ready | C.6 | protocol P-VIS-2 before any run: content variants and 200 % text, widths at the breakpoints of A1 plus and minus one pixel, cases where boxes are known to be blind; feeds milestone M4 |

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
| W.1 | Website trial (outside the repository) | in progress | P0.2, P3.2 | a first local trial on one real section exists in the website's own workspace since 2026-12-07, with a switch between the page as it is and the engine. It was repeated with the repaired engine (commit b7592b1): at every window size of its sample the engine chose the same arrangement as before the repair. Since 2026-12-07 it also measures the load of the page (first picture, first write of the engine, layout shift) and was the test bed of the quiet start (P2.5). Its contract, its measurements and its pictures stay there; nothing of it is in this repository. Open: re-parking (P3.2) and the owner's judgement of the result |

## Quality

| ID | Package | Status | Depends on | Evidence or note |
| --- | --- | --- | --- | --- |
| QF.1 | Standards register with verified sources | done | – | `file:data/standards.json`; `file:research/sources/2026-12-06-standards-verification.md`; sixteen entries; versions and sources from a web-research record; the full text of no paid standard was read; no claim of conformity |
| QF.2 | Standards register in the cockpit, with status computed from evidence | done | QF.1 | `check:CHK-traceability`; `check:CHK-cockpit-browser`; view "Quality and standards" in the cockpit; the prominent status is the one the records support; browser tests on real and demo data |
| QF.3 | Traceability over stable identifiers, checked automatically | done | – | `check:CHK-traceability`; `file:data/requirements.json`; eighteen requirements with source and verification; chains from each question to milestones; gaps are listed in QUALITY.md and in the cockpit |
| QF.4 | Contributions (CRediT) and a separate record of AI assistance | done | – | `file:data/contributions.json`; `check:CHK-open-science`; the roles are the assistant's proposal and wait for the owner's confirmation; exact versions of the sub-agent models were not logged |
| QF.5 | Open-science files prepared: citation file, research object metadata, archive metadata, reproducibility job | done | QF.1 | `file:CITATION.cff`; `file:ro-crate-metadata.json`; `file:open-science/README.md`; `check:CHK-reproduce`; prepared only; ORCID, preregistration, archive deposit and the continuous-integration job are the owner's steps, listed in open-science/README.md |
| QF.6 | Quality milestones in the roadmap and quality events in the update system | done | QF.2, QF.3 | `decision:D-014`; `file:data/milestones.json`; Q1 to Q3 computed from evidence; quality-deviation, quality-validation and method-improvement are event types |
| QF.7 | Independent review of one area by someone who did not do the work | planned | QF.2 | a person outside the project, or at least a reviewer with no access to the author's reasoning; recorded with what was and was not independent |
| QF.8 | Architecture description by stakeholders, concerns and viewpoints | planned | QF.1 | follows the public outline of ISO/IEC/IEEE 42010:2022; modules get identifiers that requirements and decisions refer to |
| QF.9 | Accessibility evaluation of cockpit and demo, success criterion by success criterion | planned | C.2 | WCAG 2.2 level A and AA; automated checks as support, the judgement by a person; screen reader, contrast measurement, reflow at 320 px, a second browser |
