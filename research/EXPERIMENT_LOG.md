<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Experiment log

Data evaluated 2026-12-06 22:07 UTC at code state `bba3f70` with uncommitted changes.

One entry per run, in order. A run is immutable; a new evaluation is a new run or a new version of a finding.

## R-0001 Control cases for MV-vis-dom

- protocol: P-VIS-1 version 2
- when: 2026-12-06T21:23:38.128Z
- commit: `18cc671`
- command: `node experiments/vis.mjs controls`
- parameters and seeds: {"viewport":{"w":800,"h":600},"expected":{"valid":1,"under-bar":0.7,"half-below":0.5,"clip-2":0.98,"clip-3":0.97,"vh-half":0.5},"resolution":0.005}
- environment: {"browser":"chromium 158.0.4370.61","channel":"msedge","headless":true,"deviceScaleFactor":1,"colorScheme":"light","os":"Windows_NT 10.0.26300 x64","cpu":"AMD Ryzen 7 8745HX with Radeon Graphics","cores":16,"memoryGb":32,"node":"v24.22.1"}
- models: none
- data: experiments/data/R-0001/
- validity: valid
- kind of evidence: synthetic-control
- outcome: 6 of 6 constructed cases within 0.005 of the expected share; near-tolerance cases separated: passed

## R-0002 Control cases for MV-vis-pixel

- protocol: P-VIS-1 version 2
- when: 2026-12-06T21:23:39.185Z
- commit: `18cc671`
- command: `node experiments/vis.mjs controls`
- parameters and seeds: {"viewport":{"w":800,"h":600},"expected":{"valid":1,"under-bar":0.7,"half-below":0.5,"clip-2":0.98,"clip-3":0.97,"vh-half":0.5},"resolution":0.005}
- environment: {"browser":"chromium 158.0.4370.61","channel":"msedge","headless":true,"deviceScaleFactor":1,"colorScheme":"light","os":"Windows_NT 10.0.26300 x64","cpu":"AMD Ryzen 7 8745HX with Radeon Graphics","cores":16,"memoryGb":32,"node":"v24.22.1"}
- models: none
- data: experiments/data/R-0002/
- validity: valid
- kind of evidence: synthetic-control
- outcome: 6 of 6 constructed cases within 0.005 of the expected share; near-tolerance cases separated: passed

## R-0003 Pilot on the development set (procedure check, not part of the comparison)

- protocol: P-VIS-1 version 2
- when: 2026-12-06T21:23:50.534Z
- commit: `18cc671`
- command: `node experiments/vis.mjs pilot`
- parameters and seeds: {"sets":["D"],"architectures":["a1","a2"],"content":"C0","typography":"T0","seed":1619,"order":"shuffled","fullyVisibleFrom":0.98}
- environment: {"browser":"chromium 158.0.4370.61","channel":"msedge","headless":true,"deviceScaleFactor":1,"colorScheme":"light","os":"Windows_NT 10.0.26300 x64","cpu":"AMD Ryzen 7 8745HX with Radeon Graphics","cores":16,"memoryGb":32,"node":"v24.22.1"}
- models: none
- data: experiments/data/R-0003/
- validity: valid
- kind of evidence: pilot
- outcome: a1: 6 of 12 states fully visible, median worst share 0.8775; a2: 8 of 12 states fully visible, median worst share 1

## R-0004 Comparison A1 against A2 on the holdout and extreme sets, layout boxes

- protocol: P-VIS-1 version 2
- when: 2026-12-06T21:24:19.872Z
- commit: `18cc671`
- command: `node experiments/vis.mjs compare --method dom`
- parameters and seeds: {"sets":["H","X"],"architectures":["a1","a2"],"content":"C0","typography":"T0","seed":1619,"order":"shuffled","fullyVisibleFrom":0.98}
- environment: {"browser":"chromium 158.0.4370.61","channel":"msedge","headless":true,"deviceScaleFactor":1,"colorScheme":"light","os":"Windows_NT 10.0.26300 x64","cpu":"AMD Ryzen 7 8745HX with Radeon Graphics","cores":16,"memoryGb":32,"node":"v24.22.1"}
- models: none
- data: experiments/data/R-0004/
- validity: valid
- kind of evidence: run
- outcome: a1: 20 of 48 states fully visible, median worst share 0.401; a2: 27 of 48 states fully visible, median worst share 1

## R-0005 Comparison A1 against A2 on the holdout and extreme sets, pixel census

- protocol: P-VIS-1 version 2
- when: 2026-12-06T21:25:04.017Z
- commit: `18cc671`
- command: `node experiments/vis.mjs compare --method pixel --check counter-measurement --of R-0004`
- parameters and seeds: {"sets":["H","X"],"architectures":["a1","a2"],"content":"C0","typography":"T0","seed":1619,"order":"shuffled","fullyVisibleFrom":0.98}
- environment: {"browser":"chromium 158.0.4370.61","channel":"msedge","headless":true,"deviceScaleFactor":1,"colorScheme":"light","os":"Windows_NT 10.0.26300 x64","cpu":"AMD Ryzen 7 8745HX with Radeon Graphics","cores":16,"memoryGb":32,"node":"v24.22.1"}
- models: none
- data: experiments/data/R-0005/
- validity: valid
- kind of evidence: run; counter-measurement
- outcome: a1: 20 of 48 states fully visible, median worst share 0.4012; a2: 27 of 48 states fully visible, median worst share 1

## R-0006 Comparison A1 against A2 on the holdout and extreme sets, layout boxes, second pass

- protocol: P-VIS-1 version 2
- when: 2026-12-06T21:25:23.819Z
- commit: `18cc671`
- command: `node experiments/vis.mjs compare --method dom --check repetition --of R-0004`
- parameters and seeds: {"sets":["H","X"],"architectures":["a1","a2"],"content":"C0","typography":"T0","seed":1619,"order":"shuffled","fullyVisibleFrom":0.98}
- environment: {"browser":"chromium 158.0.4370.61","channel":"msedge","headless":true,"deviceScaleFactor":1,"colorScheme":"light","os":"Windows_NT 10.0.26300 x64","cpu":"AMD Ryzen 7 8745HX with Radeon Graphics","cores":16,"memoryGb":32,"node":"v24.22.1"}
- models: none
- data: experiments/data/R-0006/
- validity: valid
- kind of evidence: run; repetition
- outcome: a1: 20 of 48 states fully visible, median worst share 0.401; a2: 27 of 48 states fully visible, median worst share 1

## R-0007 Comparison A1 against A2 on the holdout and extreme sets, pixel census, second pass

- protocol: P-VIS-1 version 2
- when: 2026-12-06T21:26:07.336Z
- commit: `18cc671`
- command: `node experiments/vis.mjs compare --method pixel --check repetition --of R-0005`
- parameters and seeds: {"sets":["H","X"],"architectures":["a1","a2"],"content":"C0","typography":"T0","seed":1619,"order":"shuffled","fullyVisibleFrom":0.98}
- environment: {"browser":"chromium 158.0.4370.61","channel":"msedge","headless":true,"deviceScaleFactor":1,"colorScheme":"light","os":"Windows_NT 10.0.26300 x64","cpu":"AMD Ryzen 7 8745HX with Radeon Graphics","cores":16,"memoryGb":32,"node":"v24.22.1"}
- models: none
- data: experiments/data/R-0007/
- validity: valid
- kind of evidence: run; repetition
- outcome: a1: 20 of 48 states fully visible, median worst share 0.4012; a2: 27 of 48 states fully visible, median worst share 1
