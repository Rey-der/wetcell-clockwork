# Twenty UX principles and the engine: a feasibility analysis

Analysis of 7 Dec 2026, on the state of the repository at commit `c945195`. It answers a question from the owner: can twenty named "UX laws" be built into this system as mathematics, and can they be combined into one framework that computes, scores, optimises and adapts interface quality by itself?

Nothing below is the result of an experiment. Proposals are proposals: none is in the decision log, and none changes a protocol. References: [BIBLIOGRAPHY.bib](BIBLIOGRAPHY.bib). How each source was checked: [sources/2026-12-07-ux-principles-sources.md](sources/2026-12-07-ux-principles-sources.md).

## Verdict

1. **The twenty are four different kinds of statement.** Three are quantitative regularities that can be computed from a layout: Fitts's law, the Hick–Hyman law and grouping by proximity. Eight are findings that hold where they were measured (memory for lists, judgements of episodes and of appeal, grouping in simple patterns, behaviour in reward programmes) and have no formula that transfers to an interface. Six are practitioners' rules. Three are maxims without empirical content (Tesler, Postel, Occam).
2. **The part that can be defended is the design the engine already has**: hard rules first, then a weighted sum of separately reported goals, over a finite set of candidates. No new framework is needed for that part. What is missing are a few terms, and the inputs they need.
3. **One number for "UX" cannot be supported.** A meta-analysis of 73 studies found the three accepted aspects of usability correlated only weakly with one another, between .16 and .25 [@hornbaek2007meta]. The project's own protocol already says "no combined score". A vector of named measures, with one estimate of task effort in countable units, is what the evidence carries.
4. **Five of the twenty lead to a quantity in the solver (two of those are probably redundant), four to checks of a contract, two to a budget for the engine's own behaviour, two to rules for evaluation. Seven should stay out.** Section 3 has the table.
5. **Self-optimisation is feasible in one form only**: an offline loop that fits the weights of a versioned profile from pairwise comparisons, tests the new version on held-out data and needs a person's approval before it replaces the old one. That is experiment E4, already planned. A loop that changes layouts from live behaviour is not feasible here: it contradicts requirement REQ-001, it needs far more visitors than the effects are large (section 6.6), and the studies on adaptive interfaces name its costs.
6. **Every new term enters as a hypothesis.** That Fitts's law is true does not show that choosing layouts by it changes what visitors do. The first stage therefore only measures (section 6.9).
7. **Eight findings about the present architecture came to light on the way** (section 8). Two are defects whatever is decided about the rest. The most concrete: the contract check accepts misspelt optional fields without notice, which silently switches a rule off.

## 1. Scope, and how the sources were checked

"The system" is read as wetCell Clockwork: the layout engine (`src/core`, `src/dom`) and the research cockpit with its protocols. If another system was meant, sections 2, 6 and 8 do not apply; sections 3 to 5 do.

Sources were checked on 7 Dec 2026 by two web-research assistants against Crossref records, the RFC editor, the W3C, publishers' and authors' pages. The record of that check lists, for every source, what was read: the bibliographic record only, an abstract, or the text. Where only the record was confirmed, this document says "record only" and describes the work by its title or by a second source that was read. Three things could not be confirmed and are therefore not used: the definition in ISO 9241-11:2018, the figure of 400 ms ascribed to Doherty, and a primary source for "recognition is easier than recall".

The two parts of this document have different standing. Sections 3 to 5 report what sources say and how it relates to the engine. Sections 6 to 9 are editorial judgement and design proposals by an AI assistant, not reviewed by a person.

## 2. The system as it stands

### 2.1 What the engine decides

For one section of a page and one window size, the engine picks one of finitely many candidates. A candidate `x` is an arrangement (a slicing tree over the section's components), one proportion per row from a fixed set of simple ratios, and one option per declared variant (for example a compact density). The demo contract has 4 arrangements and 222 candidates; a contract is limited to 2,048.

In symbols, with contract `c`, profile `π`, environment `e` (the visible box, the frame of the section, minimum widths) and the measured needs `n` of the components:

```
X            = candidates(c, π)                       finite, fixed order
L(x)         = layout of x from e and n               one rectangle per component
V(x)         = violated hard rules of L(x)            inline, visible, order, unmeasured
R_0 ⊂ R_1 …  = components released by the contract's relaxations, in the declared order
F_r          = { x : every violation in V(x) is "visible" for a component in R_r }
r*           = the first r with F_r not empty
x*           = argmax over F_r* of  S(x) + stay(x, previous) ;  ties go to the earlier candidate
S(x)         = Σ_i w_i · f_i(x) / Σ_i w_i ,   f_i ∈ [0, 1]
```

The seven goals `f_i` are `visible`, `fit`, `measure`, `wrap`, `balance`, `fill` and `comfort`; the weights `w_i` come from the profile and are set by hand so far. `stay` adds a small bonus to what is shown now, so that the layout does not flicker at a boundary. If no `F_r` has a member, the result is labelled unsatisfiable and names the rules.

This is a lexicographic programme: feasibility, then the fewest relaxations, then the weighted sum. It is deterministic by construction and by test: the same four inputs and the same previous candidate give the same result. The browser adapter measures, applies the answer and checks the rendered page with the same rule code.

### 2.2 What the engine can see

| It sees | It does not see |
| --- | --- |
| rectangles of components, their order, the visible box | anything inside a component: links, buttons, form fields |
| line count and last line of declared text parts, characters per line | colour, contrast, type weight, pictures |
| the author's priority and "mandatory" per component | what a visitor wants to do, or does |
| the candidate shown before | time: no sessions, no sequences of screens, no clock |
| the cost the author gave a reduced form | how the page relates to other pages or other sites |

The decision is taken for one section at one moment. Principles about time (response time, peak and end, progress towards a goal), about memory across screens (Miller, serial position) and about a product as a whole (Tesler, Postel) have no variable in this decision. They can reach the system only at three other places, or not at all.

### 2.3 What the research side has already fixed

- The protocol defines fourteen objective measures and ends: "Reported per measure, with medians and ranges. No combined score." Two of them are UX principles in the present sense: M6, group contiguity, and M14, interactive elements below 24 × 24 CSS pixels. Neither is implemented yet; the harness is task X.0.
- REQ-001: the engine runs without a model, a network or a server. REQ-008: a protocol is fixed before the runs it governs. REQ-016: one solve stays below 50 ms at the 95th percentile on a throttled processor. REQ-017: a model is never the only judge.
- Hypothesis H3 and experiment E4 plan the calibration of the weights from at most 40 pairwise choices per person; E8 plans ablations.
- The state of the art already records that automatic metrics explain about half the variance of first impressions at best, and that people disagree [@reinecke2013predicting; @miniukovich2015computation; @peng2025designpref].

### 2.4 Four places where a principle can land

| Mark | Place | What it means |
| --- | --- | --- |
| S | solver | a hard rule, a goal, or a quantity computed for every candidate |
| C | contract check | a static check when a contract is written; costs nothing at run time |
| P | process budget | a limit on what the engine itself does to the visitor: time and visible jumps |
| E | evaluation rule | a rule for how the project's experiments are read |
| – | nowhere | no variable in this system, or no model worth trusting |

## 3. The twenty at a glance

Evidence classes: **L** a quantitative regularity, replicated; **F** an empirical finding without a formula that transfers to interfaces; **H** a practitioner's rule with indirect evidence; **M** a maxim.

| # | Principle | Evidence | Model that exists | Lands | Recommendation |
| --- | --- | --- | --- | --- | --- |
| 1 | Aesthetic–usability effect | F: an association; its direction is contested | none of its own | E | keep preference and usability evidence apart |
| 2 | Hick's law | L for practised choices; weak for a page read for the first time | `T = a + b·log2 n`; linear scan for novices | S | report counts and positions of targets; no weight yet |
| 3 | Fitts's law | L | `MT = a + b·log2(D/W + 1)` | S | hard rule for target size with the threshold of WCAG; distance as a reported quantity |
| 4 | Jakob's law | H: stated as a claim | none; a proxy needs a corpus of other sites | – | not now |
| 5 | Miller's law | F: a memory span, today put at about four chunks | a capacity, not a function of a layout | – | do not use; "seven items" does not follow |
| 6 | Doherty threshold | H: response-time bands; 400 ms not found at the source | thresholds | P | a budget for the engine's own time and shift |
| 7 | Law of proximity | L on dot patterns, H for interface blocks | exponential decay in relative distance | S, C | measure first; a goal if the measurement shows an effect |
| 8 | Law of similarity | F; adds to proximity in dot patterns | none for interface features | C | one check on variants |
| 9 | Law of common region | F | binary: same region or not | C | a static check of every arrangement |
| 10 | Visual hierarchy | H | proxies from area and position | S | a reported quantity; largely covered already |
| 11 | Progressive disclosure | H | expected cost from 2, 3 and step times | S | derive the cost of reduced forms instead of setting it by hand; reported first |
| 12 | Recognition rather than recall | H | none | C | a rule on variants: the label of an action stays |
| 13 | Von Restorff effect | F: memory for list items | none for interfaces | C | at most one primary emphasis per section |
| 14 | Peak–end rule | F: judgement of episodes; in interaction only partly replicated | mean of peak and end | – | no |
| 15 | Goal-gradient effect | F: reward programmes; progress indicators give mixed results | none that applies | – | no; risk of manipulation |
| 16 | Serial position effect | F: recall; clicks show primacy and recency | none that applies | – | no: the order belongs to the author |
| 17 | Tesler's law | M | none | – | no |
| 18 | Postel's law | M, contested in its own field | none | – | the contract check does the opposite on purpose |
| 19 | Occam's razor | M; proxy: visual complexity | parsimony as regularisation | E | apply it to the model: no term without a shown effect |
| 20 | Feedback principle | H | latency thresholds | P | same budget as 6 |

## 4. One sheet per principle

Each sheet has the same seven entries: evidence; model; variables and thresholds; place in this system; conflicts; learning from data; feasibility, value and effort.

### 1. Aesthetic–usability effect

- **Evidence.** Interfaces judged beautiful are also judged usable before use [@kurosu1995apparent; @tractinsky1997aesthetics, records only; @tractinsky2000beautiful]. The size of that correlation varies strongly between studies, and in the authors' own studies it was "wholly mediated by goodness", the overall evaluation [@hassenzahl2010inference, abstract read on a mirror]. One experiment that varied both found the opposite direction: usability changed the aesthetic rating after use, aesthetics did not change perceived usability [@tuch2012beautiful, third-party summaries only]. Appeal is judged within 50 ms [@lindgaard2006attention].
- **Model.** None of its own. It is a statistical association between two ratings. Computable proxies of appeal exist and explain about half the variance of first impressions at best [@reinecke2013predicting; @miniukovich2015computation]; low visual complexity and high prototypicality go with appeal [@tuch2012role, summary only].
- **Variables, thresholds.** None.
- **In this system.** E. The effect is a bias to control for, not a goal. Pairwise preference (E4) measures appeal. It must not be read as evidence of usability, and a rating of "ease of use" given from a picture is a rating of the picture. The engine's aesthetic terms exist already: `balance`, `fill`, the set of ratios.
- **Conflicts.** With every objective measure: an appealing layout can hide a problem that M1 to M14 show.
- **From data.** E4, as planned.
- **Feasibility, value, effort.** One sentence in the analysis rules of the protocol. High value for the honesty of results, no code.

### 2. Hick's law

- **Evidence.** Choice reaction time grows with the information in the set of alternatives [@hick1952rate; @hyman1953stimulus, records only]. For menus: selection time per screen "was well described by T = k + c log b" [@landauer1985selection]; a model of menu performance uses "Hick-Hyman Law decision time when expert" and "visual search time when novice", the latter linear in the length of the menu [@cockburn2007predictive, text read]. A recent analysis concludes that the law "speaks against, not for, the popular principle that 'less is better'", that the choice-reaction paradigm "is rarely relevant to HCI tasks", and that visual search and decision making are the more fruitful objects [@liu2020relevant, abstract].
- **Model.** Practised choice among `n` equally likely alternatives: `T = a + b·log2 n`. Unpractised reading of a list: `T = a + b·n`. `a` and `b` are fitted per task and population; no values exist for this system.
- **What the law implies, and what it does not.** Split `n` choices into two levels of `n1 · n2 = n`: the practised time is `2a + b·log2 n1 + b·log2 n2 = 2a + b·log2 n`. The logarithmic part is unchanged; each extra level adds a full intercept, a pointing movement and a response of the system. So the law favours breadth, as Landauer and Nachbar report. Under the linear model for novices, two levels of `√n` cost `2a + 2b·√n` against `a + b·n`, which pays for large `n` if the categories are understood. The popular reading "fewer options are always faster" follows from neither. The different claim that many options demotivate has a mean effect "of virtually zero" across 50 experiments [@iyengar2000choice, record only; @scheibehenne2010can, abstract].
- **Variables, thresholds.** `n`, the position of the wanted item, the share of practised visitors. No threshold follows from the law.
- **In this system.** S, as a reported quantity. The engine does not choose how many options a section offers; the author does. It changes `n` only where a variant collapses items. For a visitor who sees the section for the first time, the linear model applies, and the relevant quantity is how many targets are read before the wanted one. With a fixed reading order that number is the same for most candidates.
- **Conflicts.** With 11 (each hidden item costs a step) and with 3 (more items in the same space are smaller).
- **From data.** The probabilities of the alternatives are use frequencies. None are collected.
- **Feasibility, value, effort.** Trivial to compute. Expected value for a section with one to three actions: low. To be measured in stage 0, not assumed.

### 3. Fitts's law

- **Evidence.** The time to hit a target grows with the logarithm of distance over width [@fitts1954information, record only]. The form used in HCI is the Shannon formulation, `MT = a + b·log2(A/W + 1)` [@mackenzie1992fitts, text read]; a review covers 27 years of use [@soukoreff2004towards, record only]. For rectangular targets two alternative definitions of width improve the fit [@mackenzie1992extending, abstract; which one the paper prefers was not checked]. For fingers the law "has been insufficient in modeling small-target acquisition"; a second term for the absolute precision of touch is needed [@bi2013ffitts, text read].
- **Model.** `ID = log2(D/W + 1)` in bits, `MT = a + b·ID`. `a` and `b` depend on device and person. Between two candidates on the same device only the difference of `ID` matters.
- **Variables, thresholds.** `D`: distance between the centres of two targets used one after the other. `W`: here the smaller side of the target, as a simplification. The law gives no minimum size. Minima come from elsewhere: WCAG 2.2 asks for 24 × 24 CSS pixels at level AA, with exceptions, and 44 × 44 at level AAA [@w3c2024wcag22]; a study of one-handed thumb use recommends 9.2 mm for single targets and 9.6 mm for serial ones [@parhi2006target], about 35 CSS pixels at the nominal 96 pixels per inch that real devices only approximate.
- **In this system.** S. (a) A hard rule `target`: every declared target of a mandatory component is at least `s × s` CSS pixels in the candidate's layout, with `s` from the profile and 24 as the default. This is measure M14 turned into a rule. It can bite where a reduced form shrinks controls: the demo's `compact` density lowers the font size of the section. Whether its links stay above the threshold has not been measured. (b) `ID` between consecutive targets of a declared task, reported per candidate. There is no validated model of where a pointer or a thumb rests before the first action, so no term is proposed for the first target.
- **Conflicts.** With `visible` and `fit` (larger targets need room the first viewport may not have); with 2. Because the rule is hard, it can raise the share of sizes without any admissible candidate.
- **From data.** `a` and `b` could be fitted from pointer traces. That needs tracking of movement, which this project does not do and does not need for a ranking.
- **Feasibility, value, effort.** High feasibility. The rule has clear value and a threshold from a standard; no conformity with WCAG is claimed by having it (REQ-013). Effort: medium. The adapter has to measure the rectangles of declared targets at every measured width, and the contract needs a field for them.

### 4. Jakob's law

- **Evidence.** A statement by Jakob Nielsen: "Users spend most of their time on other sites" and therefore prefer a site to work like the ones they know [@nielsen2000end]. The page gives no study. Neighbouring findings: people place common web objects at similar, page-type-specific locations [@roth2010mental]; prototypical pages are judged more appealing [@tuch2012role, summary only].
- **Model.** None in the source. A proxy would be the likelihood of a layout under the distribution of layouts in a reference corpus.
- **Variables, thresholds.** A corpus, which is specific to a kind of site and a year.
- **In this system.** –. The engine chooses among forms the author designed and prefers them through `comfort`. A corpus would be a new dependency with licence and bias questions and would not travel with a contract.
- **Conflicts.** With 13 and with any wish to look distinct.
- **From data.** Only from other sites' data.
- **Feasibility, value, effort.** High effort, unclear value. Not recommended.

### 5. Miller's law

- **Evidence.** A limit on what is held in immediate memory [@miller1956magical, record only]. The current estimate is "about four chunks", and the original seven "was meant more as a rough estimate and a rhetorical device than as a real capacity limit" [@cowan2001magical, abstract].
- **Model.** A capacity of memory. It is not a function of anything on a screen.
- **In this system.** –. Items that stay visible are not held in memory, so a limit of seven, or four, visible items does not follow. The limit matters where a person carries something from one screen to the next, which no layout decision of this engine touches. What helps a reader scan a long list is grouping, which is 7 and 9.
- **Feasibility, value, effort.** A threshold here would be invented. Not used.

### 6. Doherty threshold

- **Evidence.** The source is an IBM report by Doherty and Thadhani [@doherty1982economic]. An accessible scan says that the belief in two seconds as acceptable "is not borne out by the facts: productivity increases in more than direct proportion to a decrease in response time", with examples at 0.3 s against 3 s. The figure of 400 ms that circulates under this name was not found in the text of that scan; its charts were not inspected. Better documented are three bands: about 0.1 s for a response that feels immediate, 1 s for an unbroken train of thought, 10 s for attention [@card1991information, text read; @nielsen1993response; @miller1968response, record only]. Current browser guidance calls an interaction "good" up to 200 ms and a layout-shift score "good" up to 0.1 [@google2026inp; @google2026cls]; the older RAIL model asks to "process user input events within 50 ms" [@google2026rail].
- **Model.** Thresholds. The bands are coarse and old; that faster is better down to about 0.1 s is not in dispute. The browser thresholds are a vendor's guidance, not psychological findings.
- **In this system.** P. This is the one principle under which the engine can make an experience worse by existing. A budget exists for the solve (REQ-016, H6, E7). Not measured yet: the time from a change of size to the painted layout including measurement, and the visible shift when the adapter writes its answer after the first paint.
- **Design consequence.** The budget has to be kept by bounding the work (the limit on candidates), never by a deadline on a clock. A deadline makes the result depend on the speed of the device and ends "same input, same result".
- **Conflicts.** With every term that needs more measurement per candidate.
- **From data.** Laboratory measurement is enough.
- **Feasibility, value, effort.** Two more measures in E7. High value, low effort.

### 7. Law of proximity

- **Evidence.** Wertheimer's principle [@wertheimer1923untersuchungen]. Quantified on dot lattices: the relative strength of grouping in an orientation "approximates a decreasing exponential function of the relative distance" and is robust to scale [@kubovy1998lawfulness, abstract; a reanalysis of @kubovy1995grouping, record only].
- **Model.** Only the ratio of distances matters. A form consistent with the abstract, written here and not taken from the paper: strength ∝ `exp(−α·(d/d_min − 1))`. The constant was fitted for dots seen briefly. It does not transfer to blocks of text and pictures.
- **Variables, thresholds.** For a declared group `G`: `inner(G)`, the widest gap that has to be crossed to connect its members; `outer(G)`, the smallest gap from a member to a component outside; `ρ(G) = outer / inner`. The part that does not depend on the constant is ordinal: `ρ > 1`.
- **In this system.** S and C. Static: a declared group must be a contiguous run of the reading order. The rule `order` then guarantees contiguity on the page, so M6 needs no rule of its own for such groups. Per candidate: `ρ(G)` as a reported quantity and, if stage 0 shows that it differs between candidates, as a goal `grouping`. Not as a hard rule at first: in the demo's arrangement `picture-right`, a picture taller than the text beside it puts more room between `figures` and `support` than between `figures` and its other neighbour, and a hard rule would refuse the arrangement at those sizes.
- **An illustration, not a measurement.** The solver was run on the demo contract with made-up content heights (claim 160, action 48, figures 90, support 110, details 110, picture 460 pixels; box 1200 × 900) and the two groups of the first comparison's contract. Best candidate per arrangement:

  | Arrangement | `ρ(lead)` | `ρ(evidence)` |
  | --- | --- | --- |
  | `column` | 1.00 | 1.00 |
  | `picture-right` | 1.00 | 0.17 |
  | `picture-right-tall` | 1.00 | 1.00 |
  | `three` | 1.33 | 1.00 |

  Two things show. With one row gap for everything, `ρ = 1` inside a stack: proximity then says nothing, and the term can only speak where a contract declares different gaps (`gapBefore`) or where arrangements differ in which parts share a column. And where it speaks, it separates arrangements clearly. How often that happens with real content is what stage 0 measures.
- **Conflicts.** With `fill` and `balance`, which reward evenness.
- **From data.** The steepness of a goal could be one calibrated parameter in E4.
- **Feasibility, value, effort.** Pure geometry over at most 32 boxes. Low effort. Value unknown until measured.

### 8. Law of similarity

- **Evidence.** A classical grouping principle [@wertheimer1923untersuchungen; @wagemans2012century]. In dot lattices the joint effect of proximity and similarity "is equal to the sum of their separate effects" [@kubovy2008whole, abstract].
- **Model.** Additive with proximity, for dots. For interface parts there is no agreed feature space in which similarity could be measured.
- **In this system.** C. Appearance is the author's CSS. The engine changes it only by switching a variant. One check follows: components the contract declares to be of one kind must change form together.
- **Conflicts.** With 13: one part stands out only if the others look alike.
- **Feasibility, value, effort.** One static check. Low effort, modest value.

### 9. Law of common region

- **Evidence.** Elements inside one bounded region are seen as a group [@palmer1992common, record only]; listed among the newer grouping principles in a review [@wagemans2012century, abstract].
- **Model.** Binary. No function of strength is used here.
- **In this system.** C. The engine draws no borders or backgrounds, but the cells of a slicing tree are the regions an author can style. Static check: in every arrangement, a declared group is a contiguous run of one stack or a whole subtree. Applied by hand to the demo: the first comparison's contract declares the group `evidence = [figures, support]`, and the engine's arrangement `picture-right` puts `figures` into the upper block and `support` into the lower row. The check would flag that arrangement. The engine's own contract does not carry the groups at all (section 8).
- **Feasibility, value, effort.** A tree walk when a contract is checked. Low effort; it catches a class of mistake before anything runs.

### 10. Visual hierarchy

- **Evidence.** A design principle, not a law. The classic model of saliency-based attention was built for the analysis of scenes [@itti1998model, record only]. On mobile interfaces, expectations guide the eye: a "strong bias toward the top-left corner of the display, text, and images", while colour and size "affected saliency less" [@leiva2020understanding, abstract and summaries]. Multimodal models as judges correlate near zero with people on hierarchy [@luera2025mllm].
- **Model.** Proxies only. With what the engine sees: prominence from area and position, compared with the author's priority by the share of concordant pairs.
- **In this system.** S, as a reported quantity. The position part is settled by the hard rule `order`; the priority already weights the goal `visible`. What is left is area, and for a protected picture the protocol has M11.
- **Feasibility, value, effort.** Cheap, and probably redundant. Stage 0 can show whether it ever differs between candidates.

### 11. Progressive disclosure

- **Evidence.** A design pattern: defer "advanced or rarely used features to a secondary screen" [@nielsen2006progressive]. The "training wheels" interface of Carroll and Carrithers is usually named as its ancestor [@carroll1984training, record only; the page above links to a note on it].
- **Model.** A trade that the models of 2 and 3 can price. Showing fewer items shortens the scan; every hidden item costs a step. In the keystroke-level model one extra step is a mental preparation, a pointing and a press: `M + P + K = 1.35 + 1.10 + 0.20 = 2.65 s` with the operator times of the original paper, which hold for an expert on a desktop in an error-free routine task and predicted single tasks with an error of 21 percent [@card1980keystroke, text read].
- **In this system.** S. This is what the engine's variants and relaxations already do: a reduced form or a released component trades immediate visibility for a step. The price is set by hand today (`cost: 0.25`, `cost: 0.5`, the order of the relaxations). Proposal: let a contract declare the steps a reduced form adds for a task, report the resulting step count per candidate, and compare it with the hand-set costs before replacing anything. REQ-015 remains the hard side: mandatory content stays reachable.
- **Conflicts.** With 2, 3 and 12.
- **From data.** How often each item is wanted. Without such data, the author's priority is the only stand-in.
- **Feasibility, value, effort.** Medium effort. It would give the least founded numbers in the engine a unit. The risk is false precision: seconds for experts in 1980 are not seconds for a first visit on a phone.

### 12. Recognition rather than recall

- **Evidence.** Heuristic 6 of Nielsen's ten [@nielsen1994ten; @nielsen1994enhancing, record only]. The memory finding behind it is textbook knowledge; no primary source for it was confirmed for this document, so none is cited.
- **Model.** None.
- **In this system.** C. A rule on variants: a reduced form of a mandatory action keeps its visible label. The contract can declare it; the adapter can check it through the component's `mustShow`.
- **Feasibility, value, effort.** Low effort. It guards the compact forms against the cheapest way of saving space.

### 13. Von Restorff effect

- **Evidence.** An item that differs from the rest of a list is remembered better [@vonrestorff1933wirkung, record only]. Perceptual salience is not necessary for it [@hunt1995subtlety, abstract]. It is a finding about memory for lists.
- **Model.** Distinctiveness against a context. No agreed measure for interfaces.
- **In this system.** C. The effect exists only for the one item that differs. Check: at most one component of a section carries the primary emphasis.
- **Conflicts.** With 8 and 4.
- **Feasibility, value, effort.** One line in the check. Modest value.

### 14. Peak–end rule

- **Evidence.** Named after studies of how painful episodes are judged afterwards [@kahneman1993when; @redelmeier1996patients, records only]. In an interactive task, "manipulating only the peak or the end of the series did not significantly change preference"; only both together did [@cockburn2015examining, abstract].
- **Model.** The retrospective judgement approximates the mean of the most intense and the last moment.
- **In this system.** –. It needs an episode in time with a changing feeling. A layout decision for one section has neither. The one lesson for evaluation, random order of trials, is already in the protocol.

### 15. Goal-gradient effect

- **Evidence.** Effort rises as a goal comes near: in maze learning [@hull1932goal], in reward programmes including "illusionary goal progress" [@kivetz2006goal], and with an artificial head start [@nunes2006endowed] (all three records only, described by their titles). Where interfaces were tested, the picture is mixed: across 32 experiments a constant progress indicator "does not significantly help reduce drop-offs" [@villar2013where]; feedback that shows slow early progress raises abandonment [@conrad2010impact].
- **In this system.** –. There are no multi-step flows. And the variants with an effect in these sources show more progress than there is: an indicator that runs fast first and slow later reduced drop-offs in the meta-analysis, and two of the titles name "illusionary" progress and "artificial advancement". A display that misleads about the effort still ahead has to stay outside what an optimiser may choose; deceptive patterns in shops are documented at scale [@mathur2019dark].

### 16. Serial position effect

- **Evidence.** The first and last items of a list are recalled best [@murdock1962serial; @glanzer1966two, records only]. On web pages the first link is clicked most, and links at the end of a list are clicked more often again [@murphy2006primacy].
- **In this system.** –. The order of the parts is the author's and a hard rule; the engine has nothing to decide. What position does to a first-time reader is the linear scan of 2.

### 17. Tesler's law

- **Evidence.** A maxim. Tesler's own page gives the "original formulation (ca. 1984)": "Every application has an inherent amount of irreducible complexity. The only question is: Who will have to deal with it" [@teslercomplexity]. His argument in an interview is economic and rests on no study [@saffer2006tesler].
- **In this system.** –. It describes a stance the engine shares: effort moves from the visitor and the author's breakpoints into contract and solver. It defines no quantity. How much an author has to write for a contract compared with the CSS it replaces would be a research measure of its own.

### 18. Postel's law

- **Evidence.** A principle of protocol design: "be conservative in what you do, be liberal in what you accept from others" [@postel1980rfc761; @braden1989rfc1122]. The Internet Architecture Board has since published that some readings of it "can negatively affect interoperability over time" and that "ignoring faulty or ambiguous input is almost always the incorrect solution" [@thomson2023rfc9413].
- **In this system.** –, and on purpose the opposite. Contracts and profiles are checked strictly and nothing is repaired (decision D-020). The second check of the solver showed the price of tolerance: a width given as text passed and switched a rule off. Section 8 reports that the same class of defect is still open for misspelt field names. How forgiving a form should be with a visitor's input is a matter of the page, not of the engine.

### 19. Occam's razor

- **Evidence.** A principle of method. Its usual translation into design, visual simplicity, has support: lower visual complexity goes with better first impressions [@reinecke2013predicting; @tuch2012role], measures of clutter exist [@rosenholtz2007measuring], and a fluency account offers a reason [@reber2004processing].
- **In this system.** E. For layouts, `comfort` and the tie-break already prefer the designed form. The stronger use is on the model itself. Every goal adds a weight that has to be learned from at most 40 choices per person. A term is added only when an ablation shows that it changes choices and a calibration shows that its weight can be recovered.

### 20. Feedback principle

- **Evidence.** Heuristic 1, "Visibility of System Status" [@nielsen1994ten]. A rule. Its measurable core is the response time of 6.
- **In this system.** P. The engine reports its own status to developers (a status attribute, a result object). For a visitor the only feedback the engine produces is the change of layout itself, which should be fast and should not jump. That is the budget of 6, plus what is known about adaptive interfaces: predictability and accuracy both raise satisfaction [@gajos2008predictability], and adaptive menus reduce awareness of what else is there [@findlater2008impact]. The bonus for staying and the planned work on resize paths (P3.1) serve this.

## 5. Overlaps, dependencies, conflicts

### 5.1 Seven families and two outsiders

| Family | Principles | One model for the family |
| --- | --- | --- |
| Pointing | 3 | Fitts; the size threshold comes from a standard |
| Finding and choosing | 2, 11, 12, 16; 5 by misreading | scan and decision time plus step costs |
| Grouping | 7, 8, 9 | gaps and regions of declared groups |
| Emphasis | 10, 13 | priority against prominence |
| Time and status | 6, 20 | latency and shift of the engine itself |
| Appeal and familiarity | 1, 4, 19 | computed aesthetics and prototypicality, both partial |
| Experience over time | 14, 15 | none in this system |

Tesler and Postel belong to engineering, not to perception or behaviour. Twenty names are therefore at most five things to compute.

### 5.2 Redundancy with what exists

- Group contiguity (M6) follows from the hard rule `order` for every group that is a contiguous run of the reading order. A separate rule would check the same thing twice.
- Visual hierarchy is mostly `order` plus the priority weighting inside `visible`.
- Simplicity and familiarity are what `comfort` expresses with hand-set costs.
- Appeal is `balance`, `fill` and the ratio set.
- Small targets are M14, defined and not yet implemented.
- For a mandatory part that has to be shown whole, the goal `visible` is already 1 in every feasible candidate without relaxation, because the rule of the same name guarantees it. There the goal separates candidates only by their optional parts, and its weight of 4 in 14 is less dominant than it looks.

### 5.3 Conflicts

| Between | The conflict | How the system would settle it |
| --- | --- | --- |
| target size (3) and `visible`, `fit` | larger controls need room | rule before goal: the candidate is excluded; the share of sizes without a candidate may rise and has to be reported |
| scan length (2) and disclosure (11) | fewer visible items, more steps | expected steps over declared tasks; needs frequencies of use that nobody has |
| grouping (7) and `fill`, `balance` | unequal gaps against evenness | a weight, to be learned |
| isolation (13) and similarity (8) | standing out needs sameness around it | author's side; two static checks |
| familiarity (4) and distinctness (13) | expected against memorable | not decided by an engine |
| appeal (1) and measured usability | appeal can mask a problem | separate reporting |
| time budget (6) and more terms | every measured target costs a read | bound by counts, measured in E7 |
| tolerance (18) and strict contracts | forgiving against exact | strict, decided in D-020 |
| self-adaptation and predictability (20) | a layout that changes with the data changes under the visitor | changes only between versions of a profile |
| goal gradient (15) and honesty | the effective variants overstate progress | outside the action space |

## 6. One framework?

### 6.1 What the question asks for already exists in outline

A function of several dimensions, constraints, weights and a choice: that is section 2.1. Model-based optimisation of interfaces has precedents with the same shape, a cost function over a finite or combinatorial space [@gajos2004supple; @gajos2010supple; @oulasvirta2020combinatorial], and a service that pools 17 computed metrics [@oulasvirta2018aalto, abstract]. Those were confirmed as records or abstracts; reading them in full is task R.9.

### 6.2 Why not one number

- **The construct does not hold together.** Across 73 studies the pairwise correlations between effectiveness, efficiency and satisfaction are .25, .20 and .16, and what users report was generally not correlated with objective measures [@hornbaek2007meta, abstract]. A single-score method exists and reports correlated aspects in its own four data sets [@sauro2005method, abstract]; it standardises measurements taken from people using a system, 1,860 task observations in that paper, and not properties of a layout.
- **The units do not match.** Seconds, bits, pixels, shares and ratings have no common unit. The exchange rate between a second of expected effort and a tenth more of a part in view is a preference. Preferences are measured, per panel.
- **Half the variance is missing** even for first impressions, the best case for computed metrics.
- **A score that is optimised stops measuring.** Once layouts are chosen to raise a proxy, the proxy no longer reports what it stood for.
- **The protocol excludes it**, and changing that would need a new protocol version with a reason.

What can be made commensurable is effort for a declared task, counted in items read, bits of pointing and extra steps. Even that should be reported in its parts.

### 6.3 A model in three layers

| Layer | Content | Standing | Enters the choice as |
| --- | --- | --- | --- |
| 1 Rules | existing four; new: `target` | thresholds from the contract and from a standard | hard: excludes candidates |
| 2 Effort | per declared task: items scanned before each target, `ID` between consecutive targets, extra steps, targets outside the visible box | built from validated models, with constants not fitted here | reported; a goal `effort` only after stage 0 and an ablation |
| 3 Goals | existing seven; new candidate: `grouping` | heuristics with learned weights | soft: the weighted sum |

The order of the layers is the order of trust, and the solver already works in that order.

### 6.4 Definitions

Additions to the inputs:

```
G        declared groups: sets of component ids
Z        declared targets: (id, component, selector), measured as rectangles inside the component
T        declared tasks: (id, share p_t with Σ p_t = 1, sequence of targets z_1 … z_m)
steps    per variant option and per relaxation: extra steps it puts before a target
k = κ(e) the context of an environment: one of a finite list declared in the profile
         (for example: coarse or fine pointer, by width class); a function of e only
```

Rule `target`, for every target `z` of a mandatory component, with tolerance as for the other rules:

```
min(width(z), height(z)) ≥ s(k)          default s = 24 CSS px
```

Grouping, for the component boxes `B` of a layout and a group `G` with at least two members:

```
d(i, j)   = √(dx² + dy²),  dx, dy the gaps between B_i and B_j on each axis (0 where they overlap)
inner(G)  = the longest edge of the minimum spanning tree of G under d
outer(G)  = min of d(a, b) over a in G, b not in G
ρ(G)      = outer(G) / inner(G)           ρ = 1 when both are 0; ∞ when only inner is 0
grouping  = mean over G of min(1, max(0, (ρ(G) − 1) / (ρ0 − 1)))      ρ0 > 1 from the profile
```

`ρ0` is a design parameter (how much more room around a group than inside it counts as full marks). It is not a measured constant.

Effort of a task `t` in candidate `x`, kept as a vector:

```
scan_j(x)   = number of declared targets shown before z_j in the reading order read from the layout
reach_j(x)  = log2(D_j / W_j + 1) for j ≥ 2, D_j between the centres of z_(j−1) and z_j, W_j the smaller side of z_j
steps_j(x)  = extra steps the state of x puts before z_j
below_j(x)  = 1 if z_j lies outside the visible box, else 0
effort_t(x) = (Σ_j scan_j, Σ_j reach_j, Σ_j steps_j, Σ_j below_j)
effort(x)   = Σ_t p_t · effort_t(x)
```

A scalar in seconds, `b_s·scan + b_F·reach + (M + P + K)·steps`, can be printed next to it with the published operator times as the only anchors. It is a model value for an expert at a desktop and is labelled as such.

### 6.5 The weight matrix

```
W ∈ ℝ^(K × m), W ≥ 0      one row per context, one column per goal
S_k(x) = Σ_i W[k, i] · f_i(x) / Σ_i W[k, i]
```

This is feasible and cheap: a table lookup by `κ(e)`. It keeps determinism, because the context is a function of the environment and never of a person. Two conditions decide whether it is worth having.

- **Data.** `K · m` weights instead of `m`. With 4 contexts and 8 goals that is 32 parameters, to be learned from at most 40 choices per person. Pooling a panel and shrinking the rows towards a common row is the standard answer: `log W[k, i] = log w_i + δ[k, i]` with a penalty `λ · Σ δ²`, `λ` chosen on held-out choices. If the best `λ` is large, the matrix collapses to one row, and that is a result.
- **Boundaries.** At a context boundary the weights jump and the layout may switch. That is acceptable because the environment changed, and it has to be covered by the tests of resize paths.

"Dynamic" should mean: dependent on the declared context, and different between versions of a profile. It should not mean: changing while someone uses the page.

### 6.6 The feedback loop

**The loop that is feasible** runs at development time.

```
comparisons (a, b, context, choice)        E4: simulated chooser first, then people
        ↓ fit
utility  u_k = scale · W[k, ·]             P(a chosen over b) = σ(u_k · (f(a) − f(b)))
        ↓ test on held-out comparisons
candidate profile, with the digest of its data and the protocol it was fitted under
        ↓ gate: hard-rule suite passes · better than the current profile on the holdout · a person approves
new profile version, shipped as a static file
```

The model is the logistic form of paired comparison [@bradley1952rank; @thurstone1927law], with the goals as covariates; calibrating the named weights of an optimiser from judgements has a direct precedent [@gajos2005preference]. Hard rules cannot be broken by any weights, by construction and by H5.

**The loop that is not feasible here** changes layouts from live behaviour. Four reasons, in order of weight.

1. *No path and no data.* REQ-001 forbids a network path in the engine, and the project collects no behavioural data. A site that uses the engine would have to collect it. In Germany, storing or reading information on a visitor's device needs consent unless it is "unbedingt erforderlich" for a service the user explicitly asked for [@bund2021tdddg]; whether a given measurement falls under that is a legal question this document does not answer.
2. *Sample size.* For two groups, 80 percent power and a two-sided 5 percent test, each group needs about `2·(1.96 + 0.84)²·p(1−p)/δ² ≈ 16·p(1−p)/δ²` visitors (the rule of thumb is Lehr's [@lehr1992sixteen]). The base rates below are illustrations, not data.

   | Base rate of the outcome | Relative change to detect | Visitors per group |
   | --- | --- | --- |
   | 3 % | 20 % | about 12,900 |
   | 3 % | 10 % | about 51,700 |
   | 10 % | 20 % | about 3,600 |
   | 10 % | 10 % | about 14,400 |
   | 3 % | 1 % | about 5.2 million |

   At a large search engine, changes that succeed "improve key metrics by 0.1% to 1.0%", and most ideas fail [@kohavi2014seven, text read]. A choice between two arrangements of one section is a small change.
3. *Confounding.* The engine's choice is a function of the window size. Comparing outcomes between layouts compares devices and situations. Only a random assignment of profile versions to visits would separate the two, and that is an experiment with a protocol, not a self-adjusting loop.
4. *The cost of adapting.* Changes under the visitor reduce predictability and awareness (section 4, sheet 20). Adaptation by reinforcement learning has been shown for menus; it plans with predictive models of the user and was evaluated empirically and in simulation [@todi2021adapting, abstract]. Menus of an application that one person uses again and again are a different situation from a page most visitors see once.

If a site with enough traffic and a lawful basis ever wants field data, the engine does not have to change: an experiment assigns one of two profile versions per visit, outside the engine, and the result is one more input to the offline gate.

### 6.7 Pseudocode

The solver, with what is new marked:

```
evaluate(candidate, ctx):
  layout     = lay(candidate)                                   # unchanged
  violations = rules(layout)                                    # inline, visible, order, unmeasured
             + targetRule(layout.targets, ctx.profile.targetSize[ctx.context])     # new
  if violations are not allowed at this relaxation step: return infeasible(violations)
  goals      = { g.id: g.fn(layout, ctx) for g in REGISTRY if g.id in ctx.profile.goals }   # registry: new
  weights    = ctx.profile.weights[ctx.context] ?? ctx.profile.weights.default               # new
  score      = Σ weights[g] · goals[g] / Σ weights[g]
  report     = { groups: ratios(layout, ctx.contract.groups),                                 # new, no effect
                 effort: effort(layout, ctx.contract.tasks, candidate.state),
                 targets: smallestSides(layout.targets) }
  return { layout, violations, goals, score, report }
```

The check of a contract, at writing time:

```
lint(contract):
  for G in groups:
    if G is not a contiguous run of readingOrder:            error   # then `order` guarantees contiguity
    for A in arrangements:
      if G is neither a run of one stack nor a whole subtree of A.tree:   warn(common region, G, A)
  for kind in kinds: if a variant changes some components of the kind and not others:   warn(similarity)
  if more than one component is marked as primary emphasis:  warn(isolation)
  for option in variants: if option hides the label of a mandatory action:              error(recognition)
  for any field name the schema does not know:               error   # section 8, finding 1
```

Calibration and promotion, development time only:

```
calibrate(pairs, goalIds, contexts, λ):
  minimise  −Σ [ y·log σ(z) + (1 − y)·log(1 − σ(z)) ] + λ·Σ δ²,   z = u[context] · (f(a) − f(b)),  u ≥ 0
  with a fixed start, a fixed iteration limit and no randomness
  return profile { goals: goalIds, contexts, weights: rows of u normalised to sum 1,
                   provenance: { protocol, digest of pairs, n, λ, held-out accuracy } }

promote(candidate, current, holdout):
  require  every hard-rule test passes with candidate
  require  accuracy(candidate, holdout) > accuracy(current, holdout) at the level the protocol fixed
  require  a decision by a person, recorded in the decision log
```

### 6.8 Interfaces

Contract, a new schema version (the present check would ignore every one of these fields):

```json
{
  "schema": "cw/contract@2",
  "groups": {"lead": ["claim", "action"]},
  "kinds": {"teaser": ["support", "details"]},
  "targets": [{"id": "primary", "component": "action", "selector": "a"}],
  "tasks": [{"id": "act", "share": 1, "path": ["primary"]}],
  "components": [{"id": "action", "priority": 1, "mandatory": true, "emphasis": "primary"}],
  "variants": [{"id": "density", "target": "section", "attribute": "data-cw-density",
                "options": [{"id": "compact", "cost": 0.5, "scale": 0.7, "steps": {}, "keepsLabels": true}]}]
}
```

Environment: `pointer: "coarse" | "fine"` from the browser's media feature, and nothing about the person.

Needs: per component and measured width, `targets: [{id, x, y, w, h}]`, next to the existing `must`.

Profile, a new schema version:

```json
{
  "schema": "cw/profile@2",
  "goals": ["visible", "fit", "measure", "wrap", "balance", "fill", "comfort", "grouping"],
  "contexts": [{"id": "touch", "when": {"pointer": "coarse"}}],
  "weights": {"default": {"visible": 4, "fit": 2}, "touch": {}},
  "targetSize": {"default": 24, "touch": 24},
  "grouping": {"full": 2},
  "provenance": {"method": "hand-set"}
}
```

Result: `context`, and `report` with `groups`, `effort` and `targets` for the chosen candidate; with a development option, the goal vectors of all feasible candidates, which calibration and stage 0 both need and the present result does not return (it keeps the best five).

Modules: `src/core/goals.js` (the registry: id, version, pure function), `src/core/grouping.js`, `src/core/effort.js`, `src/core/lint.js`; `tools/calibrate.mjs`, never shipped with the engine.

### 6.9 Integration in stages

Each stage has a gate. The numbers in the gates are proposals; they have to be fixed in a protocol version before the run they govern (REQ-008).

| Stage | What is built | What it changes | Gate to the next stage |
| --- | --- | --- | --- |
| 0 Measure | `groups`, `targets`, `tasks` in the contract; target rectangles in the adapter; `report` in the result; M6 and M14 as shared functions | nothing in the choice | in the sweep of E1, per quantity: its range across feasible candidates, its rank correlation with each existing goal, the share of sizes at which it would change the choice. A quantity that is constant across candidates at nine sizes in ten, or correlates above 0.9 with an existing goal, is dropped |
| 1 Rules and checks | rule `target`; `lint`; unknown fields rejected | excludes candidates | E6 passes with the new rule; the share of sizes without a candidate is reported before and after |
| 2 Ablation | goal registry; `grouping` and, if it survived, `effort` as goals | the choice, in the laboratory | E8 shows an effect of each goal; in the simulation of E4, weights are recovered from 40 choices no worse with the longer goal list than with seven |
| 3 People | E4 with the extended list; `cw/profile@2` with fitted weights | the shipped profile | H3's threshold |
| 4 Contexts | rows of the weight matrix | the choice per context | a held-out gain over one row |
| 5 Field | an experiment on a consuming site, outside the engine | nothing in the engine | the owner's decision, a lawful basis, enough visitors |

Stages 0 and 1 are engineering with known outcomes. Everything from stage 2 on is research with open outcomes.

## 7. Risks

1. **False precision.** Constants from dot patterns, from mice in 1980 and from typists do not belong to this system. Quantities are reported in their own units, and nothing is called seconds without the label "model".
2. **More rules, fewer solutions.** Every hard rule enlarges the set of sizes with no admissible candidate. The target rule is the first that depends on the author's styling of controls.
3. **Weights that cannot be told apart.** Goals that move together (`visible` and `fit`; `grouping` and `fill`) cannot be separated by a few dozen choices. The simulation in stage 2 is the test.
4. **A profile describes its panel.** Designers agree weakly among themselves [@peng2025designpref]. A calibrated profile is not "good UX"; it is what those people chose.
5. **Proxy drift.** Whatever is optimised should be checked against something that is not: preference against objective measures, and both against a person looking at the result.
6. **Manipulation.** Urgency, overstated progress and similar effects work, which is the reason to keep them out. The engine's action space is a structural safeguard: it can only choose among forms the author declared.
7. **Privacy.** Any learning from behaviour starts a data collection that does not exist today.
8. **Performance.** Measuring targets adds reads per candidate; a longer goal list adds little. Both belong into E7.
9. **Accessibility claims.** A rule with the number 24 in it is not conformity with a success criterion that has five exceptions and concerns every target of a page.
10. **Scope.** H1 to H6 are open. A second research programme about behaviour would compete with the first for the same scarce resource: people who take part.

## 8. What this analysis found in the present architecture

1. **Unknown fields pass the contract check.** Tried on 7 Dec 2026 with `validateContract`: a component with `minInlin: 300` instead of `minInline`, `gapbefore`, a row with `split` instead of `splits`, a top-level `relaxation` or `fallBack`, an arrangement with `costs` instead of `cost` are all accepted, and the rule or cost they were meant to set is silently absent. A profile with `switchpenalty` next to the valid field is accepted as well. This is the class of defect S7 of the second check, one level up: there a wrong type switched a rule off, here a wrong name does. Rejecting names the schema does not know closes it; fields that are documentation (`note`, `page`, `status`) would be listed.
2. **Two contracts of the same section have drifted apart.** `demo/data/contract.json` declares `groups`; `demo/data/engine-contract.json` does not, and the engine would ignore them anyway. The engine's `picture-right` separates a declared group. `role` is declared for every component and read by nothing.
3. **A profile cannot take a new goal.** `validateProfile` demands exactly the seven goals and rejects any other name, and the solver divides by the sum of all weights. Adding a goal invalidates every stored profile and changes every score. A profile has to name the goal list its weights refer to, under a new schema version.
4. **The goals are written inline in the solver.** The ablations of E8 need to switch a goal off without editing `solve.js`. A registry of pure functions with ids and versions serves E8, calibration and any new term.
5. **The result drops what calibration needs.** Only the best five candidates and their goal vectors are returned.
6. **M6 and M14 are defined and not implemented.** If they are written once in the core and used by the rule, the report and the harness alike, the measure and the rule cannot disagree. The second check found exactly such a disagreement between solver and adapter (finding A5).
7. **The costs of reduced forms are the least founded numbers.** `0.25`, `0.5` and the scale `0.7` are hand-set and have no unit. Sheet 11 proposes one.
8. **The time budget covers the solve only.** Time to the painted layout and the shift caused by the adapter's write are not measured.

Findings 1 and 2 are defects independent of anything else in this document.

## 9. For the owner to decide

1. Is the system meant here the engine and its cockpit? If a different one was meant, which?
2. Should stages 0 and 1 become work packages? They need no people and no data, and finding 1 of section 8 should be repaired in any case.
3. Should behaviour of real visitors ever be used? This document advises against it for now. It would be a decision about a site, about consent and about a study, and not about the engine.
4. Is a second line of hypotheses wanted (for example: "a layout chosen with the effort term lets people complete a task faster"), with the participants it needs, or does H1 to H6 keep priority?

## Sources and assistance

- Verification record with the reading level of every source, the corrections made and what could not be checked: [sources/2026-12-07-ux-principles-sources.md](sources/2026-12-07-ux-principles-sources.md).
- This analysis was written by an AI assistant (Claude Code, model Claude Fable 5.2) at the owner's request. The sources were checked by two sub-agents of the same tool. No person has reviewed the text. The entries are in `data/contributions.json`.
- The count of candidates in section 2.1, the illustration in sheet 7 and the trial in section 8 were made with the engine's own functions on the files of the repository; the inputs are stated where they are used. The reading of the demo's arrangements in sheet 9 was done by hand from `demo/data/engine-contract.json`.
