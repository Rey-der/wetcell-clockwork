# Hypotheses

All six are open. Each has an operational form, a measurable prediction and a result that refutes it. Thresholds below were fixed on 6 Dec 2026, before any experiment ran; changing one later requires an entry in the decision log that says why, and the old threshold stays visible in the results.

Status values: `open` (no data), `supported`, `partly supported` (state which part), `refuted`, `not testable yet` (state what is missing).

Experiments E1–E9 are defined in [EXPERIMENTAL_PROTOCOL.md](EXPERIMENTAL_PROTOCOL.md). Results go to [RESULTS.md](RESULTS.md).

## H1: Aesthetic knowledge extraction

Claim. From visual references, a multimodal model can derive explicit design parameters, geometric relations and objective weights.

Operational form (E2). Reference boards are rendered from known parameter vectors of the profile space. A model sees only the pictures and the definition of the parameters, and returns an estimate and an uncertainty for each.

Prediction. Per parameter, across boards: the rank correlation between estimate and truth is positive with a 95 % bootstrap interval that excludes zero, and the mean absolute error is below that of the two no-information baselines (always the middle of the range; the estimates randomly reassigned to other boards).

Refuted for a parameter if either condition fails. The expected outcome is a list of parameters that can and cannot be recovered; a mixed list is a result, not a failure of the experiment.

Also reported: whether stated uncertainty tracks actual error; agreement between different models.

Limit of this test. The boards come from the system's own parameterisation. Success shows that this parameterisation is readable from pictures. It does not show that a model can read an arbitrary human moodboard; that needs references made by people and can only be judged through preference (H3).

Status: open.

## H2: Geometric generalisation

Claim. Regularities derived at some window geometries carry over to unseen geometries, aspect ratios and content.

Operational form (E1, E3). The set of geometries is split before any tuning into development (reference states and tuning) and holdout (never inspected while tuning). The holdout contains a subset outside the range of the development set, reported separately as extrapolation.

Prediction. On the holdout, the engine (A3, and A4 once it exists) meets all hard rules in a share of states that is at most 5 percentage points below its share on the development set, its median attainment of the soft goals drops by at most 0.1 (scale 0..1), and on the objective measures of the protocol it is not worse than the native CSS baseline A2 in any measure and better in at least one.

Refuted if any of the three fails. Preference on the holdout is the stronger test and stays open until people have compared.

Status: open.

## H3: Preference calibration

Claim. A limited number of targeted comparisons captures a person's aesthetic preference well enough to predict further choices.

Operational form (E4).
- Simulation: a chooser with a hidden weight vector and a stated noise level picks between pairs of candidate layouts. The method estimates the weights from N choices.
- People: a person makes at most 40 choices in the comparison view, pairs in random order, sources hidden. Some pairs repeat, which measures the person's own consistency.

Prediction. After at most 40 choices, the calibrated profile predicts held-out choices more accurately than the uncalibrated profile and above chance (binomial test, 5 % level). In simulation, the weight error falls with N and held-out accuracy approaches the limit set by the noise.

Refuted for the method if 40 choices do not beat the uncalibrated profile on held-out pairs. For people the hypothesis stays `not testable yet` until someone has taken part; simulation results never count as human evidence.

Status: open.

## H4: Deterministic knowledge transfer

Claim. Design knowledge that is implicit in a foundation model can be moved into an explicit rule set that then works without inference.

Operational form (E3, E5).
- Independence: the runtime contains no model call and no network request, and returns identical output for identical input, including the previous state.
- Transfer: for holdout states, a model ranks rendered candidates at development time (a different model from the one that derived the profile, where available). Measured: how often the runtime's choice is the model's first choice, and the rank of the runtime's choice in the model's order.

Prediction. Independence holds without exception. With the derived profile the agreement is higher than with the hand-written profile and higher than for a random feasible candidate.

Refuted if a runtime dependency on inference is found, or if the derived profile agrees with the model's judgement no better than both comparisons. Agreement with a model is not human-validated quality; that link is H3.

Status: open.

## H5: Constraint preservation

Claim. Aesthetic optimisation can keep binding semantic, geometric, functional and accessibility constraints whenever these can be met together.

Operational form (E6). The candidate set is finite, so feasibility of every candidate is known by exhaustive check, on the predicted geometry and on the rendered result.

Predictions.
1. Whenever at least one candidate is feasible, the chosen candidate is feasible.
2. No change of soft weights or dials makes the chosen candidate infeasible.
3. When no candidate is feasible, the result is labelled as alternative contract or unsatisfiable and names the rules; no hard rule is dropped silently.
4. The rendered result confirms the predicted feasibility in at least 99 % of sampled states; every disagreement is logged.

Refuted by a single counterexample to 1, 2 or 3. A failure of 4 is a failure of the prediction model and is reported as such.

Status: open.

## H6: Computational efficiency

Claim. A deterministic hybrid needs less computation, latency and dependency than a comparable optimisation by a model at runtime, without a disproportionate loss of quality.

Operational form (E7). Measured on a documented device, also with the processor throttled: time per solve (median, 95th percentile, maximum), long tasks, bytes shipped, number of runtime dependencies, network requests. The comparison is a lower bound for one model call per resize decision, taken from documented figures and from logged development-time calls, with the network excluded in the model's favour. Quality loss is the agreement measure of H4 and, when available, preference between the runtime's choice and the model's per-state choice.

Prediction. The 95th percentile of the solve time is below 50 ms on the documented device at four-fold throttling and at least ten times below the lower bound for a model call; the runtime ships no dependency and makes no request; people prefer the model's per-state choice in at most 70 % of pairs.

Refuted if the solve time exceeds 50 ms at the 95th percentile, or if the quality gap exceeds the stated share. The quality part stays open until people have compared.

Status: open.
