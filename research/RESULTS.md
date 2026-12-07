<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Results

Data evaluated 2026-12-07 00:14 UTC at code state `7f6ceae` with uncommitted changes.

Findings per hypothesis. Each finding is bounded and names its runs. Simulated or synthetic evidence never changes the status of a hypothesis.

| Hypothesis | Status | Findings that count | Findings that do not count |
| --- | --- | --- | --- |
| H1 Aesthetic knowledge extraction | open | none | none |
| H2 Geometric generalisation | open | none | none |
| H3 Preference calibration | open | none | none |
| H4 Deterministic knowledge transfer | open | none | none |
| H5 Constraint preservation | open | none | none |
| H6 Computational efficiency | open | none | none |

## Findings

### F-001 (version 1, 2026-12-06): Both visibility methods reproduce six constructed cases

On a fixture page at 800 x 600, the box method and the pixel census each returned the constructed shares exactly: 1.00 (fully visible), 0.70 (30 of 100 rows under a fixed bar), 0.50 (half below the edge), 0.50 (half below the edge, sized by the viewport height), 0.98 and 0.97 (clipped by 2 and 3 rows of 100). Both told 0.98 and 0.97 apart. The picture of the whole page that the census uses as its denominator did not change the viewport-sized box.

- Limits: Constructed cases validate the measuring chain; they say nothing about any layout. All boxes are opaque, axis-aligned and on whole pixels. One browser, one machine. Undeclared overlays, transforms and text painted outside its box were not constructed.
- Evidence: synthetic-control; runs R-0001, R-0002
- Cross-check: none (not applicable: control cases)

### F-002 (version 1, 2026-12-06): Native CSS keeps mandatory content visible in more unseen window sizes than breakpoints; the size of the advantage is not settled

On 48 window sizes that were not used while writing the stylesheets (40 holdout, 8 extreme), with the demo section and its first content variant, the native CSS baseline A2 kept all four mandatory components at least 98 % visible in the first viewport in 27 states (56 %), the breakpoint baseline A1 in 20 (42 %). The difference is 14.6 percentage points with a 95 % bootstrap interval from 6.3 to 25.0 over states (2,000 resamples, seed 1619). A2 was fully visible where A1 was not in 7 states, never the other way round. On the holdout set alone it is 24 against 17 of 40; on the extreme set 3 against 3 of 8. The direction is supported: the interval excludes zero. That the advantage reaches the practical threshold of 10 points fixed in the protocol is not established: the point estimate is above it, the interval reaches below it. A second pass of the same measurement gave identical values for all 576 component-states.

- Limits: One section with six components, one content variant, one typography setting, one browser (Edge on Chromium 158), one machine, first viewport at scroll position 0. Both stylesheets come from this project: A1 was written by an assistant that did not see A2, A2 by the assistant that also designed the measurement, so neither is an outside practitioner's work and A2's author was not blind to the measure. The unit is a window size drawn from a generated set, not a visitor; the interval treats the states as exchangeable draws from that set. The label printed by the evaluation code ("better by at least the practical difference") follows the point estimate only; this finding states the interval. Nothing here concerns preference, the layout engine or any of the hypotheses H1 to H6.
- Evidence: run; runs R-0004, R-0006
- Cross-check: repetition (Same instrument, machine, browser and day. The repetition shows that the measurement is deterministic here, not that it is right.)

### F-003 (version 1, 2026-12-06): Counter-measurement: the pixel census agrees with the box method on every component-state of the comparison

The pixel census measured the same 48 window sizes for both stylesheets. On all 576 component-states (48 sizes, 2 stylesheets, 6 components) the two methods differ by at most 0.0152, inside the tolerance of 0.02 fixed in the protocol; the agreement rate is 100 % against a required 95 %. Counted from pictures, the comparison gives the same 20 and 27 fully visible states and the same interval. A second pass of the census was identical to the first. This is agreement, not a contradiction: no counter-finding was produced.

- Limits: The demo section has no undeclared overlay, no transformed or rounded component box that matters for area, and no text painted outside its box. Those are the known blind spots of the box method, and this run did not exercise them, so agreement here does not show agreement there. The two methods share the browser, the machine, the page, the window sizes, the author and the statistics after the share is computed; they differ in the instrument (raster picture against layout boxes) and in the code that produces the share.
- Evidence: run; runs R-0005, R-0004, R-0007
- Cross-check: counter-measurement (Different instrument and separately written code up to the visible share; same browser, machine, page, sizes and author; shared statistics afterwards. R-0007 is a repetition of the census itself.)

### F-004 (version 1, 2026-12-06): Where the CSS baselines lose mandatory content: only in low windows, and native CSS drops the call to action in short, wide ones

A descriptive reading of the same raw data, not a measure fixed beforehand. Every loss of mandatory content happened in low windows: from a height of 923 px upwards both stylesheets were fully visible in all 17 states; the tallest state with a loss was 877 px for A1 and 739 px for A2. No state of either stylesheet overflowed sideways. A2 lost part or all of the action (priority 1) in 6 of 48 states, all short and wide (heights 360 to 435 px, widths 1100 to 2560 px), while the visual and the figures (priorities 2 and 3) stayed fully visible in each of them: a lower priority was shown in place of a higher one. A1 lost the action in 7 states and the figures in 28.

- Limits: Exploratory: the pattern was seen after the run and no threshold for it was fixed before. It describes two stylesheets written by this project on one content variant; another author's native CSS might order things differently. It must be tested under a protocol of its own before it is used as a claim about native CSS in general.
- Evidence: run; runs R-0004, R-0005
- Cross-check: counter-measurement (The counts are the same from boxes (R-0004) and from pictures (R-0005).)
