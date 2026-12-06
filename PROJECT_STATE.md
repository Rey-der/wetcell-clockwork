<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Project state

Data evaluated 2026-12-06 21:32 UTC at code state `30132bb` with uncommitted changes.
Last local commit `30132bb` (2026-12-06T22:30:06+01:00). Remote `develop` checked 2026-12-06 21:32 UTC: does not match the local commit or was not reachable. A commit is not a proof of upload.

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

- [x] A real, reproducible run with raw data exists: `run:R-0004`
- [x] It is evaluated by the rule fixed in its protocol: `finding:F-002`
- [x] A bounded finding states what the run shows and what it does not: `finding:F-002`

### M3 Counter-check performed: reached (3 of 3 criteria have evidence)

- [x] A second method or an independent check has been run on the same quantity: `run:R-0005`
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

Runs: 7 (4 research runs, the rest control cases). Findings: 4.

| Check | Result | Code state | When |
| --- | --- | --- | --- |
| CHK-unit Unit tests: status logic, data integrity, measuring chain, reproducibility of findings | passed | `30132bb` | 2026-12-06 21:30 |
| CHK-cockpit-browser Cockpit in the browser: real data in five views, roadmap agrees with the status logic, honest empty states, evidence links resolve | passed | `30132bb` + uncommitted | 2026-12-06 21:31 |

## Blockers

None.

## Open questions for the owner (none blocks the work)

1. Which name should stand in the copyright line of LICENSE?
2. Should the paper's working title follow the project name (wetCell Clockwork) or stay 'Kepler's Clockwork'?
3. Is there a moodboard or a set of visual references that may be analysed (outside the repository)?
4. Who can take part in the pairwise comparisons, and when?
