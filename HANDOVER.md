<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Handover

Data evaluated 2026-12-06 21:08 UTC at code state `653b07d` with uncommitted changes.

## Next step

**C.2** Cockpit interface: overview and roadmap, methods and comparisons, experiments and questions, chronicle; presentation view (in progress).

## Notes

- The cockpit has priority (decision D-010, D-011): data basis and logic first, then the interface, then the first comparison P-VIS-1 on the two CSS baselines.
- A state-of-the-art survey was delegated and its result is not integrated yet: when it arrives, check it, write research/STATE_OF_THE_ART.md and research/BIBLIOGRAPHY.bib, then the novelty analysis.
- src/core/harmony.js and geometry.js exist but have no tests yet.

## Commands

```sh
npm test               # unit tests of core and cockpit logic
npm run evaluate       # evaluate milestones, append derived events, write data/derived/
npm run docs           # regenerate the status documents from data/
npm run demo           # serve the repository on http://127.0.0.1:4173/ (cockpit at /cockpit/, demo at /demo/)
```

## Blockers

None.
