<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Project state

Data evaluated 2026-12-07 20:34 UTC at code state `04af9fe` with uncommitted changes.
Last local commit `04af9fe` (2026-12-07T21:32:12+01:00). Remote `feature/extremes` checked 2026-12-07 20:34 UTC: does not match the local commit or was not reachable. A commit is not a proof of upload.

Current milestone: **M4**. Next task: **PX.2** Scientific credits.

## Roadmap

### M0 Cockpit visible: reached (4 of 4 criteria have evidence)

- [x] The cockpit starts locally and shows the project's real data in its four areas: `check:CHK-cockpit-browser`
- [x] The roadmap shows every criterion with its evidence or its absence: `check:CHK-cockpit-browser`
- [x] Verified sources are recorded and reachable from the cockpit: `file:research/sources/2026-12-06-credits-verification.md`
- [x] Empty states are honest: what has not run is shown as not run: `check:CHK-cockpit-browser`

### M1 Measurement basis defined: reached (4 of 4 criteria have evidence)

- [x] A small comparison of methods exists for one question, with use, prerequisites, effort, uncertainty and limits: `file:data/methods.json`
- [x] A protocol is fixed in a version before the run it governs: `file:data/protocols.json`
- [x] Control cases (valid, violated, near the tolerance) have been run for the chosen methods: `run:R-0001`, `run:R-0002`
- [x] A basis is chosen, with the reason recorded: `decision:D-013`

### M2 First comparison performed: reached (3 of 3 criteria have evidence)

- [x] A real, reproducible run with raw data exists: `run:R-0004` (marked for a re-check)
- [x] It is evaluated by the rule fixed in its protocol: `finding:F-002`
- [x] A bounded finding states what the run shows and what it does not: `finding:F-002`

### M3 Counter-check performed: reached (3 of 3 criteria have evidence)

- [x] A second method or an independent check has been run on the same quantity: `run:R-0005` (marked for a re-check)
- [x] The evidence is labelled as repetition, counter-measurement or complementary perspective, with what was independent: `finding:F-003`
- [x] Agreement or contradiction is documented: `finding:F-003`

### M4 Limits examined: open (0 of 3 criteria have evidence)

- [ ] Unseen geometries and content have been run: no evidence yet
- [ ] Edge cases near switches and tolerances have been run: no evidence yet
- [ ] A targeted attempt to refute a claim has been run and its outcome recorded: no evidence yet

### M5 Research state presentable: open (0 of 4 criteria have evidence)

- [ ] A working prototype of the layout engine runs on the demo section: no evidence yet
- [ ] Every statement in the presentation view links to its evidence: no evidence yet
- [ ] Failures and limits are listed next to the successes: no evidence yet
- [ ] The presentation view shows the time of the data and the state of the code: no evidence yet

### Q1 Quality framework introduced: reached (4 of 4 criteria have evidence)

- [x] The reference standards are recorded with verified version, source, scope and access, and with what was not verified: `file:data/standards.json`, `file:research/sources/2026-12-06-standards-verification.md`
- [x] The register is part of the cockpit and shows, per requirement, the supported status, the evidence and the open deviations: `check:CHK-cockpit-browser`
- [x] Human contributions and AI assistance are recorded separately: `file:data/contributions.json`, `check:CHK-open-science`
- [x] A citation file and research object metadata exist; external registrations are listed as prepared, not as done: `file:CITATION.cff`, `file:ro-crate-metadata.json`, `file:open-science/README.md`, `check:CHK-open-science`

### Q2 Quality procedures checked: reached (4 of 4 criteria have evidence)

- [x] References between questions, protocols, runs, findings, decisions, milestones, requirements and standards are checked automatically and none is broken: `check:CHK-traceability`
- [x] Every number of the findings is recomputed from the raw data by an automated test: `check:CHK-reproduce`
- [x] No status in the register goes beyond its evidence: `check:CHK-traceability`
- [x] A second check of someone else's work is on record, with what was and what was not independent: `review:RV-001`

### Q3 Quality procedures independently reviewed and improved: open (0 of 4 criteria have evidence)

- [ ] A person who did not do the work has reviewed at least one area, and the review is on record: no evidence yet
- [ ] What that review found is resolved or recorded as an open deviation: no evidence yet
- [ ] A procedure was changed because of a recorded deviation, and the change is in the chronicle: no evidence yet
- [ ] The owner has decided the release steps: authors named, preregistration and archive deposit done or declined: no evidence yet

## Hypotheses

| ID | Hypothesis | Status | Findings |
| --- | --- | --- | --- |
| H1 | Aesthetic knowledge extraction | open | none |
| H2 | Geometric generalisation | open | none |
| H3 | Preference calibration | open | none |
| H4 | Deterministic knowledge transfer | open | none |
| H5 | Constraint preservation | open | none |
| H6 | Computational efficiency | open | none |

A status of `supported` means that findings support it within their stated limits. It never means confirmed.

## What has actually been executed

Runs: 7 (4 research runs, the rest control cases or pilots). Findings: 4.

| Check | Result | Code state | When |
| --- | --- | --- | --- |
| CHK-unit Unit tests: engine core (ratios, geometry, contract, profile, solver, the findings of the second check, holding a candidate, reserve forms, alternative reading orders), status logic, data integrity, measuring chain, reproducibility, traceability, open-science files, hygiene | passed | `04af9fe` | 2026-12-07 20:33 |
| CHK-cockpit-browser Cockpit in the browser: real data in six views, roadmap with research and quality track agrees with the status logic, quality register shows the supported status, honest empty states, evidence links resolve | passed | `04af9fe` | 2026-12-07 20:33 |
| CHK-open-science Open-science files and contribution records: consistent with each other, ORCID check digit, no AI tool as author, nothing claims a DOI or deposit; repository hygiene | passed | `04af9fe` | 2026-12-07 20:32 |
| CHK-traceability Traceability of the real data and status logic of the register: no broken reference, every gap named, no status beyond its evidence | passed | `04af9fe` | 2026-12-07 20:32 |
| CHK-reproduce Reproducibility: every number of the findings recomputed from the raw data of the runs | passed | `04af9fe` | 2026-12-07 20:32 |
| CHK-engine-core Engine core: contract and profile are checked and mistakes named; candidates in a fixed order; the same input gives the same result; feasibility before score; relaxations in order; fallback with named violations; the grid reproduces the cells; a held candidate stays only while it is feasible and breaks nothing the best candidate keeps, and every result that was asked to hold says whether it did; a contract may keep forms in reserve (taken only where no other form is feasible and not excluded, before the next relaxation, and a contract needs a form without one) and may permit alternative reading orders, each followed as a whole and named in the result | passed | `04af9fe` | 2026-12-07 20:32 |
| CHK-engine-review Engine core against the findings of the second check: one test per finding; 3,000 random valid contracts, every result checked against the rules as restated in the test and its status compared with a layout written separately from the solver | passed | `04af9fe` | 2026-12-07 20:32 |
| CHK-engine-browser Engine in the browser (Edge). Demo page: what the engine calls satisfiable is so on the rendered page; prediction and page agree; same window, same arrangement; no observer cycle; late fonts; baseline on failure; off restores the stylesheet; the baselines A1 and A2 are untouched. Fixture page: the points of the second check, among them a section without width, a failed run, the page's own status attribute, reading order on the page, and a scrollbar that comes and goes with the arrangement; a part shown before an earlier one under a permitted alternative order is reported with the order the page follows | passed | `04af9fe` | 2026-12-07 20:32 |
| CHK-engine-quiet Quiet start in the browser (Edge), fixture page: a page whose own layout keeps the rules is left alone and reported as kept; one that breaks a rule (a spill, a missing mandatory part, a part below its minimum width) is repaired; a shown arrangement stays while it is feasible; a window resize and refresh choose freely; the engine does not guess (a visible page is seen, a hidden document is not, a failing answer counts as seen); a script that holds the first frame back is recognised by its address | passed | `04af9fe` | 2026-12-07 20:32 |
| CHK-engine-edges The engine at the edges in the browser (Edge), demo page: at ten very small and five very wide windows it reports a status, names what it cannot keep, shows what it predicted and reads in the declared order; where the section no longer grows with the window the choice no longer depends on the width of the window. A test of the rules, not of how the layouts look | passed | `04af9fe` | 2026-12-07 20:32 |

## Quality

16 reference standards with 36 requirements: 4 shown as met, 0 with a status the records do not support. Project requirements: 14 of 18 verified. No conformity is claimed. Details: [QUALITY.md](QUALITY.md).

## Blockers

None.

## Open questions for the owner (none blocks the work)

1. Which name should stand in the copyright line of LICENSE?
2. Should the paper's working title follow the project name (wetCell Clockwork) or stay 'Kepler's Clockwork'?
3. Is there a moodboard or a set of visual references that may be analysed (outside the repository)?
4. Who can take part in the pairwise comparisons, and when?
5. Under which name should you be cited in CITATION.cff? Your ORCID iD is entered; the name is not, because you have not stated one for the repository.
6. Do you confirm or correct the contributor roles proposed for you (QUALITY.md, section Contributions)?
7. Who could review one area as a person who did not do the work (task QF.7)? Until then nothing can be shown as independently reviewed.
8. Do you release the external steps, and when: preregistration of E1 to E9, an archive deposit with a DOI (it cannot be undone after 30 days)?
9. Should a continuous-integration job run on GitHub? It needs an access token with the workflow scope; the example is in open-science/.
10. The website trial: do the arrangements the engine chooses look right to you, and may the reduced forms (smaller heading, less room above it) be used on your page at all?
11. May the research framework this project is the first application of be named and linked in this repository?
12. The analysis of UX principles: should its first two stages become work packages (stage 0 only measures; stage 1 adds a hard rule for the size of targets and static checks of a contract)?
13. Should the behaviour of real visitors ever be used to adjust a profile? The analysis advises against it for now: it would start a data collection, and it needs far more visitors than a section's layout has effect.
14. The quiet start: is it right that an engine which arrives after the first picture leaves a lawful page as it is, so that its own choice is only seen where the page breaks a rule or after a resize? The alternative is to hold the first picture back until the engine has run.
15. Alternative reading orders: the engine can now show a mandatory part before an earlier optional one where the author permits it, while the document keeps its order. Is that acceptable for the pages you have in mind, given that keyboard and screen reader then follow another order than the eye?
