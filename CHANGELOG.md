# Changelog

## Unreleased

### Added
- Integrated research and implementation plan, hypotheses with fixed thresholds, experimental protocol.
- Project state files and repository skeleton.
- Research cockpit: one data basis in `data/`, status logic, command-line tools, generated status documents, read-only interface with a presentation view and a demo mode.
- Demo section with two CSS baselines (A1 breakpoints, A2 native CSS) and a measuring chain for the visible share of mandatory content (browser boxes and pixel census).
- First comparison under protocol P-VIS-1 version 2 with repetition and counter-measurement; findings F-001 to F-004; milestones M0 to M3 reached by computation from evidence.
- Quality framework: standards register with seven statuses that cannot exceed their evidence, project requirements, traceability with listed gaps, contribution records (CRediT roles for people, AI assistance separately), `CITATION.cff`, generated `ro-crate-metadata.json`, `open-science/` with prepared external steps, quality milestones Q1 to Q3.
- Automated checks of repository hygiene (personal paths, addresses, key-like strings, dependencies) and of reproducibility (every number of the findings recomputed from raw data).
- First engine: contract and profile formats, a pure solver (arrangements as slicing trees, consonant splits, variants; hard rules before score; permitted relaxations; a fallback with named violations) and a browser adapter that measures content needs in hidden copies, writes grid lines and checks the rendered result. The demo page runs it as architecture A3 (`/demo/?arch=a3`). The weights of its profile are set by hand, and no experiment has run with it.

### Fixed
- Engine, after a second check by another AI assistant refuted six of nine claims about the first solver (record: `research/sources/2026-12-07-solver-second-check.md`): reading order is checked on the geometry of every candidate (new hard rule `order`); visibility is checked on all four sides; grid lines are no longer merged; `unsatisfiable` always names a violation and `exhausted` is a status of its own; numbers, ids, depth and the number of candidates of a contract are bounded; the adapter follows a scrollbar that its own write brings or removes, and gives the page back when a run fails.
