# Architecture

How the system is built. The mathematics behind each step is in [research/MATHEMATICAL_FOUNDATIONS.md](research/MATHEMATICAL_FOUNDATIONS.md); the reasons for the main choices are in [DECISION_LOG.md](DECISION_LOG.md).

## Division of labour

| Who | Does |
| --- | --- |
| Browser | text layout, intrinsic sizes, grid geometry, scrolling, focus, `details` |
| CSS of the section | a complete baseline without script; one grid template per arrangement; all sizes from custom properties |
| Engine core (`src/core`) | decides arrangement, proportion and variants; checks hard rules; scores; reports conflicts. Pure functions, no DOM, no clock, no randomness |
| Browser adapter (`src/dom`) | measures content need, calls the core, writes attributes and custom properties, verifies the rendered result, keeps user state |
| Development tools (`src/dev`) | dials, diagnostics, pairwise comparison. Not loaded for visitors |
| Model (development time only) | proposes a profile from references; ranks variants as a pre-sorting aid. Never called at runtime |

## Data

- **Profile** (`cw/profile@1`): design parameters, each with value, range, origin (`observed`, `interpreted`, `fixed`), meaning, uncertainty and couplings; weights of the soft goals; a seed as a separate field.
- **Contract** (`cw/contract@1`): the section's reference box, the components (identity, group, priority, mandatory or not, variants, minimum sizes, allowed arrangements), the required reading order, the hard rules with their tolerances, and the relaxations that an alternative contract may use, in order.
- **Reference states** (`cw/references@1`): three to five window geometries, each with a parameter vector. They carry parameters, not layouts.
- **Result** of a solve: status, arrangement, ratio, variants, custom properties, predicted boxes, relaxed and violated rules, reasons, and diagnostics.

## One solve

1. Parameters for this width and height: bounded interpolation of the reference states, then the dial offsets, clamped to the ranges of the profile.
2. Candidates: admissible arrangement × ratio from the harmonic set × variant state from the demotion ladder (lowest priority first; what the user opened stays open).
3. Prediction: each arrangement is a slicing tree. Side-by-side cuts split the width by the ratio; stacked cuts add heights and gaps. Leaves ask the measured content need for their height at their width.
4. Hard rules on the prediction. Feasible candidates under the primary contract are scored. If there are none, the listed relaxations are applied in order; if there are still none, the safe arrangement is used and the violated rules are named.
5. Score: soft goals normalised to 0..1, weighted by the profile, minus a switch penalty against the previous state. Ties are broken by candidate order.
6. Apply: one data attribute for the arrangement, custom properties for ratio, gaps, type scale and the protected block size, variant attributes per component.
7. Verify: read the rendered boxes once, run the same rule code on them, record any disagreement, and exclude a candidate that fails in reality for this state.

## Measurement

Content need (height at a given width, per component, variant and typography state) is read from hidden twins of the components in one batched pass per frame. Widths are quantised downward, so a cached value never understates the height. The cache is invalidated when content, fonts or typography parameters change.

## Reactivity without loops

The adapter observes the host box, whose size does not depend on the section's content, plus the visual viewport and font loading. It never writes anything that changes the observed box. Each solve has a sequence number; a result is applied only if it is still the newest.

## Failure behaviour

No script, a solver exception or missing measurements leave the CSS baseline in place. Conflicts are results, not exceptions.
