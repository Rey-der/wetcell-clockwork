# wetCell Clockwork

Adaptive geometry and aesthetic intelligence. Mathematical harmony, dynamic by design.

A small, deterministic layout engine for the web and a research project around it. The engine arranges one page section for any window width and height: it chooses among a few semantically admissible arrangements with proportions from simple integer ratios, checks hard rules first (protected content, area shares, reading order, grouping), scores what is feasible, and falls back in a documented way when the rules cannot all hold. The browser keeps doing text layout and grid geometry. No model runs at runtime.

The research question: can multimodal foundation models discover, formulate and calibrate mathematical design systems that generalise human aesthetic preferences beyond their original visual references, without requiring continuous AI inference? Working title of the initiative: Kepler's Clockwork, after Johannes Kepler and his *Harmonices Mundi*.

**Status: early research prototype.** Read [PROJECT_STATE.md](PROJECT_STATE.md) for what exists and what has been validated. Nothing here is a finished product, and no hypothesis is confirmed.

## Start

Requires Node 22 or newer. No install is needed to run the engine or the unit tests.

```sh
npm test            # unit tests (node:test): engine core, status logic, data, reproducibility
npm run demo        # serves the repository: demo at http://127.0.0.1:4173/demo/, research cockpit at /cockpit/
                    # the engine on the demo page: /demo/?arch=a3 (a first version; the baselines are ?arch=a1 and ?arch=a2)
npm run status      # the current state in a few lines, computed from data/
npm install         # only for the browser tests (Playwright)
npm run test:browser
```

## Where to read

| You want | Read |
| --- | --- |
| the plan and its acceptance criteria | [IMPLEMENTATION_PLAN.md](IMPLEMENTATION_PLAN.md) |
| the current state and the next step | [PROJECT_STATE.md](PROJECT_STATE.md), [HANDOVER.md](HANDOVER.md) |
| how the system is built | [ARCHITECTURE.md](ARCHITECTURE.md) |
| the research frame | [research/RESEARCH_AGENDA.md](research/RESEARCH_AGENDA.md), [research/HYPOTHESES.md](research/HYPOTHESES.md) |
| whose work this builds on | [SCIENTIFIC_CREDITS.md](SCIENTIFIC_CREDITS.md) |
| results, runs and what did not work | [research/RESULTS.md](research/RESULTS.md), [research/EXPERIMENT_LOG.md](research/EXPERIMENT_LOG.md), [research/NEGATIVE_RESULTS.md](research/NEGATIVE_RESULTS.md) |
| reference standards, traceability, who did what | [QUALITY.md](QUALITY.md) |
| how to cite, and what is prepared for archiving | [CITATION.cff](CITATION.cff), [open-science/README.md](open-science/README.md) |
| rules for people and agents who change the code | [AGENTS.md](AGENTS.md) |

## AI assistance and review

Most of the code, the texts and the analyses in this repository were written with AI assistance (Claude models in Claude Code), under the owner's briefs. Which model did what, from which inputs, is recorded in `data/contributions.json` and shown in [QUALITY.md](QUALITY.md). An AI tool is not listed as an author or as a contributor. As of this state no person has reviewed the results; the quality register therefore shows nothing as independently reviewed, and it makes no statement of conformity with any standard.

## Licence

Proprietary, all rights reserved, see [LICENSE](LICENSE). The versions published from 6 to 8 December 2026 were under the MIT License. Third-party components and their licences: [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
