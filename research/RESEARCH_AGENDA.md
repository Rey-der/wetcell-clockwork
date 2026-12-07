# Research agenda

Working title of the initiative: Kepler's Clockwork. Field: computational aesthetics, human–AI interaction, mathematical optimisation. Motto: from human aesthetic intent to deterministic mathematical systems.

## Question

Can multimodal foundation models discover, formulate and calibrate mathematical design systems that generalise human aesthetic preferences beyond their original visual references, without requiring continuous AI inference?

## Why this is a question and not a product claim

A model that looks at a layout and adjusts it on every change is easy to imagine and costly to run, and its behaviour cannot be inspected. The alternative studied here uses the model once, at development time, to propose an explicit system: parameters with ranges, rules, objectives. People correct it. The system then runs alone, deterministically. Whether that transfer keeps what made the model's judgement useful is an empirical matter. It may fail at extraction (the model cannot read parameters from pictures), at generalisation (the system only fits its references), at calibration (people's choices are too inconsistent or too many are needed), or it may turn out that plain CSS already does as well. Each of these is a result.

## Test bed

Adaptive web layout: one section with six components, laid out for any window width and height. It has what the question needs: a visual judgement, hard requirements that must not be traded away (content, order, accessibility), a continuous input space (window geometry) with unseen regions, and a cheap, exact way to measure outcomes in a real browser.

## Parts of the work

| Part | Content | Where |
| --- | --- | --- |
| A | visual extraction of parameters from references | experiment E2, `docs/PROFILE_FROM_MOODBOARD.md` |
| B | the parameter space and which parameters matter independently | profile schema, experiment E9 |
| C | reference states and interpolation, kept apart from structure switches and animation | interpolation module, experiments E3 and E8 |
| D | semantic and geometric constraints with explicit satisfiability | contracts, rules, experiment E6 |
| E | adaptive information architecture: compact and collapsible variants chosen by geometry and priority | variant ladder, experiment E1 |
| F | deterministic runtime | engine, experiments E5 and E7 |
| G | human preference calibration, simple methods first | comparison view, experiment E4 |

## What counts as evidence

Measured outcomes in a real browser at geometries and content fixed before the run; holdout cases kept apart from calibration cases; choices made by people in randomised, blinded comparisons. A model's opinion about results produced by a model is at most a pre-sorting aid.

Kept apart in every document: established methods, recent research by others, our combination of existing methods, contributions that may be new, and hypotheses that are unproven. No novelty is claimed without the comparison in [NOVELTY_ANALYSIS.md](NOVELTY_ANALYSIS.md).

## Long-term direction (a direction, not a result)

AI-assisted discovery of deterministic computational systems: using foundation models to find, improve and validate explicit algorithms, in place of calling a model for every instance of a recurring task. This project is one small case of it. Nothing here shows that the approach works in general.

Possible transfer, all speculative until tried: type scale and spacing systems, chart and dashboard layout, print and slide layout, floor-plan style space division, parameterised colour systems. A transfer needs the same three things the test bed has: an explicit parameter space, constraints that can be checked, and outcomes that can be measured.

The first prototype is not generalised in advance for these.

## Documents

- [HYPOTHESES.md](HYPOTHESES.md): the six hypotheses and how each can fail.
- [EXPERIMENTAL_PROTOCOL.md](EXPERIMENTAL_PROTOCOL.md): experiments, variables, splits, metrics.
- [EXPERIMENT_LOG.md](EXPERIMENT_LOG.md): every run with code state, parameters, model versions, data.
- [RESULTS.md](RESULTS.md), [NEGATIVE_RESULTS.md](NEGATIVE_RESULTS.md), [LIMITATIONS.md](LIMITATIONS.md).
- [STATE_OF_THE_ART.md](STATE_OF_THE_ART.md), [BIBLIOGRAPHY.bib](BIBLIOGRAPHY.bib), [NOVELTY_ANALYSIS.md](NOVELTY_ANALYSIS.md).
- [MATHEMATICAL_FOUNDATIONS.md](MATHEMATICAL_FOUNDATIONS.md), [REPRODUCIBILITY.md](REPRODUCIBILITY.md).
- [UX_PRINCIPLES_FEASIBILITY.md](UX_PRINCIPLES_FEASIBILITY.md): an analysis of whether twenty named UX principles can enter the engine as mathematics. A proposal, outside H1 to H6.
- [PAPER_DRAFT.md](PAPER_DRAFT.md), [FUNDING_APPLICATION.md](FUNDING_APPLICATION.md).

A file in this list that does not exist yet has no content yet; see [../TASKS.md](../TASKS.md).
