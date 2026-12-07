<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Decision log

Newest first. Each entry: what was decided, why, what it would take to revisit.

## D-022 A contract can keep forms in reserve and can permit more than one reading order (2026-12-07)

Both are optional fields of cw/contract@1; a contract without them behaves as before. Reserve: an arrangement or a variant option marked reserve is a form the author accepts only where no other form keeps the rules. Candidates that use one are considered only if no other candidate is feasible, in every relaxation step, and before the next relaxation: a kept rule counts for more than a preferred form. The reason is that cost cannot express this. The comfort goal is one minus the summed cost, capped at zero, so the most reduced designed form and a form of last resort end at the same value and the other goals then favour the smaller form wherever both fit; an author who added a form for tiny boxes changed the look at ordinary sizes. With reserve, adding such a form changes nothing wherever the contract could already be met. Alternative orders: alternativeOrders lists further orders of the same components. An arrangement and the geometry of a candidate must follow one permitted order as a whole; the result names it (geometry.orderIndex, null where none is followed) and the check of the rendered page uses the same orders. The order rule stays a hard rule (D-019); it now has more than one way of being kept, each chosen by the author. The engine does not prefer the declared order by itself: a form in an alternative order is held back by its cost or its reserve standing. The DOM order never changes, so the order of focus and of assistive technology stays the document's; that an alternative still reads meaningfully is the author's statement, not something the engine checks.

Revisit: when a person has reviewed the two rules, when a study needs forms that are compared at one size (a reserve is then a second condition, not a candidate), or when the comfort goal is redefined.

## D-021 A run nobody asked for does not move a page the reader has seen, and the engine does not guess whether they have (2026-12-07)

Offered as the mount option quiet, off by default, so that runs under a protocol and the existing tests are unchanged. With quiet set, a run that neither the reader (a window resize) nor the page (refresh) asked for changes as little as the hard rules allow once the page counts as seen: the page's own layout stays while it keeps the rules (status 'kept'), it is replaced when it breaks one, and an arrangement of the engine stays while it is feasible and breaks nothing the best candidate keeps (solver option hold). Whether the reader has seen the page cannot be learnt in time from the browser's record of paints, which arrives some frames late; an engine that trusted it moved pages in exactly those frames. So a visible page counts as seen unless the page says otherwise through a function. One case is certain and has a helper: a module script loaded with blocking="render" holds the first frame back until it has run, so nothing was shown while it runs for the first time (renderHeld in src/dom/seen.js). An inline mark in the page's head was tried first and dropped: the page of the trial forbids inline scripts. The price is accepted and stated: at a given window size the result at load now depends on whether the engine ran before the first frame, so quiet is not for runs that are compared with each other.

Revisit: when the engine is delivered in a form that always runs before the first frame, when a study needs the start behaviour fixed, or when a person has reviewed the rule.

## D-020 A contract is bounded and its numbers are checked; a run that cannot show a checked layout gives the page back (2026-12-07)

A contract that passes the check has to be one the solver can handle, so the check now bounds what the solver can be given: ids of plain characters, every number finite and inside stated limits, the depth and size of a tree, and at most 2,048 candidates per contract. The limits are constants (LIMITS) chosen with room above the sections tried so far; they are not measured optima. The solver gained the status 'exhausted' for the case that every candidate that satisfies the rules was excluded by the caller, so that 'unsatisfiable' always names a violation. The adapter adds three statuses of its own, and in each of them the page's own CSS is in charge: 'unverified' (the rendered page contradicted every candidate), 'not-rendered' (the section has no width) and 'error' (a run failed). A result with a candidate always has a geometry.

Revisit: when a real section needs more than a limit allows, or when the statuses become part of a published interface.

## D-019 Reading order is read back from the geometry of every candidate, with the project's own instrument (2026-12-07)

A second check showed that a tree whose depth-first order agrees with the declared reading order can still be shown in another order: a short part beside a stack sits level with the stack's first part and is read before the second. The tree check at validation stays, because it keeps the DOM order fixed, but it is necessary and not sufficient. The solver now reads every candidate's parts back from their places with the same procedure the measuring chain uses for any page (horizontal bands first, then columns; parts without area have no place in the order) and treats a contradiction as a broken hard rule named 'order', which no relaxation can release. The check of the rendered page applies the same procedure. The price: the rule is stricter than some readers would be, since two columns whose gaps line up are read as bands, so some arrangements an author drew are refused at some sizes.

Revisit: when judgements by people exist about the order in which such layouts are read, or when the instrument gets a rule for columns that are visibly set apart.

## D-018 Seven soft goals with weights set by hand; the forms an author designed cost nothing (2026-12-07)

The first solver scores a feasible candidate by seven goals between 0 and 1: the visible share weighted by priority, how well the section fits the visible height, line length, the last line of a heading, the balance of the two sides of a row, the share of the area that is filled, and comfort (the cost of reduced variants and of arrangements the author did not design). The weights of the profiles are set by hand, on the demo section and in a private trial, by looking at results. That is calibration by the person who built the solver: it is no evidence that people prefer the chosen layouts, and no hypothesis is touched by it.

Revisit: when the profile gets its parameters documented (task P1.1) and when judgements by people exist (hypothesis H3).

## D-017 The engine gets its own contract file; the contract of the first comparison stays unchanged (2026-12-07)

demo/data/contract.json is read by the measuring chain of protocol P-VIS-1 and by the test that recomputes its findings, so it is part of a fixed instrument and is not edited. The engine works from demo/data/engine-contract.json, which takes the components, the reading order and the mandatory set from it and adds what only the engine needs: arrangements, variants, relaxations, a fallback. The demo page gained a stylesheet and a module for the third architecture (?arch=a3); both are inert for A1 and A2, which a browser test checks. A comparison that includes A3 needs its own protocol version, fixed before its runs.

Revisit: when a protocol that includes architecture A3 is fixed.

## D-016 Mandatory means fully inside the reference box: the viewport minus the declared covers, judged where the reader lands (2026-12-07)

A mandatory component, or the part of it the contract names, has to lie completely inside the reference box. The box is as wide as the section and reaches from the section's top edge to the lower edge of what is visible: the viewport minus fixed or sticky covers at its top and bottom. A section that starts on the first screen is judged at the top of the page; any other section is judged scrolled up to the covers. Tolerances are fixed in the code as named constants and are part of what the rule means: half a pixel in the solver (EPS), one pixel in the check of the rendered page (RENDER_TOLERANCE). The region is checked on all four sides with one measure that solver and check share. Limits that are known and not handled: a section that begins under a cover, covers at the sides, zoom, and a visual viewport that differs from the layout viewport.

Revisit: when the reference box and the tolerances become declared fields of the contract (task P1.2), or when a section other than the first is put under the engine.

## D-015 An arrangement is a slicing tree and is rendered as one CSS grid whose lines are the edges of its cells (2026-12-07)

The solver lays a slicing tree out from measured content needs and hands the browser one grid: every cell edge is a grid line, the column tracks are the widths as fr values, the row tracks are the measured heights as minimums (minmax(h, auto)). Stacks that stand beside each other keep their own heights this way, which plain row tracks cannot give them, and no element is wrapped, moved or added, so the DOM order stays the document's. The reading order of a slicing tree was taken to be its depth-first order, so the order rule was decided once, when the contract is checked; a second check refuted that on the same day, and D-019 amends it. The price: the heights of the tracks come from a measurement, so the adapter checks the rendered result against the hard rules after every write and discards a candidate the page disagrees with.

Revisit: if the check on the rendered page rejects predictions in practice, if a row needs more than two parts without nesting, or if a component has to stretch to the height of its row (the picture in a tall column).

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
