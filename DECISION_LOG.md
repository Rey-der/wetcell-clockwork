# Decision log

Newest first. Each entry: what was decided, why, what it would take to revisit.

## 2026-12-06

**D-009 The repository is public.** By the owner's instruction ("create the repo under my GitHub name, make it public"). Checked before the switch: all files scanned for e-mail addresses, local paths, phone numbers, domains, credentials and client names (none found); commit author is the GitHub noreply address; the website audit lives outside the repository. The only personal reference is the owner's first name, twice, in his own briefs. Consequence: every push is public; drafts such as the funding application are public as well and carry no personal data.

**D-008 Project name.** The GitHub project is named wetCell Clockwork, repository `wetcell-clockwork`, by the owner's instruction. "Kepler's Clockwork" remains the working title of the research initiative and of the paper draft, as given in the research brief, until the owner says otherwise. The local folder keeps its name. Prefix for CSS and data attributes: `cw`.

**D-007 Extraction is tested on generated boards first.** No moodboard was supplied, and a private one must not be published. Reference boards rendered from known parameter vectors give a ground truth and can be shared. Consequence: a positive result shows that this parameterisation is readable from pictures, not that arbitrary human moodboards are. Revisit when references made by people are available for publication.

**D-006 Preference calibration is tested in simulation first.** A chooser with a known preference shows whether the method can recover preferences at all and how many choices it needs. It is no substitute for people; the human part of H3 stays open until someone takes part.

**D-005 Finite set of simple integer ratios for proportions.** It makes the search finite and turns the non-linear area rule into a closed-form step per candidate. It is also the project's reference to Kepler's harmony. It is a design choice under test (ablation in E8), not a claim that such ratios are preferred by people; the literature on proportion preferences is mixed.

**D-004 The browser lays out; the engine chooses and verifies.** Text layout, grid geometry and intrinsic sizes stay with CSS. The engine decides arrangement, proportion and variant, and checks hard rules on measured content need and on the rendered result. A second layout engine in script was rejected as unnecessary complexity and as a source of disagreement with the real rendering.

**D-003 No build step, no runtime dependency.** Plain ES modules with JSDoc. Playwright is the only development dependency (browser tests). Text measurement libraries (Pretext) and off-DOM layout (Outlay) are not used: content need is measured in the real browser, which is the reference anyway. Revisit if measurement cost proves too high in E7.

**D-002 Copyright line.** `LICENSE` names "The wetCell Clockwork authors" as holder, because the owner has not said which legal name should stand there. To be replaced on the owner's word.

**D-001 Language and licence.** Code and documentation in English (the briefs stay in German as delivered). MIT for the project's own code, as the initialisation asks.

**D-000 The briefs stay at the repository root as delivered.** They are the task basis. They contain no credential and no website content. They must be reviewed with everything else before the repository is made public.
