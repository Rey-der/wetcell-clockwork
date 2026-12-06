# Novelty analysis

A critical sorting of what in wetCell Clockwork is borrowed, followed, combined, possibly new or merely hoped. The literature and the limits of its checking are in [STATE_OF_THE_ART.md](STATE_OF_THE_ART.md). When this was written (6 Dec 2026) the engine was not built and no experiment on the hypotheses H1 to H6 had run (current state: [../PROJECT_STATE.md](../PROJECT_STATE.md)); nothing below is a result.

**Conclusion first.** No component of the project is new; each has a published precedent, most of them established. What may become a contribution is narrower: a tested combination (model at development time → explicit profile → deterministic constraint-first engine → human pairwise calibration) for responsive web layout, plus an evaluation method that compares it fairly with native CSS on held-out window geometries. Even that is a candidate only, until experiments E1–E6 have run, and its novelty rests on a search that read abstracts, not full texts.

## 1. Established methods the project merely uses

| Ingredient | Prior work | Difference |
| --- | --- | --- |
| Arrangements as slicing trees; fitting a tree to shapes | [@wong1986new; @stockmeyer1983optimal; @bruls2000squarified] | leaves are web components, not circuit modules |
| Hard rules before soft scoring; feasible preferred over infeasible | [@badros1999ccss; @deb2000efficient; @gajos2004supple] | none |
| Normalised weighted soft objectives over a finite candidate set | [@oulasvirta2020combinatorial; @gajos2010supple] | none |
| Logistic (Bradley–Terry type) fit of pairwise choices | [@thurstone1927law; @bradley1952rank] | none |
| Parameters interpolated between reference viewport states | [@shepard1968two; @madebymike2015precise; @gilyead2021utopia] | width and height jointly, not width alone |
| Hysteresis against flapping | [@schmitt1938thermionic] | none |
| Simple ratios as a design vocabulary | [@brown2011more; @kepler1619harmonices] | none |
| Browser does text and grid layout | [@atkins2025cssgrid2; @baron2025cssconditional5; @zeldman2018intrinsic] | none |
| Test inputs rendered from known parameters | [@yuille2006vision] | none |
| A large model's behaviour kept as a small artifact | [@bucilua2006model; @hinton2015distilling] | the artifact is a parameter file |

## 2. Recent research by others that the project follows

| Idea | Published by | What the project does differently |
| --- | --- | --- |
| A VLM emits an editable parametric description from images | [@li2025vlmaterial; @zhou2024design2garmentcode; @kulits2024rethinking; @yin2026viga] | web layout; numeric profile with ranges and uncertainty |
| An LLM writes an explicit objective once, used without the LLM | [@ma2024eureka; @xie2024text2reward] | the model fills a human-designed schema; it writes no objective |
| The model proposes form, fitting calibrates | [@shojaee2025llmsr] | fitting from human pairs, not data |
| A language model states constraints or objectives, a solver decides | [@li2026automating; @xiang2025colayout; @ciszkin2026draftsllman] | once at development time, from pictures, not per request from words |
| Layout specification compiled for many screen sizes | [@li2024smtlayout] | finite enumeration, not MaxSMT; weights calibrated by people |
| Optimiser weights elicited from human judgements | [@gajos2005preference] | aesthetic objectives, not user effort; model-proposed start |
| Pairwise human data calibrates layout scoring | [@wu2021lq2; @gopal2026designsense] | named weights, not a learned scorer; at most 40 choices |
| Equivalence tests for model judges | [@edwards2025aijudges] | not yet in the protocol; recommended |

## 3. The project's own combination of existing methods

A model reads reference pictures once → a profile with value, range, origin and uncertainty per parameter → reference states that carry parameters, not layouts, interpolated over log width and log height → a finite candidate set (authored slicing trees × integer ratios × variant ladder) → hard rules first, with a named conflict result → weighted soft score with a switch penalty → verification on the rendered page → pairwise calibration of the weights → a runtime with no model and no network.

Every link appears in sections 1 and 2. The chain as a whole was not found. That describes a combination, not a contribution: a combination becomes one only if it shows something its parts, used separately, do not.

## 4. Contributions that may be new

Conditional. None may be claimed before the stated evidence exists.

| Candidate | Closest prior work, exact difference | What must be shown, by which experiment |
| --- | --- | --- |
| C1. VLMs recover a numeric web-layout profile, with usable uncertainty, from pictures | VLMaterial, Design2GarmentCode: programs in other domains; designpull: prose; design-extract: reads code | E2: per-parameter Spearman interval excluding zero and error below both no-information baselines, for at least two models; uncertainty tracks error. Covers only the project's schema; a test on human-made references is not in the protocol |
| C2. A model-proposed profile plus at most 40 choices predicts the same person's held-out choices | Gajos and Weld 2005 calibrate an optimiser from user judgements; new here are the model-proposed start and the aesthetic objectives | E4 with people, not simulation, at the 5 % level. Then that a model-derived start needs fewer choices or ends better than a calibrated hand-written start (A3); that comparison is not in the protocol |
| C3. The engine with a model-derived profile matches or beats native CSS on held-out geometries without breaking hard rules | SUPPLE and SMT-Layout adapt with solvers; A2 adapts without breakpoints | E1 and E6 on sets H and X: H2 and H5 criteria, better than A2 on at least one measure and worse on none. If A2 is as good, C3 falls |
| C4. An evaluation method for responsive layout over a two-dimensional geometry space with a fixed holdout and extrapolation set | only single-viewport generation benchmarks seen; the ReDeCheck line (unread) tests responsive failures | published harness and E1 data, a rerun by someone outside the team, and a reading of the ReDeCheck line |
| C5. Reference states carrying parameters do not act as hidden breakpoints | Utopia interpolates two states, type and space only | E8: the nearest-reference ablation differs measurably on M12 and the E1 measures |

The area-rule parametrisation (the ratio fixes the width, the share the height) is a convenience of the finite set, close to fitting slicing trees to module shapes [@stockmeyer1983optimal]. It is not a candidate.

## 5. Hypotheses that are unproven

H1 to H6, all open with no data when this was written (their status is derived from findings and shown in the cockpit). Also unproven: the research question; that the six dials have independent visible effects (E9); that the finite ratio set is not worse than continuous ratios (E8); that anyone prefers simple ratios, which the literature partly contradicts; that the solve stays under 50 ms at the 95th percentile (E7); and that what ends up in the profile is the model's design knowledge rather than that of the schema's authors.

## Closest prior work to the whole chain

| Rank | Work | Already does | Remains different |
| --- | --- | --- | --- |
| 1 | SUPPLE and preference elicitation [@gajos2004supple; @gajos2005preference; @gajos2010supple] | deterministic optimisation of an interface under device constraints; weights elicited from user judgements; no model at runtime | no model proposes the costs; costs are user effort, not proportion; no interpolation over window geometry |
| 2 | Multi-agentic UI optimisation, "AutoOptimization" [@li2026automating]; [@song2025preference] (record only) | LLM agents choose and parameterise objectives, a solver builds a Pareto set, validation picks | model per use, from words; no pairwise calibration, slicing arrangements or ratio set |
| 3 | SMT-Layout [@li2024smtlayout] | development/terminal split; hard and weighted soft constraints; many screen sizes | no model, no learned weights, no ratio vocabulary |
| 4 | Eureka, Text2Reward [@ma2024eureka; @xie2024text2reward] | model writes an explicit objective once, refined with human feedback | RL reward scored by task return; nothing visual; no hard rules |
| 5 | Co-Layout, DraftsLLMan [@xiang2025colayout; @ciszkin2026draftsllman] | model states constraints, solver computes the layout | model per request; interiors, SVG |
| 6 | O'Donovan et al., Merrell et al. [@odonovan2014learning; @odonovan2015designscape; @merrell2011interactive] | objectives learned from examples or codified from guidelines | no model; not responsive (title-level) |
| 7 | Utopia [@gilyead2021utopia] | interpolation between two reference states, no inference | hand-chosen; type and space only; no arrangement choice |
| 8 | FunSearch, AlphaEvolve [@romeraparedes2024funsearch; @novikov2025alphaevolve] | model discovers a deterministic program at development time | needs a cheap automatic evaluator; writes code, not values |

Unread and possibly closer than their titles suggest: [@jacobs2003adaptive; @jiang2019orc; @dayama2020grids; @patnaik2025aesthetiq; @song2025preference]. Each must be read in full before any novelty sentence is published.

## What a reviewer would object to

1. **Circular extraction test.** E2 boards are rendered from the project's own six parameters, which the team chose to be visible. Success shows that this schema is legible, not that a model extracts aesthetic knowledge from a human moodboard.
2. **No discovery is tested.** The question says "discover, formulate and calibrate". The protocol tests only whether a model fills values into a schema people wrote.
3. **The ratio set is arbitrary.** Eight ratios named after consonances are a design choice; the perception literature is mixed to negative. The claim in `src/core/harmony.js` that Kepler derives these seven consonances in Book III is marked unverified in the credits record. E8 compares continuous ratios on objective measures only, not on preference.
4. **One section is not a design system.** Six components, one content model, one browser, one machine.
5. **Model agreement is not human preference.** H4 ranks with a model, and models are weakest on hierarchy and geometry, which the engine optimises.
6. **One model family throughout.** Only Claude models are available at development time (plan, section 1). Extractor, judge, code and baselines may share one family; "two different models" in E2 may be two versions of it.
7. **Baselines by the same team.** A1 is written by an agent and reviewed by the lead; A2 doubles as the engine's fallback. A weak A2 flatters the engine. An outside practitioner should write or review it.
8. **Simulation favours the method.** E4's simulated chooser follows the same logistic model as the fit (LIMITATIONS.md, item 3). Success shows that the code works, nothing more.
9. **One person is not a preference.** At most 40 choices, probably from one person, with six repeats, estimate that person's taste. α = 0.248 among designers predicts poor transfer.
10. **Straw-man efficiency.** H6 compares with a model called on every resize, which nobody would build. The realistic competitor, native CSS, also has no inference.
11. **"No runtime inference" is not distinctive.** SUPPLE, CCSS and SMT-Layout run without a model too. Using a model before deployment is provenance, not a runtime property.
12. **Many tests, no correction.** Six parameters, fourteen measures, several sets and architectures, and no stated correction for multiple comparisons.
13. **Thin literature check.** The closest works were read at title or abstract level.

## What must not be claimed

- "The first system that …" or "a novel method for …" about any component.
- "Models can extract aesthetic knowledge from references." At most, after E2: "models recovered these named parameters of our own schema from boards rendered from it."
- That Kepler's or musical ratios make more pleasing layouts, or that Kepler derived exactly these seven.
- "Human-calibrated" for anything resting on simulation or a model's ranking.
- "Generalises," without the holdout and extrapolation numbers beside it.
- "More efficient than AI-based layout," without naming native CSS as the realistic comparison.
- "A design system," for one section.
- That the engine works, before it is built and E1 has run.

## How hard the search was

The survey ran on one day through web search and the Crossref, arXiv and GitHub APIs and mostly read abstracts. Its own account of what it sought and did not find:

| Question | Effort | Outcome |
| --- | --- | --- |
| VLM emits a numeric design profile with ranges and uncertainty, used by a deterministic responsive engine | about six searches, two extended, plus GitHub | closest: designpull (prose), design-extract (code), InfiniteWeb (unverified) |
| Hysteresis among layout arrangements | one query; control theory not searched | practitioner posts |
| Proportions restricted to integer ratios, compared with other sets | one query; typographic canon not searched | practitioner material |
| Per-objective weights for web layouts from pairs | one query | LQ2, DesignSense, Gajos and Weld 2005 |
| Multi-viewport benchmarks for generative models | two searches, snippets | none seen |
| Admissible slicing trees with area and reading-order rules for web content | not searched | unknown |

Several DOIs the assistant recalled from memory were wrong and were caught by Crossref; no paper was checked for retraction. Under these conditions "not found" is weak evidence of novelty. Today's honest position: the novelty is modest, lies in the tested combination and its evaluation against native CSS rather than in any component, and has not yet been tested.
