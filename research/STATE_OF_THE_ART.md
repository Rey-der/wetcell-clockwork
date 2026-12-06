# State of the art

Where the parts of wetCell Clockwork (research initiative: Kepler's Clockwork) stand in published work. What is and is not new: [NOVELTY_ANALYSIS.md](NOVELTY_ANALYSIS.md). References: [BIBLIOGRAPHY.bib](BIBLIOGRAPHY.bib).

## Scope and how the sources were checked

The project: a vision-language model proposes an editable design profile at development time; a deterministic engine then chooses, for any window width and height, among a few admissible slicing-tree arrangements, a finite set of integer ratios and compact variants, checking hard rules before scoring; no model runs at runtime; people calibrate the soft weights by pairwise comparison. When this was written (6 Dec 2026) the engine was not built and no experiment on the hypotheses H1 to H6 had run; the current state is in [../PROJECT_STATE.md](../PROJECT_STATE.md), which is generated from the project data. Nothing below is a result of this project.

Sources: a literature survey by a web-research assistant and the verification record [sources/2026-12-06-credits-verification.md](sources/2026-12-06-credits-verification.md), both of 6 Dec 2026. Authors, title, venue and year were confirmed on Crossref, arXiv, the GitHub API or the author's or publisher's page. For most works only the abstract was read, for many only the record ("title-level" below). Two full arXiv pages were read (Luera et al., DesignPref). No paper was checked for retractions.

This limits what follows. A sentence reports what an abstract or page says, not whether it holds. The "meaning for this project" paragraphs are editorial judgement. A gap here is not evidence that no such work exists; see [How hard the search was](NOVELTY_ANALYSIS.md#how-hard-the-search-was).

Each theme separates **established** work, **recent** work by others (mostly 2022–2026, with a few earlier direct precursors) and its **meaning for this project**.

## 1. Extraction of parameters from visual references (part A)

**Established.** Vision as inversion of a generative model, "analysis by synthesis" [@yuille2006vision]; neural inverse graphics learning disentangled codes such as pose and lighting [@kulkarni2015deep]; UI hierarchy recovered from pixels [@zhang2021screen].

**Recent.** IG-LLM maps image embeddings to a structured 3D scene description [@kulits2024rethinking]. VLMaterial fine-tunes a VLM to write procedural material programs from a photo [@li2025vlmaterial]; a search snippet, not the abstract, said prompting alone was unreliable. Design2GarmentCode generates parametric pattern programs from images, sketches and text [@zhou2024design2garmentcode]. VIGA is a training-free loop that writes a program, renders it and inspects the discrepancy [@yin2026viga]. Against these, BlenderGym reports that state-of-the-art VLM systems struggle with code-based reconstruction [@gu2025blendergym], and four VLMs averaged 58.07 % on seven elementary geometric tasks such as whether two circles overlap [@rahmanzadehgervi2024blind]. Among tools, design-extract reads a live site's computed styles into tokens, with a model only behind an optional flag [@singh2026designlang]; designpull uses AI vision to write a prose DESIGN.md [@hasi982026designpull].

**Meaning for this project.** Models that emit editable parametric descriptions from images are an active line of work, in materials, garments and 3D. The survey found none that emits a numeric web-layout profile with ranges and uncertainty. Experiment E2 renders boards from known parameter vectors, so it has a ground truth. For the same reason it tests only whether the project's own parameterisation can be read back. The geometric weaknesses above suggest that ratio- and alignment-like parameters will be the hardest to recover.

## 2. Parameter spaces and design-space exploration (part B)

**Established.** Design Galleries shows users a dispersed set of parameter samples [@marks1997design]. Interactive evolutionary computation uses human evaluation as fitness [@takagi2001interactive]; preference galleries apply preference learning to design parameters [@brochu2007preference]. The modular scale ties type sizes to a ratio [@brown2011more].

**Recent.** Luminate has an LLM generate the dimensions of a design space for users to explore (study with eight writers) [@suh2023luminate]. Gradient descent on a neural model of task performance improves mobile layouts [@duan2020optimizing], and differentiable rasterisation fits vector parameters to image losses [@li2020differentiable]. DreamCoder grows a domain-specific language [@ellis2020dreamcoder].

**Meaning for this project.** Naming a design space's axes with a model is published; fitting them is not part of that work. Web layout is not differentiable in the way vector rasterisation is, so enumerating a finite candidate set is a reasonable route, though not a demonstrated better one. The dial audit E9 asks a question the survey did not search for.

## 3. Interpolation, reference states and switching stability (part C)

**Established.** Shepard's method interpolates irregularly spaced data [@shepard1968two]. A 2015 web formula interpolates linearly between two values across a viewport range, `min + (max − min) · ((100vw − minVP) / (maxVP − minVP))` [@madebymike2015precise]. Utopia (2021) interpolates two modular type scales, at a minimum and a maximum viewport, with named steps, no breakpoints and space derived from type [@gilyead2021utopia; @trys2024utopiacore]. The project credits Schmitt's 1938 trigger for hysteresis (record only) [@schmitt1938thermionic].

**Recent.** None found. One query on hysteresis or anti-flicker switching among layouts returned only practitioner posts. Two CHI 2008 studies of predictability in adaptive interfaces are relevant but were verified only as records [@gajos2008predictability; @findlater2008impact].

**Meaning for this project.** Interpolating design parameters between reference viewport states is established practice for type and spacing. The project interpolates over log width and log height jointly and keeps the arrangement choice separate; whether its reference states act as hidden breakpoints is what the E8 ablation tests. Switching stability is under-searched, and the adaptive-UI studies must be read before the project says anything about users and switching.

## 4. Constraints and layout optimisation (part D)

**Established.** Constraint-based graphics go back to Sketchpad [@sutherland1963sketchpad]. CCSS put linear hard and soft constraints into the CSS cascade [@badros1999ccss], solved with Cassowary [@badros2001cassowary]; Grid Style Sheets, a constraint-based CSS engine, has been dormant since 2019 [@gss2013engine]. SUPPLE treats UI generation as minimising estimated user effort given a functional specification, a device model and a user model [@gajos2004supple; @gajos2010supple]. A survey maps integer programming and meta-heuristics for GUI design and treats objectives as given or expert-assembled [@oulasvirta2020combinatorial]. Title-level: GRIDS [@dayama2020grids], ORC Layout [@jiang2019orc], adaptive grid-based document layout [@jacobs2003adaptive], a review of document formatting [@hurst2009review].

Slicing floorplans are represented as normalised Polish expressions in one-to-one correspondence with skewed slicing trees (from search snippets) [@wong1986new]; Stockmeyer gives an exact algorithm for fitting a slicing tree to given module shapes [@stockmeyer1983optimal]; Otten's content is unverified [@otten1982automatic]. Squarified treemaps slice recursively with aspect ratio as objective, without semantics or hard rules [@bruls2000squarified]. Constraint handling prefers feasible over infeasible solutions (abstract level) [@deb2000efficient]. Objectives can be inferred from chosen solutions by inverse optimisation [@ahuja2001inverse] or inverse reinforcement learning [@ng2000algorithms; @abbeel2004apprenticeship], learned from example designs [@odonovan2014learning; @odonovan2015designscape] or codified from guidelines [@merrell2011interactive] (the last three title-level).

**Recent.** SMT-Layout adapts one specification to many screen sizes: a development-end stage simplifies constraints, a terminal-end stage solves incrementally with MaxSMT and weighted soft constraints [@li2024smtlayout]. In "Automating UI Optimization through Multi-Agentic Reasoning" (framework name AutoOptimization), LLM agents select and parameterise objectives from a user's verbal preferences, a solver builds a Pareto set and a validation step picks the layout, per the survey's reading of the abstract [@li2026automating]. "Preference-Guided Multi-Objective UI Adaptation" is verified as a record only [@song2025preference]. Co-Layout has an LLM extract constraints from a prompt and optimises interiors with integer programming [@xiang2025colayout]. Penrose renders mathematical notation as diagrams (title-level) [@ye2020penrose].

**Meaning for this project.** Feasibility before score, weighted soft objectives, slicing trees and fitting trees to shapes are established. A language model stating constraints or objectives for an exact solver is published, as is a development/deployment split across screen sizes. Slicing trees restricted to semantically admissible arrangements with area-share and reading-order rules were not searched. Like SUPPLE and SMT-Layout, the project's engine solves at runtime; it differs in having no model and a small finite search, not in having no runtime computation.

## 5. Adaptive information architecture and semantic structure (part E)

**Established.** Grouping laws go back to Wertheimer [@wertheimer1923untersuchungen] and have an a-contrario formalisation [@desolneux2008gestalt]. Rico is the standard dataset of UI hierarchies [@deka2017rico]; scene graphs serve as structured input to generation [@johnson2018image].

**Recent.** Perceptual groups inferred from screenshots by proximity, similarity, connectedness and continuity reached F1 0.593 on 1,091 app screenshots and 0.783 on 20 prototypes [@xie2022psychologically]; a learned semantic-group detector exists [@xiao2024uisemantic]; Neural Design Network uses relationship graphs as layout constraints [@lee2020neural].

**Meaning for this project.** The project declares groups, priorities and reading order in a contract instead of detecting them. That avoids detection error but makes correctness depend on the contract's author. The demotion ladder (lower-priority components move into compact or collapsible variants) has no precedent in the survey, which did not search for one; SUPPLE's device adaptation and the adaptive-UI studies of section 3 are the nearest relatives.

## 6. Deterministic runtimes and distillation of model knowledge into explicit programs (part F)

**Established.** Model compression [@bucilua2006model] and knowledge distillation [@hinton2015distilling] move a large model's behaviour into a smaller artifact.

**Recent.** Distillation into explicit form: a soft decision tree that generalised better than one trained on the original data [@frosst2017distilling]; programs searched near a neural policy that were readable and transferred better to unseen tracks [@verma2018programmatically].

Model-driven discovery: FunSearch evolves programs with a frozen LLM and an automated evaluator; it found a larger cap set in eight dimensions and better online bin-packing heuristics, only 4 of 140 runs found the 512-vector set, and the authors exclude problems without a rich automatic score [@romeraparedes2024funsearch]. AlphaEvolve edits code in an evolutionary loop with automated evaluators [@novikov2025alphaevolve; @georgiev2025mathematical]; related loops and open implementations: [@lehman2022evolution; @liu2024eoh; @openevolve2025openevolve; @lange2025shinkaevolve; @assumpcao2025codeevolve]. Eureka has GPT-4 write reward code refined by evolutionary search and in-context human feedback; it beat expert rewards on 83 % of 29 RL environments [@ma2024eureka]. DrEureka also proposes parameter ranges [@ma2024dreureka]; Text2Reward writes interpretable reward code refinable by human feedback [@xie2024text2reward]. LLM-SR lets the LLM propose equation structures while an optimiser fits parameters [@shojaee2025llmsr]; LLM-SRBench warns that memorised equations inflate benchmark performance [@shojaee2025llmsrbench]. Other LLM-written code is kept as reusable skills or policies [@wang2023voyager; @liang2022code]; OPRO instead keeps the LLM as optimiser at run time [@yang2024opro]; the AI Scientist is context only [@lu2024aiscientist].

The opposite design puts a model at generation or run time: LLM layout generators [@feng2023layoutgpt; @lin2023layoutprompter; @shi2025layoutcot; @li2025layspa]; Design2Code, which found models weakest at recalling elements and producing correct layout on 484 real pages [@si2025design2code], and successors that target one viewport or interaction as far as their abstracts say [@wan2025dcgen; @xiao2024interaction2code; @li2024sketch2code; @gui2025webcode2m; @yun2024web2code]; and generative UI, whose output was overwhelmingly preferred over markdown and comparable to human experts in at least 50 % of cases, with strong model dependence [@leviathan2026generativeui; @chen2025generativeinterfaces; @liu2026alignui].

**Meaning for this project.** "Use the model once, keep an explicit artifact" is well precedented. Eureka and Text2Reward do it for objectives, FunSearch and AlphaEvolve for programs, and LLM-SR splits proposed form from fitted numbers. All rely on a cheap automatic evaluator. The project has none for taste and substitutes a few human comparisons, a regime these systems do not address. Its model also writes less: it fills values into a schema people designed.

## 7. Preference learning and human-in-the-loop calibration (part G)

**Established.** Paired-comparison scaling [@thurstone1927law] and the Bradley–Terry model [@bradley1952rank]; preference learning [@furnkranz2011preference]; Gaussian-process preference learning [@chu2005preference]. Gajos and Weld elicit the cost weights of an interface optimiser from user judgements [@gajos2005preference].

**Recent.** Preferential Bayesian optimisation finds an optimum from duels [@gonzalez2017preferential]. Sequential line search and sequential gallery let crowds or users optimise continuous visual parameters [@koyama2017sequential; @koyama2020sequential], with MIT-licensed code [@koyama2018slsrepo]. Crowd evaluations optimised interface features [@dudley2019crowdsourcing]. Title-level: [@liao2023interaction; @chan2022investigating; @dudley2026putting]. LQ2 trains a chart-layout scorer on crowdsourced pairs [@wu2021lq2]. DesignSense collected 10,235 layout preference pairs and found that text-to-image reward models do not generalise to layout [@gopal2026designsense]. LILO has an LLM turn free-form feedback into preference signals for Bayesian optimisation [@kobalczyk2025lilo]. DesignPref collected 12,000 comparisons from 20 professional designers with low agreement (Krippendorff's α 0.248); personalised models helped only slightly [@peng2025designpref].

**Meaning for this project.** E4's logistic fit is the simplest established method; preferential BO and gallery search are coded alternatives. Gajos and Weld 2005 is the direct precedent for calibrating an optimiser's named weights from human judgements. LQ2 and DesignSense learn opaque scorers instead. DesignPref predicts that calibration with one person yields that person's profile.

## 8. Evaluating aesthetics, and vision-language models as judges

**Established.** Birkhoff's *Aesthetic Measure* is the origin of aesthetics as a computable score (not read) [@birkhoff1933aesthetic]. Standard are questionnaire dimensions for web aesthetics [@lavie2004assessing] and the aesthetics–usability link [@tractinsky2000beautiful]. Complexity and colourfulness models plus demographics explain about half the variance in first impressions of 450 websites rated by 548 volunteers [@reinecke2013predicting]; eight automatic metrics explain up to 49 % for web pages and 32 % for apps [@miniukovich2015computation; @miniukovich2014quantification]. Clutter and complexity: [@rosenholtz2007measuring; @michailidou2008visual; @tuch2009visual; @ngo2003modelling]. Cultural differences (title-level): [@reinecke2014quantifying].

**Recent.** A CNN learns webpage aesthetics, with a secondhand R² of about 72 % [@dou2019webthetics]. UIClip agreed best with 12 designers among the baselines tested [@wu2024uiclip]. AesthetiQ aligns MLLMs to layout aesthetics (title-level) [@patnaik2025aesthetiq]. On 30 UIs, three multimodal models correlated moderately with people on aesthetic pleasure but near zero or negatively on ease of use, clarity and visual hierarchy, with pairwise accuracy of 53–60 % and internal inconsistencies [@luera2025mllm]. Zero-shot GPT-5 agreed with designers on 57.7 % of binary choices [@peng2025designpref]. A statistical framework tests whether an AI judge is equivalent to experts [@edwards2025aijudges]. Results not read: [@jeon2025wiserui; @chen2024mllmjudge; @huang2024aesbench; @wu2023qalign; @zheng2023judging; @jung2025uibench; @huang2026figmaeval].

**Meaning for this project.** H4's agreement measure uses a model judge, and models are least reliable on hierarchy and clarity, the qualities the engine optimises. A model-judge result should pass an equivalence test against people [@edwards2025aijudges] before it is reported as more than a statement about the model. Metrics leave half the variance unexplained, so the soft score cannot validate itself.

## 9. Responsive-design practice as the baseline

**Established.** Responsive design: fluid grids, flexible images, media queries [@marcotte2010responsive]. Intrinsic design: Grid, Flexbox and related techniques that adapt to space, often without media queries [@zeldman2018intrinsic]; Every Layout argues against breakpoints and magic numbers [@pickering2019every]. The platform offers CSS Grid [@atkins2025cssgrid2], container queries [@baron2025cssconditional5] and `text-wrap: pretty` [@argyle2023textwrap]. Line breaking as optimisation [@knuth1981breaking]; line length and screen reading (title-level) [@dyson2001influence]. WCAG 2.2 sets reflow at 320 CSS px, text resize to 200 % and 24×24 px targets [@w3c2024wcag22]. Search-based tools detect and repair responsive failures in existing CSS (title-level) [@walsh2017redecheck; @althomali2019automatic; @mahajan2018automated]. One peer-reviewed usability study of responsive sites was found (title-level) [@groth2015efficiency].

**Recent.** Web-code generation benchmarks cover one viewport (section 6); the survey saw none for multi-viewport behaviour, reading only snippets of most.

**Meaning for this project.** Baseline A2 embodies a mature practice built to adapt without breakpoints, and "A2 is as good" is a live outcome. The ReDeCheck line measures failures close to protocol measures M2–M5 and could, once read, serve as an independent counter-measurement.

## 10. Open-source systems

GitHub API, 6 Dec 2026, unless marked.

| Repository | Licence, last push | What it does | Relation |
| --- | --- | --- | --- |
| abi/screenshot-to-code [@abi2023screenshot] | MIT, 2026-11-15 | screenshot to front-end code with a model | per-page model output; no profile, no constraints |
| wandb/openui [@wandb2026openui] | Apache-2.0, 2026-11-05 | describe a UI, see it rendered | generative, runtime |
| ciszkin/DraftsLLMan [@ciszkin2026draftsllman] | MIT, no dates shown | LLM states relations, Cassowary computes coordinates; SVG | closest LLM-plus-solver code; per drawing; tiny |
| design-extract, extract-design-system, design-md-extractor [@singh2026designlang; @arvindrk2026extract; @jpoindexter2026designmd] | MIT, 2026 | tokens from a live site's code | not from images |
| hasi98/designpull [@hasi982026designpull] | MIT, 2026-05-02 | AI vision writes a DESIGN.md | prose, not a numeric profile |
| OpenEvolve, ShinkaEvolve, FunSearch code [@openevolve2025openevolve; @lange2025shinkaevolve; @romeraparedes2024funsearch] | Apache-2.0 | program evolution | needs automatic evaluators |
| sequential-line-search, sequential-gallery [@koyama2018slsrepo] | MIT, 2025-11-11 | preferential BO tools | ready calibration machinery |
| trys/utopia-core [@trys2024utopiacore] | none declared, 2024-09-19 | Utopia's calculations | interpolated type and space |
| gss/engine [@gss2013engine] | MIT, 2019-12-17 | constraint-based CSS | dormant precedent |
| pretext, outlay [@lou2026pretext; @custer2026outlay] | MIT (credits record) | text measurement; off-DOM flexbox and grid | measurement, not decision |

The survey's repository search found nothing combining a VLM-derived numeric profile, a constraint-and-score engine and human pairwise calibration.

## Cautionary and negative results the project must take seriously

1. **Simple proportions are not known to be preferred.** From search summaries, not the papers: rectangles at 1.5 and 1.618 were equally preferred [@boselie1992golden]; three experiments found no golden-ratio preference but a strong one for 1:1 [@davis1991unity]; there is "moderately good evidence" for Fechner's phenomenon but no clarity on the golden section itself [@mcmanus1980aesthetics]; a review finds real effects that are sensitive to careless method [@green1995all]. See also [@mcmanus2010beyond; @godkewitsch1974golden; @hoge1995fechner; @benjafield1985review]. Nothing was found for web layouts. The ratio set is a vocabulary to test against non-simple controls, not a perceptual claim.
2. **People disagree.** α = 0.248 among professional designers [@peng2025designpref]; demographics were needed to reach half the variance [@reinecke2013predicting]. A calibrated profile describes its panel.
3. **Model judges fail on structure and geometry** [@luera2025mllm; @peng2025designpref; @rahmanzadehgervi2024blind; @gu2025blendergym], and generic reward models do not transfer to layout [@gopal2026designsense].
4. **Metrics explain about half the variance at best** [@reinecke2013predicting; @miniukovich2015computation].
5. **Model-driven discovery needs cheap, objective evaluators** and varies strongly between runs [@romeraparedes2024funsearch]; memorisation inflates benchmarks [@shojaee2025llmsrbench]. With costly, noisy human pairs, the number of rounds and the stability of fitted weights are a research risk.
6. **Runtime generation is not strictly worse in quality** [@leviathan2026generativeui]. A design without runtime inference must be justified by cost, latency, reproducibility and verifiability.
7. **Predictability of adaptive interfaces** [@gajos2008predictability; @findlater2008impact]: unread, possibly constraining how often the engine may switch.

## Not verified

Not in the bibliography; do not cite without checking.

- Birkhoff's formula as "order over complexity" (from memory in the survey); Otten 1982 as a treatment of slicing floorplans.
- "Riethmuller" as author of the 2015 fluid-type article; the page shows only "Mike (MadeByMike)".
- preprints.org 202511.2063 (responsive versus fixed layouts, claimed 32 % faster tasks): HTTP 403. A core.ac.uk thesis on responsive, adaptive and mobile sites: unread.
- Jen Simmons's 2018 An Event Apart slides; Google's Generative UI blog post (dated 2025-11-18 per search) and its "a minute or more" generation time.
- Named without a verified record: InfiniteWeb, WebRenderBench, FullFront; "Aesthetic discrimination of graph layouts" (arXiv 1809.01017); Wersin ratios on A List Apart, an R package vignette, a 2:3:5 grid paper with garbled text.
- From the credits record, marked secondary or unverified there: that *Harmonices Mundi* Book III derives exactly the engine's seven consonances; the attribution of 6:5, 5:3 and 8:5 to Zarlino; Bringhurst's 45–75 characters per line.
- Beyond abstract or record: results of AesBench, Q-Align, WiserUI-Bench, UI-Bench, FigmaEval, MLLM-as-a-Judge, UIClip; findings of the ReDeCheck line, Groth and Haslwanter, Tractinsky 2000, Tuch 2009, Michailidou 2008, Gajos 2008, Findlater 2008, Chan 2022, Liao 2023. Full texts of all works.
