<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Quality register

Data evaluated 2026-12-07 20:43 UTC at code state `a3b76d5` with uncommitted changes.

**No conformity with any standard, no certification and no independent validation is claimed.** The standards below are references the project orients itself by. A requirement is the project's own short statement of what a standard asks for. Its status is shown only as far as the records support it: above "implementation planned" it needs evidence that resolves, "met" also needs wording that was read and no open deviation, and "independently reviewed" needs a review by a person who did not do the work. Versions, sources and what was read: [research/sources/2026-12-06-standards-verification.md](research/sources/2026-12-06-standards-verification.md). The same register, with filters, is in the cockpit.

## Standards

| Standard | Version | Access; what was read | Status (least advanced requirement) | Last checked |
| --- | --- | --- | --- | --- |
| ISO/IEC/IEEE 42010:2022 | Edition 2, 2022-11 | paid; public preview with table of contents; catalogue record and table of contents | Implementation planned | 2026-12-06 |
| ISO/IEC/IEEE 29148:2018 | Edition 2, 2018-11; confirmed 2024; marked 'to be revised' since 2026-02, a draft successor is listed | paid; public preview with table of contents; catalogue record and table of contents | Partially implemented | 2026-12-06 |
| ISO/IEC 25010:2023 | Edition 2, 2023-11-15 | paid; catalogue record; six characteristic names from a secondary source | Partially implemented | 2026-12-06 |
| ISO/IEC/IEEE 29119 | 29119-1:2022, 29119-2:2021, 29119-3:2021, 29119-4:2021; TR 29119-6:2021; TR 29119-11:2020 (from search summaries) | paid; catalogue records | Partially implemented | 2026-12-06 |
| ISO 9241-210:2019 | Edition 2, 2019-07; confirmed 2025-05 | paid; table of contents public; catalogue record and table of contents | Applicability checked | 2026-12-06 |
| WCAG 2.2 | W3C Recommendation, 12 December 2024 | free; conformance section and list of new success criteria | Implementation planned | 2026-12-06 |
| FAIR4RS Principles 1.0 | 1.0, 24 May 2022, DOI 10.15497/RDA00068 | free, CC BY 4.0; the principles (table 1) read in full | Implementation planned | 2026-12-06 |
| NIST/SEMATECH e-Handbook of Statistical Methods | online edition, last updated 2022-04-27, DOI 10.18434/M32189 | free; chapter outline and one page (repeatability) | Partially implemented | 2026-12-06 |
| DFG Code of Conduct | 1.2, status September 2024 (English translation; the German text prevails), DOI 10.5281/zenodo.14281892 | free, CC BY-SA 4.0; guidelines 7, 11 to 14 and 17 in the English translation | Implementation planned | 2026-12-06 |
| ALLEA Code of Conduct | Revised Edition 2023, DOI 10.26356/ECOC | free; principles and the passages on AI, data and software, authorship | Partially implemented | 2026-12-06 |
| OSF Preregistration | service documentation as of 2026-12-06 | free according to secondary sources; not confirmed on the service's own pages; help article on registrations | Partially implemented | 2026-12-06 |
| RO-Crate 1.3 | 1.3, Recommendation, 22 June 2026 | free; introduction and root data entity pages | Partially implemented | 2026-12-06 |
| CRediT, ANSI/NISO Z39.104-2022 | ANSI/NISO Z39.104-2022, published 2022-02-08 | free, CC BY 4.0; role list and NISO overview page | Partially implemented | 2026-12-06 |
| Citation File Format 1.2.0 | schema 1.2.0, released 2021-08-09 | free; schema guide | Partially implemented | 2026-12-06 |
| Zenodo software archiving | service documentation as of 2026-12-06 | free to use according to its funding statement; no explicit price statement found; help pages on GitHub releases, versioning and policies | Implementation planned | 2026-12-06 |
| ORCID iD | service documentation as of 2026-12-06 | free for individuals; information page for researchers | Requirement demonstrably met | 2026-12-06 |

### STD-42010 ISO/IEC/IEEE 42010:2022: Software, systems and enterprise: Architecture description

- Scope: Requirements for the structure and expression of an architecture description: stakeholders, concerns, viewpoints, views, correspondences, decisions and rationale. It says how an architecture is described, not what a good architecture is, and excludes methods, notations and tools.
- Why chosen: The project has two parts (engine, cockpit) and several readers with different concerns. An outline that separates concerns, views and decisions keeps ARCHITECTURE.md checkable.
- Applies to: Applies to ARCHITECTURE.md and the decision log. Not applied to framework or description-language clauses (7, 8): the project defines neither.
- Limits: Normative wording not read. Conformance is declared by the author against clause 4, which was not read.
- Sources: https://committee.iso.org/standard/74393.html ; https://standards.ieee.org/standard/42010-2022.html

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-42010.r1 (6.1 to 6.4 (table of contents)): The architecture description says what it describes, who its stakeholders are and which concerns they have. | ARCHITECTURE.md describes the division of labour, data, one solve, measurement and failure behaviour. Stakeholders and concerns are not listed. | ARCHITECTURE.md has a section naming each stakeholder group and its concerns, and every later section names the concerns it answers. | Implementation planned; plan: QF.8 | none | no stakeholder or concern list yet |
| STD-42010.r2 (6.6 to 6.8 (table of contents)): Views are organised by viewpoints that state which concerns they frame. | Not done: ARCHITECTURE.md is one narrative. | Each view in ARCHITECTURE.md names its viewpoint and the concerns it frames. | Implementation planned; plan: QF.8 | none | no viewpoints yet |
| STD-42010.r3 (6.10 (table of contents)): Architecture decisions are recorded with their rationale. | data/decisions.json holds each decision with its text, what would make the project revisit it and what it is based on; DECISION_LOG.md is generated from it. | Every decision has a text, a revisit condition and, where it rests on results, references that resolve (checked by tests/unit/traceability.test.js). | Partially implemented | `file:data/decisions.json`, `check:CHK-unit` | decisions are not yet linked to the concerns they address; normative wording not read |
| STD-42010.r4 (6.9 (table of contents)): Correspondences between the elements of the description are recorded and kept consistent. | Identifiers link questions, protocols, runs, findings, decisions and milestones, and a test checks that every reference resolves. Architecture elements themselves have no identifiers yet. | Modules named in ARCHITECTURE.md carry identifiers that requirements and decisions refer to. | Implementation planned; plan: QF.8 | none | no identifiers for architecture elements |

### STD-29148 ISO/IEC/IEEE 29148:2018: Systems and software engineering: Life cycle processes: Requirements engineering

- Scope: Processes and information items of requirements engineering; characteristics of individual requirements and of sets of requirements; requirement attributes.
- Why chosen: The project's hard rules come from five briefs. Recording them once, with a source and a way to verify each, keeps them from drifting.
- Applies to: Applies to data/requirements.json. The specification documents of clause 9 are not produced: the project is too small for them.
- Limits: The names of the characteristics are not in the public preview and were not verified. The edition is about to be replaced. Written for life-cycle processes of organisations; tailoring is allowed.
- Sources: https://committee.iso.org/standard/72089.html ; https://webstore.iec.ch/publication/64315

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-29148.r1 (5.2.8 (table of contents)): Each requirement is recorded on its own, with an identifier and attributes such as source and rationale. | data/requirements.json: one entry per requirement with a stable identifier, the brief it comes from, a rationale and its verification. | Every requirement has an identifier, a source, a rationale and a verification field (checked by tests/unit/traceability.test.js). | Partially implemented | `file:data/requirements.json`, `check:CHK-unit` | a first set of the hard rules only; requirements of the engine's parts are not yet written; characteristics of the standard not read |
| STD-29148.r2 (5.2.5, 5.2.6 (table of contents)): A requirement can be verified, and the record says how. | Each requirement names checks, runs or files as its verification; a requirement without resolving verification is shown as open, not as fulfilled. | The cockpit shows a requirement as verified only if every verification reference resolves. | Partially implemented | `check:CHK-unit` | several requirements are open because the engine is not built |
| STD-29148.r3 (5.2.8 (table of contents)): Requirements are traceable to their source and forward to what verifies them. | The traceability check walks from requirements, questions and hypotheses to protocols, runs, findings, decisions and milestones and lists every gap. | tests/unit/traceability.test.js passes on the real data and the cockpit lists the gaps. | Partially implemented | `check:CHK-unit` | no backward link from code modules to requirements |

### STD-25010 ISO/IEC 25010:2023: Systems and software Quality Requirements and Evaluation (SQuaRE): Product quality model

- Scope: A product quality model of nine characteristics with subcharacteristics, as a shared vocabulary for specifying, measuring and evaluating quality.
- Why chosen: A shared vocabulary for sorting requirements and measures by the kind of quality they concern.
- Applies to: Used as vocabulary only, and only with the six verified names.
- Limits: A vocabulary, not something to certify against. Only six of the nine names were verified, and those from a secondary source: functional suitability, performance efficiency, compatibility, interaction capability, reliability, security.
- Sources: https://committee.iso.org/standard/78176.html ; https://webstore.iec.ch/en/publication/90024

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-25010.r1 (model as a whole): Quality requirements name the quality characteristic they concern. | Requirements carry a 'quality' field that uses one of the six verified names or is empty. | Every 'quality' value in data/requirements.json is one of the six verified names (checked by tests/unit/traceability.test.js). | Partially implemented | `file:data/requirements.json`, `check:CHK-unit` | three characteristic names unverified and therefore unused; measures in the method catalogue are not mapped to characteristics |

### STD-29119 ISO/IEC/IEEE 29119: Software and systems engineering: Software testing (parts 1 to 4; technical reports 6 and 11)

- Scope: Generic, tailorable test concepts, processes, documentation templates and techniques.
- Why chosen: The project's claims rest on tests and measurements. Risk-based test design and recorded results are the two ideas taken from the series.
- Applies to: Applies to the unit and browser tests and to the measuring chain. Process and documentation templates are not used.
- Limits: Written for organisations and projects; nothing beyond the catalogue records was read. Part 11 on AI-based systems is a technical report and was not opened.
- Sources: https://committee.iso.org/standard/81291.html ; https://committee.iso.org/standard/79428.html ; https://committee.iso.org/standard/79429.html ; https://committee.iso.org/standard/79430.html

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-29119.r1 (part 1, general concepts (catalogue record)): Tests are designed against stated risks. | The cockpit's five risks are named at the top of tests/unit/cockpit-logic.test.js and each test carries the number of the risk it addresses; the measuring chain has control cases with known answers. | Each of the five risks has at least one test; control cases exist for each measuring method in use. | Partially implemented | `check:CHK-unit`, `run:R-0001`, `run:R-0002` | no written test plan; only two of eleven catalogued methods have control cases; wording of the standard not read |
| STD-29119.r2 (part 3, test documentation (catalogue record)): Test results are recorded together with what was tested and on which state of the code. | data/checks.json records command, exit code, time, commit and whether the tree was clean; a later commit to the tested paths marks the check for a re-run. | Every check record names command, exit code, time and commit. | Partially implemented | `file:data/checks.json`, `check:CHK-unit` | no documentation by the templates of part 3; tests run on one machine and one browser |

### STD-9241-210 ISO 9241-210:2019: Ergonomics of human-system interaction: Human-centred design for interactive systems

- Scope: Principles and activities of human-centred design across the life cycle of interactive systems: understanding the context of use, specifying user requirements, producing design solutions, evaluating them with users, iterating.
- Why chosen: The research question is about human aesthetic preference, and the cockpit is meant to be read by people. Both need real users at some point.
- Applies to: Applies to the cockpit and to the preference experiments. So far no user other than the owner has been involved, and nothing has been evaluated with a user.
- Limits: Aimed at those managing design processes; methods are not detailed. Wording not read.
- Sources: https://committee.iso.org/standard/77520.html

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-9241-210.r1 (5.3, 5.4, 7.5 (table of contents)): Users are involved, and the design is refined by evaluation with them. | Not done. The cockpit was checked by automated tests and by the assistant looking at screenshots. | A recorded evaluation of the cockpit with at least one reader who did not build it, and changes traced to it. | Implementation planned; plan: QF.7 | none | no user involved yet |
| STD-9241-210.r2 (7.2, 7.3 (table of contents)): The context of use and the user requirements are specified. | The cockpit brief names the readers (owner, reviewers, funders) and what they need to see; this is not yet written down in the repository as a context of use. | A short context-of-use section names readers, tasks and environments, and cockpit requirements refer to it. | Applicability checked | none | not specified in the repository |

### STD-WCAG22 WCAG 2.2: Web Content Accessibility Guidelines 2.2

- Scope: Success criteria at levels A, AA and AAA for web content; conformance is per full page and complete process.
- Why chosen: The engine moves and compacts content, which is exactly where reflow, target size and focus rules can break. The cockpit is a web page for readers.
- Applies to: Level AA is the target for the cockpit, the demo and the engine's output. No conformance claim is made: no page has been evaluated criterion by criterion by a person.
- Limits: W3C: no tool alone can determine whether a site meets the guidelines; knowledgeable human evaluation is required. A conformance claim is optional and self-made.
- Sources: https://www.w3.org/TR/WCAG22/ ; https://www.w3.org/WAI/test-evaluate/

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-WCAG22.r1 (level A and AA success criteria): The cockpit and the demo page satisfy the level A and AA success criteria. | Browser tests cover keyboard reachability of the views, a skip link, a restrictive content security policy and no sideways overflow at 360 px. Contrast was judged by eye. | A recorded evaluation per success criterion by a person, with automated checks as support. | Partially implemented; plan: QF.9 | `check:CHK-cockpit-browser` | no evaluation per success criterion; no screen-reader test; contrast not measured; reflow checked at 360 px, not at 320 px; only one browser |
| STD-WCAG22.r2 (1.4.4, 1.4.10, 2.4.11, 2.5.8): The engine keeps text resizable to 200 %, content reflowing at 320 CSS px, focus not obscured and targets at least 24 by 24 px, as hard rules that no soft goal can trade away. | Planned as hard rules of the engine; the engine is not built. | Engine tests that fail when any of these is violated in any state of the holdout and extreme sets. | Implementation planned; plan: P3.2 | none | engine not built |

### STD-FAIR4RS FAIR4RS Principles 1.0: FAIR Principles for Research Software

- Scope: Findable, accessible, interoperable and reusable research software and its metadata.
- Why chosen: The engine, the measuring chain and the cockpit are research software that others should be able to find, cite and rerun.
- Applies to: Applies to the repository as a whole.
- Limits: Aspirational principles; there is no certification.
- Sources: https://doi.org/10.15497/RDA00068 ; https://zenodo.org/records/6623556

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-FAIR4RS.F1 (F1, F1.2): The software has a globally unique and persistent identifier, and each version its own. | None yet. A GitHub address is not persistent. An archive deposit with a DOI is prepared and waits for the owner's release. | A version DOI and a concept DOI exist and are named in CITATION.cff. | Implementation planned; plan: QF.5 | none | no persistent identifier |
| STD-FAIR4RS.F2 (F2, F3): The software is described with rich metadata that include its identifier. | CITATION.cff and ro-crate-metadata.json describe title, licence, repository, version and description. | Both files exist, pass the structural tests and name the identifier. | Partially implemented | `file:CITATION.cff`, `file:ro-crate-metadata.json`, `check:CHK-unit` | no identifier to include yet; authors are a placeholder entity until the owner names them |
| STD-FAIR4RS.R1.1 (R1.1): The software is given a clear and accessible licence. | Proprietary licence (all rights reserved) in LICENSE at the repository root, marked UNLICENSED in package.json and named in the research object metadata. | LICENSE exists at the root and the metadata files agree with it (checked by tests/unit/open-science.test.js). | Requirement demonstrably met | `file:LICENSE`, `file:CITATION.cff`, `check:CHK-unit` | none |
| STD-FAIR4RS.R1.2 (R1.2): The software is associated with detailed provenance. | Git history; every run record names commit, command, parameters, seed and environment; AI assistance is recorded with model, task, inputs and outputs. | Every run record names commit, command and environment (checked by tests/unit/traceability.test.js), and the AI assistance record exists. | Partially implemented | `check:CHK-unit`, `file:data/contributions.json` | runs are not described in a machine-readable provenance profile; the exact versions of the sub-agent models were not logged |
| STD-FAIR4RS.R3 (I1, R3): The software meets community standards of its domain. | Plain ES modules, JSON data, CSS; BibTeX for references; Citation File Format and RO-Crate for metadata. | Named standards are listed in this register with their own status. | Partially implemented | `file:data/standards.json` | no community standard for layout-experiment data was looked for |

### STD-NIST NIST/SEMATECH e-Handbook of Statistical Methods: Chapter 2, Measurement Process Characterization

- Scope: Characterising a measurement process: check standards, bias, short-term and long-term variability, gauge studies, uncertainty analysis.
- Why chosen: The project measures layouts. A measuring method should be characterised before its numbers are believed.
- Applies to: Applies to every method in the catalogue (data/methods.json). The terms repetition, counter-measurement and complementary perspective are the project's own.
- Limits: A handbook, not a normative standard. Only the outline and one page were read; a definition of reproducibility was not found in what was read.
- Sources: https://www.itl.nist.gov/div898/handbook/ ; https://www.itl.nist.gov/div898/handbook/mpc/mpc.htm

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-NIST.r1 (2.1, 2.2, 2.4 (outline)): A measuring method is characterised before use: known cases, bias, repeatability. | For the two visibility methods: six control cases with known answers (R-0001, R-0002) and a second pass of the whole comparison (R-0006, R-0007). | Each method in use has control runs and a repetition on record. | Partially implemented | `run:R-0001`, `run:R-0002`, `run:R-0006`, `run:R-0007`, `finding:F-001` | two of eleven catalogued methods characterised; no variability over days, machines or browsers; handbook wording not read |
| STD-NIST.r2 (2.5 (outline)): A result is stated with its uncertainty. | The method catalogue states resolution, scatter and known bias per method; finding F-002 states a bootstrap interval and what it does not cover. | Every finding from a run states an interval or the resolution of its measure, and its limits. | Partially implemented | `finding:F-002`, `file:data/methods.json` | no error budget; the interval covers sampling of window sizes only, not other pages, browsers or authors |

### STD-DFG DFG Code of Conduct: Guidelines for Safeguarding Good Research Practice

- Scope: Nineteen guidelines on good research practice for researchers and institutions.
- Why chosen: It is the reference for good research practice in Germany, and it speaks directly about research software, negative results and authorship.
- Applies to: Guidelines 7, 12, 13, 14 and 17 are applied. Guidelines on institutional duties and misconduct procedures are not applicable to this project.
- Limits: Several guidelines address institutions (ombudspersons, procedures) and do not fit a one-person project. Version 1.2 does not mention AI in the English text; the DFG's separate guidance on AI was not checked.
- Sources: https://zenodo.org/records/14281892 ; https://www.dfg.de/en/basics-topics/basics-and-principles-of-funding/good-research-practice

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-DFG.g12 (guideline 12): Documentation includes results that do not support the hypothesis; results are not selected. | Every run has an immutable record whether valid or not; the experiment log and the list of negative results are generated from all records; an exploratory reading is marked as such (F-004). | Every run file appears in the generated experiment log; invalid runs are listed with their cause (checked by tests/unit/traceability.test.js). | Partially implemented | `file:research/NEGATIVE_RESULTS.md`, `file:research/EXPERIMENT_LOG.md`, `check:CHK-unit` | not yet exercised by a result that contradicts a hypothesis: no hypothesis has been tested |
| STD-DFG.g13 (guideline 13): Software programmed for the research is made publicly available with its source code and an appropriate licence. | Not met since 2026-12-08: the owner made the repository private and the licence proprietary. | The repository is public and LICENSE is at its root. | Partially implemented | `file:LICENSE`, `decision:D-009` | The source is not publicly available since 2026-12-08, by decision of the owner. |
| STD-DFG.g7 (guideline 7): The source code of publicly available software is persistent, citable and documented. | Documented (README, ARCHITECTURE, comments) and citable through CITATION.cff. Not persistent: no archive deposit yet. | An archived release with a DOI, a citation file naming it, and documentation of every public module. | Partially implemented; plan: QF.5 | `file:CITATION.cff`, `file:ARCHITECTURE.md` | not persistent: no archive, no DOI |
| STD-DFG.g14 (guideline 14): Authorship rests on a genuine, identifiable contribution; there is no honorary authorship. | Human contributions are recorded by role in data/contributions.json as proposals; AI assistance is recorded separately and is not authorship. | Every listed contributor has confirmed the roles recorded for them. | Partially implemented | `file:data/contributions.json` | roles are the assistant's proposal and are not confirmed by the contributor |
| STD-DFG.g17 (guideline 17): Research data and the software used are archived, raw data for ten years as a rule. | Raw data of every run is committed next to its record. There is no archive outside GitHub. | Releases with raw data are deposited in a long-term archive. | Implementation planned; plan: QF.5 | none | a code host is not an archive |

### STD-ALLEA ALLEA Code of Conduct: The European Code of Conduct for Research Integrity

- Scope: Principles (reliability, honesty, respect, accountability) and good practices for research, including disclosure of AI and automated tools.
- Why chosen: Most of this project's text, code and analysis is produced with AI assistance. The 2023 edition says how that must be disclosed.
- Applies to: Applies to all outputs of the project.
- Limits: A code of conduct for researchers and institutions; there is no certification against it.
- Sources: https://allea.org/code-of-conduct/ ; https://allea.org/wp-content/uploads/2023/06/European-Code-of-Conduct-Revised-Edition-2023.pdf

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-ALLEA.r1 (good research practices: research procedures; violations): The use of AI and automated tools is reported in a way that allows verification, and is not hidden. | README states that the work is done with AI assistance; data/contributions.json records per piece of work the model, the task, the inputs, the outputs and the human decision about it; commits made with assistance carry a trailer. | Every AI-assisted work package appears in the assistance record with model, task, inputs, outputs and a human decision field, and the README says so (checked by tests/unit/open-science.test.js). | Partially implemented | `file:data/contributions.json`, `check:CHK-unit` | no output has been validated by a person yet, so every human decision field says so; exact sub-agent model versions were not logged |
| STD-ALLEA.r2 (good research practices: data practices and management): Data, protocols, code and software are curated, preserved and treated as citable products, as open as possible. | Protocols, raw data, code and findings are in one repository with a citation file; it is private since 2026-12-08. | As STD-DFG.g7 and STD-DFG.g17. | Partially implemented | `file:CITATION.cff`, `decision:D-009` | not preserved outside the code host |
| STD-ALLEA.r3 (good research practices: publication and dissemination): Negative results are reported as carefully as positive ones, and authorship follows stated contributions. | See STD-DFG.g12 and STD-DFG.g14. | As STD-DFG.g12 and STD-DFG.g14. | Partially implemented | `file:research/NEGATIVE_RESULTS.md`, `file:data/contributions.json` | no publication exists yet |

### STD-OSF OSF Preregistration: Preregistration of study plans at the Open Science Framework

- Scope: A time-stamped, read-only copy of a study plan, filed before data collection or analysis; embargo up to four years; withdrawal leaves a trace.
- Why chosen: Hypotheses and thresholds are only credible if they were fixed before the data existed, in a place the project cannot rewrite.
- Applies to: Applies to experiments E1 to E9 before they run. The first comparison P-VIS-1 was fixed in the public git history only.
- Limits: A registration cannot be edited afterwards and eventually becomes public. It needs an account of a person.
- Sources: https://help.osf.io/article/330-welcome-to-registrations ; https://www.cos.io/initiatives/prereg

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-OSF.r1 (definition of a preregistration): Hypotheses, measures, thresholds and analysis are fixed, time-stamped and read-only before data is collected. | Hypotheses and protocols are committed and pushed to the repository (public from 6 to 8 Dec 2026) before their runs; protocol P-VIS-1 version 2 is in commit 18cc671, its first run came after. The project does not rewrite history. This is not a registration with a third party. | A public registration of the protocol for E1 to E9 exists before their first run. | Partially implemented; plan: QF.5 | `commit:18cc671`, `file:research/HYPOTHESES.md`, `file:data/protocols.json` | no third-party registration: a git history can be rewritten by its owner; registration needs the owner's account and release |

### STD-ROCRATE RO-Crate 1.3: Research Object Crate Metadata Specification

- Scope: A JSON-LD file, ro-crate-metadata.json, that describes a collection of research files with schema.org terms.
- Why chosen: One machine-readable description of what the repository contains: software, protocols, raw data, findings.
- Applies to: Applies to the repository root. Describing each run by the Process Run Crate profile is identified as a later step.
- Limits: Only the minimum structure was read. Profiles for runs (Process Run Crate 0.6) were identified, not read.
- Sources: https://www.researchobject.org/ro-crate/specification/1.3/index.html

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-ROCRATE.r1 (metadata descriptor and root data entity): The crate has a file ro-crate-metadata.json with a metadata descriptor that points to a root dataset, which carries a publication date and should carry name, description and licence. | ro-crate-metadata.json is generated from the project data by tools/cockpit.mjs docs, so it cannot drift from it. | The file has the descriptor, the root dataset and the named properties (checked by tests/unit/open-science.test.js) and passes an external RO-Crate validator. | Partially implemented | `file:ro-crate-metadata.json`, `check:CHK-unit` | not run through an external validator; runs are listed as files, not described by a run profile |

### STD-CREDIT CRediT, ANSI/NISO Z39.104-2022: Contributor Roles Taxonomy

- Scope: Fourteen roles that describe what each contributor did. NISO: it is not a definition of authorship.
- Why chosen: It separates who conceived, who supervised and who validated from what tools produced.
- Applies to: Applies to human contributors. AI assistance is recorded separately and is given no role.
- Limits: The taxonomy says nothing about AI. The ICMJE recommendation that AI tools are not listed as authors is a separate source; COPE's statement was not verified on its own page.
- Sources: https://credit.niso.org/ ; https://www.niso.org/publications/z39104-2022-credit ; https://www.icmje.org/recommendations/browse/artificial-intelligence/ai-use-by-authors.html

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-CREDIT.r1 (the 14 roles): Each human contribution is described with roles of the taxonomy. | data/contributions.json lists the owner's roles with what each rests on. They are the assistant's proposal. | Only roles of the taxonomy are used (checked by tests/unit/open-science.test.js) and each contributor has confirmed their own. | Partially implemented | `file:data/contributions.json`, `check:CHK-unit` | not confirmed by the contributor |
| STD-CREDIT.r2 (NISO overview; ICMJE on AI-assisted tools): AI tools are not listed as authors or given contributor roles; their use is recorded separately. | The assistance record is a separate list without roles; CITATION.cff names no AI tool as author. Commit trailers name the assistant for disclosure only. | No AI tool appears among the authors of CITATION.cff or among the people of data/contributions.json (checked by tests/unit/open-science.test.js). | Requirement demonstrably met | `file:data/contributions.json`, `file:CITATION.cff`, `check:CHK-unit` | none |

### STD-CFF Citation File Format 1.2.0: CITATION.cff

- Scope: A plain-text file that says how to cite software; required keys are cff-version, message, title and authors.
- Why chosen: It makes the software citable today, before any archive deposit.
- Applies to: Applies to the repository root.
- Limits: GitHub reads the file on the default branch only.
- Sources: https://citation-file-format.github.io/ ; https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-citation-files

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-CFF.r1 (schema guide, required keys): CITATION.cff exists at the repository root with cff-version, message, title and authors. | CITATION.cff with the four required keys, licence and repository address. The author is an entity, 'The wetCell Clockwork authors', until the owner names the persons. | The four keys are present (checked by tests/unit/open-science.test.js), the file passes the reference validator and GitHub shows the citation link. | Partially implemented | `file:CITATION.cff`, `check:CHK-unit` | not run through the reference validator; on the development branch only, so GitHub does not show it yet; no person and no ORCID named |

### STD-ZENODO Zenodo software archiving: Archived releases with DOIs

- Scope: Archives each GitHub release of a linked repository, with a DOI per version and a concept DOI for all versions.
- Why chosen: It gives the persistence that a code host does not.
- Applies to: Applies from the first release. Linking the account and publishing are the owner's actions and need the owner's release.
- Limits: A published record can be removed by its owner only within 30 days; afterwards a tombstone remains. A .zenodo.json overrides CITATION.cff for the record.
- Sources: https://help.zenodo.org/docs/vcs/enable-repository/ ; https://help.zenodo.org/docs/vcs/describe-software/ ; https://about.zenodo.org/policies/

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-ZENODO.r1 (help: enable repository; versioning): Each release is archived with a version DOI under one concept DOI. | Prepared only: draft metadata in open-science/zenodo.draft.json. Nothing is linked and nothing is published. | A release exists on Zenodo and its DOI is named in CITATION.cff. | Implementation planned; plan: QF.5 | none | waits for the owner's release; a deposit cannot be undone after 30 days |

### STD-ORCID ORCID iD: Persistent identifiers for contributors

- Scope: A persistent identifier for a person who takes part in research.
- Why chosen: It ties a contribution to a person without relying on a name.
- Applies to: Applies to human contributors who want to be named. The project does not register anyone and does not read or change a person's ORCID record.
- Limits: Only the person can register and decide what the record shows.
- Sources: https://info.orcid.org/researchers/

| Requirement | What the project does | Acceptance criterion | Status | Evidence | Open deviations |
| --- | --- | --- | --- | --- | --- |
| STD-ORCID.r1 (information page): Named human contributors are identified by an ORCID iD in the citation metadata. | The owner supplied an ORCID iD on 2026-12-06. It stands in CITATION.cff, in data/contributions.json and, as the identifier of the author, in ro-crate-metadata.json. A test verifies the check digit (ISO 7064 MOD 11-2) and that the three places agree. The ORCID record itself was not opened. | Each named person in CITATION.cff carries an ORCID iD they supplied. | Requirement demonstrably met | `file:CITATION.cff`, `file:data/contributions.json`, `check:CHK-open-science` | none |

## Requirements of the project

Verified means: every verification named for the requirement resolves. Open means: not verified yet, with the reason.

| ID | Requirement | Source | Verification | Status |
| --- | --- | --- | --- | --- |
| REQ-001 | The engine runs without a model, without a network and without a server once it is deployed. | research brief; layout brief |  | open: a first engine exists (src/core, src/dom) and contains no network or model call; no check proves it yet, experiment E5 will test it |
| REQ-002 | The engine and the cockpit have no runtime dependency and no build step: plain ES modules. | initialization brief; layout brief | tests/unit/hygiene.test.js: package.json has no 'dependencies', and every import is a Node built-in, the test runner or a file inside the repository `check:CHK-unit` | verified |
| REQ-003 | Hard rules are checked before any soft goal is scored; a conflict is reported by name and never traded away. | layout brief | tests/unit/engine-core.test.js: a candidate that hides a mandatory part loses to one that scores lower; relaxations are tried in the declared order and named; an unsatisfiable case returns the fallback with its violations. tests/unit/engine-review.test.js: for random valid contracts the status and the feasible candidates agree with a layout written separately from the solver `check:CHK-engine-core`, `check:CHK-engine-review` | verified |
| REQ-004 | Every status fact has one source: the data files. Status documents are generated. | cockpit brief; initialization brief | tests/unit/data-integrity.test.js: generated documents carry the generator mark `check:CHK-unit`, `decision:D-010` | verified |
| REQ-005 | A milestone is reached only by computation from evidence that resolves and is of an allowed kind. | cockpit brief | tests/unit/cockpit-logic.test.js, tests of risk 1 `check:CHK-unit` | verified |
| REQ-006 | A synthetic control case or a pilot run cannot satisfy a research criterion or change a hypothesis. | cockpit brief | tests/unit/cockpit-logic.test.js, tests of risk 2 `check:CHK-unit` | verified |
| REQ-007 | Evaluating again, or resuming a session, never duplicates an event or a report. | cockpit brief | tests/unit/cockpit-logic.test.js, tests of risk 5 `check:CHK-unit` | verified |
| REQ-008 | A protocol is fixed in a version before the runs it governs; criteria are not changed after results exist. | cockpit brief; research brief | tests/unit/traceability.test.js: every run names a protocol version that exists and was recorded from a clean state of the measured code `check:CHK-unit`, `commit:18cc671` | verified |
| REQ-009 | No private material reaches the public repository: no credentials, no personal paths or addresses, no website content, no private moodboards. | initialization brief; research brief | tests/unit/hygiene.test.js scans every tracked text file for user paths, e-mail addresses and key-like strings; it cannot recognise website content or images, which stay a manual check before each commit `check:CHK-unit` | verified |
| REQ-010 | The engine does not depend on the owner's website: nothing is imported from outside the repository. | initialization brief | tests/unit/hygiene.test.js: every import stays inside the repository `check:CHK-unit` | verified |
| REQ-011 | Every number a finding states can be recomputed from the stored raw data by an automated test. | standards brief; research brief | tests/unit/reproduce.test.js `check:CHK-unit` | verified |
| REQ-012 | A finding from a run says how it was checked (repetition, counter-measurement, complementary perspective or not at all) and what was independent. | cockpit brief | tests/unit/traceability.test.js: every finding has a check kind, an independence statement and limits `check:CHK-unit` | verified |
| REQ-013 | No conformity with a standard, no certification and no independent validation is stated without the evidence for it. | standards brief | tests/unit/quality-logic.test.js: a status above 'implementation planned' without resolving evidence is downgraded and flagged; tests/unit/traceability.test.js: the real register has no unsupported status `check:CHK-unit` | verified |
| REQ-014 | AI assistance is disclosed and recorded separately from human contributions, with model, task, inputs, outputs and the human decision. | standards brief | tests/unit/open-science.test.js `check:CHK-unit`, `file:data/contributions.json` | verified |
| REQ-015 | Mandatory content stays reachable: what does not fit the first viewport is re-parked in an accessible way, never removed. | layout brief |  | open: a first engine exists and never removes content, but what does not fit is only left below the first screen: re-parking is not built (task P3.2) |
| REQ-016 | One solve stays below 50 ms at the 95th percentile on a four-times throttled processor. | research brief (hypothesis H6) |  | open: a first engine exists; its solve times were not measured under a throttled processor, experiment E7 will test it |
| REQ-017 | A model is never the only judge of its own output; missing human judgements are not replaced by invented ones. | research brief |  | open: no preference experiment has run; the rule is stated in research/EXPERIMENTAL_PROTOCOL.md and has nothing to check yet |
| REQ-018 | Nothing is registered or published outside the repository, and no application is submitted, without the owner's release. | standards brief; research brief | open-science/README.md lists what is prepared and what waits for release; this is a rule of conduct that no test can prove `file:open-science/README.md` | verified |

## Traceability

From each hypothesis and measurement question to its protocols, runs, counter-checks, findings, decisions and milestones. An empty cell means that this step has not happened.

| Question | Requirements | Protocols | Runs | Counter-checks | Findings | Decisions | Milestones |
| --- | --- | --- | --- | --- | --- | --- | --- |
| H1 Aesthetic knowledge extraction |  | E2 |  |  |  |  |  |
| H2 Geometric generalisation | REQ-003, REQ-015 | E1, E3, E8 |  |  |  |  |  |
| H3 Preference calibration |  | E4 |  |  |  |  |  |
| H4 Deterministic knowledge transfer | REQ-017 | E3, E5 |  |  |  |  |  |
| H5 Constraint preservation | REQ-001 | E1, E6, E8 |  |  |  |  |  |
| H6 Computational efficiency | REQ-016 | E7 |  |  |  |  |  |
| MQ-geometry Is the computed geometry right, and is mandatory content really visible? |  | P-VIS-1, E1, E3, E6, E8 | R-0001, R-0002, R-0003, R-0004, R-0005, R-0006, R-0007 | R-0005 (counter-measurement), R-0006 (repetition), R-0007 (repetition) | F-001, F-002, F-003, F-004 | D-013 | M1, M2, M3 |
| MQ-speed Does the page respond faster or slower? |  | E7 |  |  |  |  |  |
| MQ-intent Does the result match the intended design? |  | E2, E3, E4, E9 |  |  |  |  |  |
| MQ-operable Does the interface stay operable? |  |  |  |  |  |  |  |
| MQ-stable Do arrangement and user state stay stable? |  | E8 |  |  |  |  |  |

### Gaps (14)

- H1: E2: no valid research run yet
- H2: E1, E3, E8: no valid research run yet
- H3: E4: no valid research run yet
- H4: E3, E5: no valid research run yet
- H5: E1, E6, E8: no valid research run yet
- H6: E7: no valid research run yet
- MQ-speed: E7: no valid research run yet
- MQ-intent: E2, E3, E4, E9: no valid research run yet
- MQ-operable: no protocol names it
- MQ-stable: E8: no valid research run yet
- REQ-001: a first engine exists (src/core, src/dom) and contains no network or model call; no check proves it yet, experiment E5 will test it
- REQ-015: a first engine exists and never removes content, but what does not fit is only left below the first screen: re-parking is not built (task P3.2)
- REQ-016: a first engine exists; its solve times were not measured under a throttled processor, experiment E7 will test it
- REQ-017: no preference experiment has run; the rule is stated in research/EXPERIMENTAL_PROTOCOL.md and has nothing to check yet

### References to records that do not exist (0)

None.

## Contributions

Human contributions by CRediT role (ANSI/NISO Z39.104-2022). Roles are proposals until the contributor confirms them.

### Rey-der (not yet confirmed by the contributor)

- **Conceptualization**: The idea of a deterministic layout system whose design profile is proposed by a multimodal model and calibrated by people; the research question; the requirement that hypotheses stay refutable. Basis: the layout briefs and the research brief of 2026-12-06.
- **Methodology**: The frame of the method: five architectures to compare, ablations, evaluation without an overall score, documented negative results, a research cockpit with evidence-based milestones, the terms repetition, counter-measurement and complementary perspective, the reference standards. Basis: the research, cockpit and standards briefs; the detailed protocols were proposed by the assistant.
- **Project administration**: Direction and priorities: cockpit first, the repository's name, the decision to make it public. Basis: instructions of 2026-12-06.
- **Resources**: The machine, the accounts and the repository. Basis: the work ran on the owner's machine and account.
- **Supervision**: Oversight of the AI-assisted work through the briefs and their rules. Basis: the briefs.

Not recorded: Validation: as of 2026-12-06 no result, text or code of the project has been checked by the owner or any other person. Software, Formal analysis, Investigation, Visualization and Writing were carried out with AI assistance and are listed in the assistance record.

## AI assistance

Recorded separately. An AI tool is not a contributor in the sense of CRediT and not an author.

| ID | Model | Tasks | Outputs | Human decision |
| --- | --- | --- | --- | --- |
| AI-001 | Claude Fable 5.2 (`claude-fable-5-2`); model identifier as reported by the tool | integrated plan, hypotheses with thresholds, experimental protocol; data model and status logic of the cockpit, command-line tools, generated documents; demo section and native CSS baseline A2; measuring chain for visible share: box method, pixel census, PNG decoder, evaluation, runner; protocol P-VIS-1, execution of runs R-0001 to R-0007, findings F-001 to F-004, decision D-013; standards register, requirements, traceability and open-science files; review and integration of the sub-agents' work | IMPLEMENTATION_PLAN.md, research/HYPOTHESES.md, research/EXPERIMENTAL_PROTOCOL.md, cockpit/logic.js, tools/, experiments/, demo/, baselines/a2-native.css, data/, tests/unit/ | none yet: not reviewed by a person |
| AI-002 | Claude Sonnet (alias 'sonnet'); the exact version behind the alias was not logged | verification of scientific attributions against primary sources; check which Anthropic programmes exist | research/sources/2026-12-06-credits-verification.md, research/sources/2026-12-06-anthropic-programmes.md | none yet: not reviewed by a person |
| AI-003 | Claude Sonnet (alias 'sonnet'); the exact version behind the alias was not logged | literature survey by web search and record lookups (abstract level) | the survey that research/STATE_OF_THE_ART.md and research/BIBLIOGRAPHY.bib are built on | none yet: not reviewed by a person |
| AI-004 | Claude Opus (alias 'opus'); the exact version behind the alias was not logged | state of the art, novelty analysis and bibliography written from the survey and the verification record | research/STATE_OF_THE_ART.md, research/NOVELTY_ANALYSIS.md, research/BIBLIOGRAPHY.bib | none yet: not reviewed by a person |
| AI-005 | Claude Sonnet (alias 'sonnet'); the exact version behind the alias was not logged | cockpit interface and its browser tests | cockpit/index.html, cockpit/cockpit.css, cockpit/app.js, cockpit/demo-data/, tests/browser/cockpit.spec.js | none yet: not reviewed by a person |
| AI-006 | Claude Sonnet (alias 'sonnet'); the exact version behind the alias was not logged | breakpoint baseline A1 | baselines/a1-breakpoints.css | none yet: not reviewed by a person |
| AI-007 | Claude Sonnet (alias 'sonnet'); the exact version behind the alias was not logged | versions, sources, scope and access of the reference standards; spot check of 20 bibliography entries against primary records | research/sources/2026-12-06-standards-verification.md, research/sources/2026-12-06-bibliography-spot-check.md | none yet: not reviewed by a person |
| AI-008 | Claude Sonnet (alias 'sonnet'); the exact version behind the alias was not logged | audit of the owner's website for a later trial; kept outside the repository | a private audit note outside the repository | none yet: not reviewed by a person |
| AI-009 | Claude Sonnet (alias 'sonnet'); the exact version behind the alias was not logged | cockpit view 'Quality and standards', its demo data and its browser tests | cockpit/app.js, cockpit/cockpit.css, cockpit/index.html, cockpit/demo-data/, tests/browser/cockpit.spec.js | none yet: not reviewed by a person; the coordinating assistant reran the tests and looked at the view at two widths |
| AI-010 | Claude Fable 5.2 (`claude-fable-5-2`); model identifier as reported by the tool | first engine: contract and profile formats, solver, browser adapter, the demo page as architecture A3, their unit and browser tests; a local trial on one section of the owner's website, outside the repository; repair of the findings of the second check (RV-002) and their tests | src/core/, src/dom/, src/index.js, demo/a3.css, demo/engine.js, demo/data/engine-contract.json, demo/data/profile.json, tests/unit/engine-core.test.js, tests/browser/engine-demo.spec.js, tests/unit/engine-review.test.js, tests/browser/engine-adapter.spec.js, tests/browser/fixtures/adapter.html, research/sources/2026-12-07-solver-second-check.md | none yet: not reviewed by a person |
| AI-011 | Claude Opus (alias 'opus'); the exact version behind the alias was not logged | attempt to refute nine claims about the first solver and its adapter (review RV-002) | a report with reproductions; its scripts are not part of the repository | none yet: not reviewed by a person; the coordinating assistant reran the reproductions before and after the repair |
| AI-012 | Claude Fable 5.2 (`claude-fable-5-2`); model identifier as reported by the tool | feasibility analysis of twenty UX principles as formal terms of the engine, at the owner's request; bibliography entries generated from Crossref records fetched on the same day; a trial of the contract check with misspelt field names, and an illustration of a grouping measure on the demo contract with made-up content heights | research/UX_PRINCIPLES_FEASIBILITY.md, research/sources/2026-12-07-ux-principles-sources.md, 69 entries in research/BIBLIOGRAPHY.bib | none yet: not reviewed by a person; nothing of the analysis is in the decision log |
| AI-013 | Claude Sonnet (alias 'sonnet'); the exact version behind the alias was not logged | confirm or correct 54 numbered references and content claims at primary records, and say where that was not possible | two reports with the record, the reading level and the corrections per item; summarised in research/sources/2026-12-07-ux-principles-sources.md | none yet: the reports were not checked by a person; AI-012 fetched the bibliographic records of the cited works again |
| AI-014 | Claude Fable 5.2 (`claude-fable-5-2`); as named by the tool | measure on the local website trial where the engine loses most (target sizes, grouping, load); design and implement the quiet start (mount option quiet, solver option hold, the helper renderHeld); write its tests and run mutants against them; repair the findings of the second check (RV-003); measure the three ways of starting on the trial | src/dom/adapter.js, src/dom/seen.js, src/core/solve.js, tests/unit/engine-core.test.js, tests/browser/engine-quiet.spec.js, research/sources/2026-12-07-quiet-start-second-check.md, the records of this change in data/ | the owner asked for the improvement and for testing it only on the owner's own website; the choice of the load jump as the point to tie in, and the design, are the assistant's and have not been reviewed by a person |
| AI-015 | Claude Opus (alias 'opus'); the exact version behind the alias was not logged | attack commit 8515d54 (quiet start, first version) along six questions and report defects with reproductions | a report with three defects, two weaknesses, gaps in the tests and two notes; summarised in research/sources/2026-12-07-quiet-start-second-check.md | none: the report was read and acted on by AI-014, not by a person |
| AI-016 | Claude Fable 5.2 (`claude-fable-5-2`); as named by the tool | measure the engine at very small and very wide windows on its demo page and on the local website trial; design and implement reserve forms and alternative reading orders; write their tests and run mutants against them; repair the findings of the second check (RV-004) | src/core/contract.js, src/core/solve.js, src/core/geometry.js, src/dom/adapter.js, tests/unit/engine-core.test.js, tests/unit/harmony-geometry.test.js, tests/browser/engine-adapter.spec.js, tests/browser/engine-edges.spec.js, research/sources/2026-12-07-edges-second-check.md, the records of this change in data/ | the owner asked for very small and very wide windows; the two additions to the contract and their rules are the assistant's design and have not been reviewed by a person |
| AI-017 | Claude Opus (alias 'opus'); the exact version behind the alias was not logged | attack commit c9aede5 (alternative reading orders) along seven questions; attack commit b514076 (the repairs and the reserve forms) along five questions | two reports with findings and reproductions; summarised in research/sources/2026-12-07-edges-second-check.md | none: the reports were read and acted on by AI-016, not by a person |

| Part of the work | Kind | Validated |
| --- | --- | --- |
| Research question, goal, rules of conduct, choice of reference standards | human conception (P-001) | set by the owner |
| Hypotheses H1 to H6 with thresholds, experiments E1 to E9, protocol P-VIS-1 | AI proposal within the owner's frame (AI-001) | not yet reviewed by a person |
| Cockpit, measuring chain, demo section, baselines | implementation with AI assistance (AI-001, AI-005, AI-006) | automated tests only; not yet reviewed by a person |
| Runs R-0001 to R-0007 and findings F-001 to F-004 | empirical validation by measurement, executed with AI assistance (AI-001) | reproducible from raw data by an automated test; counter-measured by a second method; not yet reviewed by a person |
| State of the art, novelty analysis, bibliography, source records | AI-assisted literature work at abstract level (AI-002, AI-003, AI-004, AI-007) | 20 of 163 entries re-checked by a second assistant; not yet reviewed by a person |
| Engine: contract and profile formats, solver, browser adapter, demo architecture A3 | implementation with AI assistance (AI-010, AI-011) | automated unit and browser tests; one second check by another AI assistant, whose findings were repaired (RV-002); weights set by hand by the assistant; not yet reviewed by a person |
| Feasibility analysis of UX principles as formal terms, with its source record and bibliography entries | AI proposal within the owner's frame (AI-012, AI-013) | references checked at primary records by two sub-agents, bibliographic records fetched a second time; contents read at the level the source record states; not yet reviewed by a person |
| Quiet start of the engine (mount option quiet, solver option hold, the helper renderHeld) | AI proposal within the owner's frame (AI-014, AI-015) | automated tests and mutants; a second AI check with three defects found and repaired; measured on one private page in one browser; not yet reviewed by a person |
| Reserve forms and alternative reading orders of a contract | AI proposal within the owner's frame (AI-016, AI-017) | automated tests and mutants; a second AI check in two rounds, its findings repaired; tried on one private page in one browser; not yet reviewed by a person |
