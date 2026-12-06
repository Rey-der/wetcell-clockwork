# Integrated research and implementation plan

Binding plan for wetCell Clockwork (working title of the research initiative: Kepler's Clockwork). It joins the engineering task and the research programme.

Single sources of truth, so that nothing is written twice:

| Question | Where it lives |
| --- | --- |
| What is planned, in which order, accepted how | this file |
| Status of work packages, roadmap, decisions, runs, findings, events, reports | `data/*.json` (decision D-010). The cockpit reads it; a milestone is reached by computation from evidence |
| Status documents | generated from the data by `npm run docs`, never edited by hand: [TASKS.md](TASKS.md), [PROJECT_STATE.md](PROJECT_STATE.md), [HANDOVER.md](HANDOVER.md), [DECISION_LOG.md](DECISION_LOG.md), [research/RESULTS.md](research/RESULTS.md), [research/EXPERIMENT_LOG.md](research/EXPERIMENT_LOG.md), [research/NEGATIVE_RESULTS.md](research/NEGATIVE_RESULTS.md) |
| Research question, vision, long-term direction | [research/RESEARCH_AGENDA.md](research/RESEARCH_AGENDA.md) |
| Hypotheses, how each can fail | [research/HYPOTHESES.md](research/HYPOTHESES.md) |
| Experiments, variables, data splits, metrics | [research/EXPERIMENTAL_PROTOCOL.md](research/EXPERIMENTAL_PROTOCOL.md); the structured essentials in `data/protocols.json` |
| Measurement methods and how they are cross-checked | `data/methods.json` |
| Performance numbers | [BENCHMARKS.md](BENCHMARKS.md) |
| System structure | [ARCHITECTURE.md](ARCHITECTURE.md); the mathematics in [research/MATHEMATICAL_FOUNDATIONS.md](research/MATHEMATICAL_FOUNDATIONS.md) |
| Who is owed credit, and for what exactly | [SCIENTIFIC_CREDITS.md](SCIENTIFIC_CREDITS.md); full references in [research/BIBLIOGRAPHY.bib](research/BIBLIOGRAPHY.bib) |

Basis: the briefs [FABLE_ADAPTIVE_LAYOUT_PROMPT.md](FABLE_ADAPTIVE_LAYOUT_PROMPT.md), [ADAPTIVE_LAYOUT_REVIEW.md](ADAPTIVE_LAYOUT_REVIEW.md) and [KEPLERS_CLOCKWORK_RESEARCH_COCKPIT_PROMPT.md](KEPLERS_CLOCKWORK_RESEARCH_COCKPIT_PROMPT.md), the project initialisation and the research initiative brief, all of 6 Dec 2026. Each later brief extends the earlier ones and replaces none of their requirements. The cockpit brief sets the current priority: an early research cockpit with traceable evidence (section 13).

## 1. Starting point (inventory of 6 Dec 2026)

- The project folder held only the two briefs: no code, no git history, no earlier plan. No GitHub repository named `wetcell-clockwork`, `keplers-clockwork` or `kepler-clockwork` existed. There is no prior validated implementation to preserve.
- No moodboard was supplied. No website code belongs to this repository.
- Tools on the development machine: Node 24, npm 11, git, GitHub CLI (authenticated), Microsoft Edge.
- Models available at development time: Claude models with vision, run as coordinating session and as sub-agents. No model is available or wanted at runtime.

## 2. Research question and engineering goal

Research question: can multimodal foundation models discover, formulate and calibrate mathematical design systems that generalise human aesthetic preferences beyond their original visual references, without requiring continuous AI inference?

Engineering goal (the first test bed): a layout computed from available width AND height, measured content need, semantic relations and design rules, for windows of any shape. The chain: a vision model proposes an editable design profile → a few reference states → computed intermediate states and structure switches → a few dials → explicit hard rules that protect content → other content arranges around it or moves into pre-approved compact or collapsible forms.

All six hypotheses (H1 extraction, H2 generalisation, H3 calibration, H4 deterministic transfer, H5 constraint preservation, H6 efficiency) are open. Each has a stated way to fail; see [research/HYPOTHESES.md](research/HYPOTHESES.md).

## 3. Scope

In scope:
- A website-independent engine with zero runtime dependencies and no runtime inference.
- One demo section with six components and original content, usable without script.
- Five comparison architectures on identical content (section 5).
- An experiment harness in the real browser, and the experiments E1–E9 of the protocol.
- A development view with dials and diagnostics, and a pairwise comparison view for preference calibration.
- Verified state of the art, credits, novelty analysis; a paper draft and a funding application draft in English, both marking missing experiments.

Deferred (proposals only, if the prototype shows a need): a full visual editor; own model training; free layout generation for arbitrary sites; migration of whole sites; a second complete browser layout engine; preference studies with many participants.

Never in this repository: the owner's website content, private moodboards, credentials, confidential material. The website trial (W.1) runs in the website's own workspace. Nothing is submitted to any funding programme by the agent. The repository was made public on the owner's instruction on 6 Dec 2026, after a check of its content for private material (decision D-009).

## 4. Inputs and assumptions

| Input | State | Consequence |
| --- | --- | --- |
| Moodboard of the owner | missing, and private if supplied | experiments on extraction use reference boards generated from known parameters (ground truth exists, and the boards can be published); a real moodboard is analysed outside the repository |
| Human preference data | none yet | the comparison tool and the protocol are built; the method is tested first against a simulated chooser with a known preference; human results stay marked as missing until a person has done the comparisons |
| Real content | demo: original text and a code-drawn visual | no proprietary content |
| AI runtime baseline for H6 | no production system exists | the deterministic side is measured; the inference side is bounded from documented or separately measured latencies and labelled as such |
| Browsers | Edge/Chromium on the development machine is the measured reference | no claim for unmeasured browsers |

Assumptions (reversible; recorded in the decision log): English for code and documentation; MIT for own code; plain ES modules with JSDoc and no build step; Playwright as the only development dependency.

## 5. Architecture variants

### 5.1 The five architectures that are compared

| ID | Architecture | Built as |
| --- | --- | --- |
| A1 | classical responsive design with width breakpoints | `baselines/a1-breakpoints.css`: media queries at fixed widths, written as a careful practitioner would |
| A2 | modern native CSS without an optimisation algorithm | `baselines/a2-native.css`: grid, intrinsic sizing, container queries, `clamp()`, height-aware queries where CSS offers them |
| A3 | mathematical layout optimisation, parameters set by hand | the engine with a hand-written profile |
| A4 | parameters derived by a vision model | the engine with a profile extracted from reference boards (E2) |
| A5 | derived and human-calibrated | A4 after pairwise calibration (E4); human part pending a person, simulated part labelled |

All five render the same HTML and the same content under the same test conditions. A2 is also the engine's no-script fallback, so a result "A2 is as good" is a real possible outcome and would be reported as the finding.

### 5.2 The engine (hypothesis; details in ARCHITECTURE.md)

1. The browser keeps doing text layout and grid geometry. The engine decides what CSS cannot decide alone: which admissible arrangement, which proportion, which variant, and whether the hard rules can be met at this width and height.
2. An arrangement is a small slicing tree over the components. The set is authored from the content model; components are never permuted freely; DOM order never changes.
3. Proportions come from a finite set of simple integer ratios (the consonances of Kepler's harmony). The search is finite, and the non-linear area rule `w × h = share × W × H` becomes solvable by parametrisation: the ratio fixes the width, the share then fixes the height.
4. Feasibility first. Hard rules are checked before any scoring and are never traded against a better score. Results: `satisfiable`, `satisfiable-under-alternative-contract` (only relaxations listed in the contract), `unsatisfiable` (accessible fallback, violations named).
5. Soft goals are normalised to 0..1 and weighted by the profile; a switch penalty gives hysteresis.
6. Design parameters between reference states are a bounded convex interpolation over log width and log height. Reference states carry parameters, not layouts, so they cannot act as hidden breakpoints; this is tested (E8).
7. Content need is measured in the real browser, batched and cached; the chosen candidate is verified on the rendered result.

Alternatives kept in view and decided by experiment, not by taste: continuous ratios instead of the finite set (ablation), a linear constraint solver (rejected for the area rule unless parametrised), numerical optimisation over continuous parameters (only if the finite search proves too coarse).

## 6. Work packages

Owner `lead` = the coordinating session; `agent` = a delegated sub-task whose result the lead checks and integrates. Status lives in TASKS.md.

### Infrastructure

| ID | Goal | Depends on | Owner | Acceptance |
| --- | --- | --- | --- | --- |
| PX.1 | repository, licence, state files | – | lead | private repository on GitHub, `main` and `develop`; push verified with `git ls-remote` |
| PX.2 | scientific credits | R.1, P2.1 | agent + lead | every entry verified with a source URL and labelled inspiration, foundation or used implementation; unverified items listed as such |
| PX.3 | third-party notices | P2.3 | lead | from the installed dependency tree, licences read from the packages |

### Research

| ID | Goal | Depends on | Owner | Acceptance |
| --- | --- | --- | --- | --- |
| R.1 | state of the art and bibliography | – | agent + lead | each work verified on the web; established, recent, combination, new and unproven are kept apart |
| R.2 | novelty analysis | R.1 | lead + agent (critic) | closest prior work named with the exact difference; no novelty claim without that comparison |
| R.3 | hypotheses operationalised | – | lead | each hypothesis has a measurable prediction and a result that would refute it |
| R.4 | experimental protocol | R.3 | lead | variables, splits, metrics, blinding fixed before the runs they govern |
| R.5 | mathematical foundations | P2.1 | lead | model, constraints, objectives and interpolation written out; matches the code |
| R.6 | paper draft | R.1, results | lead | English, the structure of the brief, every missing experiment marked, no invented value |
| R.7 | funding application draft | agent facts | agent + lead | only programmes verified to exist; resource estimate from logged usage; not submitted |
| R.8 | reproducibility | X.0 | lead | one documented command per experiment; code state, parameters, model versions and data recorded |

### Engine

| ID | Goal | Depends on | Owner | Acceptance |
| --- | --- | --- | --- | --- |
| P0.2 | website audit (outside the repository) | – | agent | measured breakage, candidate section, build rules |
| P0.3 | demo section and A2 baseline | – | lead | usable at 320 px and with script off |
| P1.1 | profile schema, provisional profile | – | lead | observed / interpreted / fixed separate; origin, meaning, range, default, uncertainty, couplings per parameter; seed separate |
| P1.2 | contracts and conflict policy | – | lead | hard rules and style goals separate; reference box, tolerance, relaxations explicit |
| P1.3 | harmonic ratios and type scale | – | lead | unit tests |
| P1.4 | moodboard-to-profile procedure | P1.1 | lead | data contract and prompt protocol; no invented image analysis |
| P2.1 | core solver | P1.1–P1.3 | lead | unit tests: determinism, feasibility before score, conflict paths |
| P2.2 | reference states and interpolation | P2.1 | lead | 3–5 states, width and height independent; exact at references; bounded outside |
| P2.3 | browser adapter | P2.1 | lead | no observer cycle; stale results dropped; late fonts handled; baseline on failure |
| P2.4 | development view | P2.3 | lead | active rules, arrangement, reasons, conflicts, timings; dials with limits and reset |
| P3.1 | hysteresis and resize paths | P2.1 | lead | no flapping under slow oscillation; first load and resize tested separately |
| P3.2 | accessible re-parking | P2.3 | lead | focus, form state, opened details survive resize; order follows the DOM |
| P3.3 | transitions | P3.1 | lead | only if useful; reduced motion respected; otherwise recorded as not built |
| B.1 | baseline A1 | P0.3 | agent | same HTML and content; reviewed as fair by the lead |
| P4.4 | independent review of the core | P2.1 | agent | a second model tries to refute rule and solver logic; findings fixed or answered |

### Experiments (protocol: research/EXPERIMENTAL_PROTOCOL.md)

| ID | Experiment | Tests | Depends on | Acceptance |
| --- | --- | --- | --- | --- |
| X.0 | harness: render any architecture at any geometry and content variant; collect objective metrics and pictures | – | P2.3, B.1 | deterministic reruns; raw data stored with the code state |
| X.1 | E1 geometry and content sweep, A1–A3 | H2, H5 | X.0 | development and holdout geometries separated before the run |
| X.2 | E2 parameter recovery from generated reference boards, several models | H1 | X.0 | boards from known parameters; extractor sees only the image; compared with no-information baselines |
| X.3 | E3 generalisation of derived profiles (A4) to holdout geometries and content | H2, H4 | X.2 | holdout untouched during calibration |
| X.4 | E4 pairwise calibration: simulated chooser first, comparison view for a person | H3 | P2.1 | recovery against a known preference; human data marked missing until collected |
| X.5 | E5 runtime independence: no model call, no network, identical output for identical input | H4 | P2.3 | static check and run-time check |
| X.6 | E6 constraint preservation: for every sampled state, if any candidate is feasible the chosen one is feasible, and the rendered result agrees | H5 | X.0 | exhaustive over the finite candidate set |
| X.7 | E7 efficiency: solve time p50/p95, long tasks, added bytes; bound for an inference-per-resize alternative | H6 | X.0 | documented device; lab data labelled |
| X.8 | E8 ablations: finite ratios, interpolation, hysteresis, verification, each removed in turn; reference states as hidden breakpoints | H2, H5 | X.1 | each ablation changes one thing |
| X.9 | E9 dial audit: which parameters have an independent visible effect | – | X.0 | sensitivity and coupling measured; redundant dials removed |

### Closing and transfer

| ID | Goal | Depends on | Owner | Acceptance |
| --- | --- | --- | --- | --- |
| P5.1 | results report, integration decision | experiments | lead | reproducible demo; decision justified, including "the CSS baseline is enough" if that is what the data says |
| W.1 | website trial, outside the repository | P0.2, P3.2 | lead | contract and provisional profile for one real section; nothing of it committed here |

A passed technical criterion does not trigger a question for approval; the next package starts. A failed one is fixed or replaced by a reasoned alternative; criteria are not lowered afterwards.

## 7. Critical path and parallel work

Critical path: PX.1 → P1.1–P1.3 → P2.1 → P2.3 → X.0 → X.1, X.6, X.7 → X.2 → X.3 → R.6.

Independent and run in parallel from the start: R.1 (survey), R.7 (programme facts), PX.2 (credits), P0.2 (website audit). In parallel once P0.3 exists: B.1, P2.4. In parallel once P2.1 exists: X.4 (simulation), P4.4 (review), R.5.

## 8. Milestones

One roadmap (decision D-011), defined with its criteria in `data/milestones.json` and shown in the cockpit:

| Milestone | Required evidence in short |
| --- | --- |
| M0 Cockpit visible | locally startable interface with the real project state, roadmap, sources and honest empty states |
| M1 Measurement basis defined | small comparison of methods, chosen basis, versioned protocol, checked control cases |
| M2 First comparison performed | a real reproducible run with raw data, evaluation and a bounded finding |
| M3 Counter-check performed | a second method or independent check on the same quantity; agreement or contradiction documented |
| M4 Limits examined | unseen geometries and content, edge cases, a targeted attempt at refutation |
| M5 Research state presentable | working prototype, checkable statements, failures, limits and next steps in a presentation view |

A milestone is reached when every criterion has valid evidence of an allowed kind. Criteria are versioned and are not changed afterwards to make a milestone look reached. A clean refutation closes an investigation as well as a confirmation does. Engine and experiment packages are tasks that feed these criteria; the first comparison (protocol P-VIS-1) compares the two CSS baselines and does not wait for the engine.

## 9. Evaluation

Objective, measured: constraint satisfaction, clipping, overlap, reading-order and grouping checks, geometric stability under resize, access to information (what is visible, compact, collapsed), solve time, rendering cost, layout shift, added bytes, automated accessibility checks, runtime inference calls (zero by construction, verified).

Subjective, collected from people: aesthetic preference in randomised, blinded pairwise comparisons; agreement with the intended design identity. A model may pre-sort variants but is never the only judge of results a model produced.

Reported per criterion. No single overall score. Negative results, failed hypotheses and technical limits are documented with the same care as successes.

Budgets for performance are fixed in BENCHMARKS.md after the baseline measurement and before optimisation.

## 10. Fallback behaviour

1. Before script and fonts: the A2 baseline is complete and indexable.
2. Solver exception or missing measurements: the baseline stays; the error is recorded in the diagnostics.
3. Hard rules that cannot all hold: relaxations listed in the contract apply in their stated order; the result names the relaxed rule.
4. Still unsatisfiable: the safe arrangement (stacked, everything mandatory visible, scrolling) is used and the violated rules are named. A hard rule never turns silently into a soft one.

## 11. Risks

| Risk | Countermeasure |
| --- | --- |
| The engine becomes a second layout engine | the browser lays out; the engine chooses and verifies |
| Prediction and rendering disagree | post-layout verification; mismatch recorded; candidate excluded |
| Measurement cost during resize | quantised widths, cache with correct invalidation, one batched read per frame |
| ResizeObserver feedback loop | observe the host box whose size does not depend on the section's content |
| Flapping at boundaries | switch penalty with a documented margin; path tests |
| The research claims more than the evidence | hypotheses with refutation criteria; holdout split fixed before runs; results and negative results logged per run |
| Extraction is tested only on boards the system generated itself | stated as a limitation; real references are a separate, later test |
| A model judges its own output | different models for extraction and for any model-based pre-sorting; people decide preference |
| Simulated preference is mistaken for human evidence | simulation results are labelled in every table; H3 stays open until a person has participated |
| Aesthetic claims for simple ratios | treated as a design choice under test (E8), with the cautionary literature cited |
| Private material in the repository | website trial elsewhere; `.gitignore`; review before any public release |
| Unverified attributions or citations | only verified entries; the rest listed as unverified |

## 12. Continuation

Current state: [PROJECT_STATE.md](PROJECT_STATE.md). Next executable step: [HANDOVER.md](HANDOVER.md). Both are generated; the cockpit shows the same.

## 13. Research cockpit (current priority)

A lean cockpit that shows what is planned, what was actually done, what the evidence carries and which questions come next. Conventional HTML and CSS, independent of the layout engine, read-only, local.

Chain of evidence, linked by stable ids: question → protocol → run → cross-check → bounded finding → decision → milestone.

| ID | Package | Result | Acceptance |
| --- | --- | --- | --- |
| C.1 | data basis and status logic | `data/*.json`, `cockpit/logic.js` | unit tests of the logic and of the data's integrity pass |
| C.2 | interface | `cockpit/`: overview and roadmap, methods and comparisons, experiments and questions, chronicle and updates, presentation view; demo mode clearly separated | browser tests: real data shown, filters, comparison and evidence links work, empty states honest |
| C.3 | event and report logic | derived events with deterministic ids, reports that cover each event once (`tools/cockpit.mjs`) | re-evaluation creates no duplicate |
| C.4 | generated status documents | `npm run docs` | documents carry the generator mark and match the data |
| C.5 | checks of the cockpit's own risks | tests for: success without evidence, synthetic control as research, closing by refutation, regressions and changed criteria, duplicates | all pass and are recorded as executed checks |
| C.6 | first comparison with counter-measurement | protocol P-VIS-1 run on baselines A1 and A2: visible share of mandatory content by browser boxes and, independently, by pixel census | control cases pass; runs recorded with code state; finding bounded; milestones M1 to M3 evaluated from that evidence |

Working terms, used the same way everywhere: a *repetition* runs the same method again; a *counter-measurement* measures the same quantity with another instrument or an independently written evaluation; a *complementary perspective* looks at the same question through a different quantity and is not equated with the first.

Recording rules: a run is immutable and names its protocol version, code state (commit, or a snapshot of uncommitted changes), parameters, seeds, environment and, where a model was used, its inputs and outputs. Executed test commands are recorded by `node tools/cockpit.mjs check`. Evidence recorded before later changes to the code it depends on is marked for a re-check; the history stays.

Updates: events that change a decision, the trust in a statement or the next question are recorded at once (milestone reached or revised, threshold exceeded, contradiction between measurements, refuted hypothesis, limit found, regression, blocker, change of direction, failure with its cause). Summaries are written after three completed experiments or 60 minutes of active work and at the end of a session, only when there is something new; these intervals are working defaults. Nothing is sent anywhere by the tools.

Current state: [PROJECT_STATE.md](PROJECT_STATE.md). Next executable step: [HANDOVER.md](HANDOVER.md).

## 14. Quality framework (standards, traceability, contributions, open science)

Lean on purpose: the standards are orientation for the way of working, and the register records what is actually done. The project states no conformity, certification or independent validation.

| ID | Package | Result | Acceptance |
| --- | --- | --- | --- |
| QF.1 | standards register | `data/standards.json`: per standard version, issuer, source, access, what was read, scope, limits; per requirement implementation, acceptance, evidence, deviations, status | versions and sources come from a dated source record; what was not read is stated |
| QF.2 | register in the cockpit | view "Quality" with filters, supported status, evidence and deviations | browser tests on real and demo data |
| QF.3 | traceability | `data/requirements.json` (REQ-001 …), chains from each question to protocol, run, counter-check, finding, decision and milestone; gaps listed | automated test: no broken reference; every gap named |
| QF.4 | contributions | `data/contributions.json`: people with CRediT roles (proposals until confirmed), AI assistance as a separate record, classification of the work | automated test: no AI tool as author; every assistance record names model, tasks, inputs, outputs, human decision |
| QF.5 | open-science files | `CITATION.cff`, generated `ro-crate-metadata.json`, `open-science/` with what is prepared and what waits | automated test: files consistent with each other; nothing claims a DOI, deposit or registration |
| QF.6 | roadmap and updates | quality milestones Q1 to Q3 computed from evidence; events for deviations, validations and method improvements | re-evaluation creates no duplicate event |
| QF.7 | review by a person | a person who did not do the work reviews one area | a review record with what was independent; needs the owner |
| QF.8 | architecture description | stakeholders, concerns and viewpoints following the public outline of ISO/IEC/IEEE 42010 | modules carry identifiers that requirements refer to |
| QF.9 | accessibility evaluation | cockpit and demo against WCAG 2.2 A and AA, criterion by criterion | automated checks as support, judgement by a person |

Status vocabulary of the register, in this order: standard identified, applicability checked, implementation planned, partially implemented, requirement demonstrably met, independently reviewed; and not applicable. The cockpit shows the status that the records support, next to the one that was entered:

- above "implementation planned" a status needs evidence that resolves (a file that exists, a check that ran and passed, a run, a finding, a decision, a review);
- "met" also needs an acceptance criterion, no open deviation, and a standard whose wording was actually read. No requirement of a standard that was only read as a public summary can be shown as met;
- "independently reviewed" needs a review record by a person who did not do the work. A second AI assistant is a second check, and it is recorded as not independent.

External steps (preregistration, archive deposit with a DOI, a continuous-integration job) are prepared in `open-science/` and happen only with the owner's release. The owner's ORCID iD is entered as supplied; the project opens or changes nobody's ORCID record.
