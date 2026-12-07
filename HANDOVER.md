<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Handover

Data evaluated 2026-12-07 00:51 UTC at code state `6c61925`.

## Next step

**PX.2** Scientific credits (in progress).

## Notes

- The cockpit has priority (decision D-010, D-011): data basis and logic first, then the interface, then the first comparison P-VIS-1 on the two CSS baselines.
- A first engine exists: src/core (contract, profile, solver; pure) and src/dom (adapter). The demo page runs it as the third architecture: /demo/?arch=a3.
- A second check by another AI assistant refuted six of nine claims about the first solver on 2026-12-07 (review RV-002, record in research/sources/). The findings are repaired and each is a test. A review by a person is still open (task P4.4).
- The engine is a first version. Not built: re-parking (P3.2), reference states and interpolation (P2.2), the development view (P2.4), transitions. Not tested: other browsers than Edge, zoom, right-to-left, a section that is not the first on its page.
- The weights of the profiles are set by hand. No experiment has run with architecture A3; a comparison that includes it needs its own protocol version, fixed before the runs (D-017).
- Reading order is a hard rule checked on the geometry (D-019). It is stricter than the tree check: an arrangement can be valid in the contract and refused at some sizes.
- A local trial of the engine on one section of the owner's website exists outside this repository, in the website's own workspace (task W.1). Its files and measurements stay there.
- A research framework by the same owner, of which this project is the first application, is kept in a private repository for now. Records that belong to it are not part of this repository.
- An analysis of 2026-12-07 examines whether twenty named UX principles can enter the engine as mathematics (research/UX_PRINCIPLES_FEASIBILITY.md, task R.11). It is a proposal, not a decision. Its outcome: three of the twenty are regularities that can be computed from a layout, a single UX score is not supported by the evidence, and self-optimisation is feasible only as the offline calibration that experiment E4 already plans.
- Known defect, found while writing that analysis: the checks of a contract and a profile accept field names they do not know, so a misspelt optional field leaves its rule or cost unset without notice (task P1.5).

## Commands

```sh
npm test               # unit tests of core and cockpit logic
npm run evaluate       # evaluate milestones, append derived events, write data/derived/
npm run docs           # regenerate the status documents from data/
npm run demo           # serve the repository on http://127.0.0.1:4173/ (cockpit at /cockpit/, demo at /demo/, the engine at /demo/?arch=a3)
```

## Blockers

None.
