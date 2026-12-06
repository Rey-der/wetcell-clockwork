<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Decision log

Newest first. Each entry: what was decided, why, what it would take to revisit.

## D-014 A quality track in the roadmap; a status in the standards register is a claim that needs evidence (2026-12-06)

The standards brief adds reference standards, traceability, contribution records and open-science files. They join the one roadmap as a second track, Q1 to Q3 (introduced, checked, independently reviewed and improved), computed from evidence like M0 to M5; the criteria of M0 to M5 are unchanged. The register uses seven statuses. Above 'implementation planned' a status counts only with evidence that resolves; 'met' also needs an acceptance criterion, no open deviation and a standard whose wording was read, so no requirement of a paid ISO standard can be shown as met; 'independently reviewed' needs a review by a person who did not do the work, which a second AI assistant is not. No conformity, certification or independent validation is stated anywhere. External steps (ORCID, preregistration, archive deposit, authors' names) are prepared and wait for the owner's release.

Revisit: if the owner buys or supplies the text of a paid standard, if a person reviews an area, or if the owner releases an external step.

## D-013 Measurement basis for visible share: layout boxes, with the pixel census kept as counter-measurement (2026-12-06)

The rule fixed in protocol P-VIS-1 is met: all control cases passed for both methods (F-001) and the methods agree within 0.02 on 100 % of 576 component-states, against a required 95 % (F-003). The box method MV-vis-dom becomes the basis for the visible share: it is cheaper and gives the supplementary measures. The pixel census MV-vis-pixel stays in use as the counter-measurement and is run again whenever a page gains what boxes cannot see: undeclared overlays, transforms, text that leaves its box.

Revisit: if the two methods disagree beyond the tolerance on a later page or content variant, or if a control case fails after a change to the measuring code.

## D-012 Protocol P-VIS-1 version 2, fixed before the first run (2026-12-06)

Four points were made precise while the runner was written and before any run existed. One: the sizes of the geometry sets are viewport sizes; the reference box of a section is the viewport minus the bars the page declares as covers. Two: the pixel census takes its denominator from a picture of the whole page, so a sixth control case sized by the viewport height checks that this capture leaves the layout alone. Three: a component-state for which only one method can give a value counts as a disagreement instead of being skipped. Four: the pilot is recorded as pilot evidence, which like a synthetic control cannot satisfy a research criterion. Thresholds, geometry sets, seed, tolerances and decision rules stay as fixed in version 1.

Revisit: a later change needs a new protocol version and re-runs; results of version 2 are not re-read under changed rules.

## D-011 One roadmap: the evidence milestones M0 to M5 (2026-12-06)

The milestones of the cockpit brief (cockpit visible, measurement basis, first comparison, counter-check, limits, presentable state) replace the earlier M0 to M6 of the plan. Engine and experiment packages are tasks that feed their criteria. The first comparison does not wait for the engine: it compares the two CSS baselines and settles the measurement basis.

Revisit: if the engine work needs milestones of its own.

## D-010 Status lives in data; documents are generated (2026-12-06)

The cockpit brief asks for one authoritative data basis. Tasks, milestones, decisions, runs, findings and events live in data/*.json. TASKS.md, PROJECT_STATE.md, HANDOVER.md, DECISION_LOG.md, research/RESULTS.md, research/EXPERIMENT_LOG.md and research/NEGATIVE_RESULTS.md are generated from it and are not edited by hand. A milestone is reached by computation from evidence, never by a typed status.

Revisit: if the data files prove too awkward to maintain.

## D-009 The repository is public (2026-12-06)

By the owner's instruction. Checked before the switch: all files scanned for e-mail addresses, local paths, phone numbers, domains, credentials and client names (none found); commit author is the GitHub noreply address; the website audit lives outside the repository. The only personal reference is the owner's first name in his own briefs. Every push is public; drafts such as the funding application are public as well and carry no personal data.

Revisit: owner's word.

## D-008 Project name (2026-12-06)

The GitHub project is named wetCell Clockwork, repository wetcell-clockwork, by the owner's instruction. 'Kepler's Clockwork' remains the working title of the research initiative and of the paper draft, as given in the research brief, until the owner says otherwise. The local folder keeps its name. Prefix for CSS and data attributes: cw.

Revisit: owner's word.

## D-007 Extraction is tested on generated boards first (2026-12-06)

No moodboard was supplied, and a private one must not be published. Reference boards rendered from known parameter vectors give a ground truth and can be shared. A positive result shows that this parameterisation is readable from pictures, not that arbitrary human moodboards are.

Revisit: when references made by people are available for publication.

## D-006 Preference calibration is tested in simulation first (2026-12-06)

A chooser with a known preference shows whether the method can recover preferences at all and how many choices it needs. It is no substitute for people; the human part of H3 stays open until someone takes part.

Revisit: when a person takes part.

## D-005 Finite set of simple integer ratios for proportions (2026-12-06)

It makes the search finite and turns the non-linear area rule into a closed-form step per candidate. It is also the project's reference to Kepler's harmony. It is a design choice under test (ablation in E8), not a claim that such ratios are preferred by people; the literature on proportion preferences is mixed.

Revisit: result of E8.

## D-004 The browser lays out; the engine chooses and verifies (2026-12-06)

Text layout, grid geometry and intrinsic sizes stay with CSS. The engine decides arrangement, proportion and variant, and checks hard rules on measured content need and on the rendered result. A second layout engine in script was rejected as unnecessary complexity and as a source of disagreement with the real rendering.

Revisit: if prediction and rendering disagree too often (H5, part 4).

## D-003 No build step, no runtime dependency (2026-12-06)

Plain ES modules with JSDoc. Playwright is the only development dependency. Text measurement libraries (Pretext) and off-DOM layout (Outlay) are not used: content need is measured in the real browser, which is the reference anyway.

Revisit: if measurement cost proves too high in E7.

## D-002 Copyright line (2026-12-06)

LICENSE names 'The wetCell Clockwork authors' as holder, because the owner has not said which legal name should stand there.

Revisit: to be replaced on the owner's word.

## D-001 Language and licence (2026-12-06)

Code and documentation in English (the briefs stay in German as delivered). MIT for the project's own code, as the initialisation asks.

Revisit: owner's word.

## D-000 The briefs stay at the repository root as delivered (2026-12-06)

They are the task basis. They contain no credential and no website content.

Revisit: if the owner wants them moved or removed.
