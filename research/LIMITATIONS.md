# Limitations

Known before any result; extended as work proceeds.

1. **One section, one content model.** Everything is tested on a single section with six components. Nothing follows for whole sites or other content structures.
2. **Generated reference boards.** Extraction (H1) is first tested on boards rendered from the system's own parameters. That measures whether the parameterisation can be read from pictures, not whether a model understands a human moodboard.
3. **No human preference data yet.** Preference statements rest on simulation until people have taken part; the simulation's chooser follows the same kind of model as the method that learns from it, which favours the method.
4. **A model as judge.** Where a model ranks variants, that is a statement about the model. The extractor and the ranking model may share training and biases even when they are different models.
5. **One browser engine, one machine.** Measurements come from Edge/Chromium on one development machine, with emulated throttling for slower processors.
6. **Finite sampling.** Geometry and content sweeps are samples. They do not prove behaviour at all sizes.
7. **The inference comparison is a bound.** No production system with a model at runtime exists to compare against; H6 uses documented and separately measured latencies as a lower bound.
8. **Proportions.** The finite set of simple ratios is a design choice. Evidence that people prefer such proportions is mixed in the literature, and this project has not tested it with people.
9. **Prediction model.** The engine predicts geometry with a simplified model of the grid; where prediction and rendering disagree the engine relies on verification after layout, which costs one extra read.
10. **What the measurement does not see.** Content needs are measured in copies placed next to the section. Rules that size a component by its position among its siblings, by the chosen arrangement, or by a percentage of the section's width as padding do not apply to a copy the way they apply to the original. Such a prediction is wrong; the check of the rendered page rejects it, and in the worst case the page keeps its own CSS. Copies are made by cloning, so custom elements run their constructors and embedded frames or media are copied.
11. **Reading order is a rule of thumb.** The order rule reads parts back from their places: bands first, then columns. It refuses arrangements that some readers would read as intended (two columns whose gaps line up), and it has not been compared with how people read.
12. **A second check is not an independent review.** The solver was attacked once by another AI assistant from the same vendor's model family. Its findings were repaired. No person has reviewed the code.
13. **Limits of a contract.** At most 32 components, 64 arrangements and 2,048 candidates per contract. The numbers leave room above the sections tried so far and are not measured optima.
14. **Unknown fields pass the checks.** The checks of a contract and of a profile test the fields they know and ignore every other name. A misspelt optional field (a minimum width, a gap, the splits of a row, the list of relaxations, the fallback, a cost) therefore passes, and the rule or cost it was meant to set is absent without notice. Found on 7 Dec 2026 ([UX_PRINCIPLES_FEASIBILITY.md](UX_PRINCIPLES_FEASIBILITY.md), section 8); open as task P1.5.
