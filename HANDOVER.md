<!-- Generated from data/ by `npm run docs`. Do not edit: change the data, then regenerate. -->
# Handover

Data evaluated 2026-12-07 20:43 UTC at code state `a3b76d5` with uncommitted changes.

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
- The engine has a quiet start since 2026-12-07 (task P2.5, decision D-021, review RV-003): mount({quiet: true}) and, for a free choice before the first frame, a script loaded with blocking=render together with renderHeld (src/dom/seen.js). It is off by default.
- How to start the engine on a page is a trade the measurements of 2026-12-07 put numbers on (one private page, one browser, a probe): loaded so that it runs before the first frame, nothing jumps and the engine's choice is the first picture, at the price of a later first picture on a slow connection; loaded as before with quiet set, the first picture is as early as without the engine and nothing jumps unless the page's own layout breaks a rule, but the engine's choice is then only seen after a resize. Figures in research/sources/2026-12-07-quiet-start-second-check.md.
- A contract can keep forms in reserve and permit alternative reading orders since 2026-12-07 (task P2.6, decision D-022, review RV-004). Both are for the edges: a form for a tiny box that changes nothing at ordinary sizes, and an order in which a mandatory part may come before a long optional one. Figures of the trial in research/sources/2026-12-07-edges-second-check.md.
- The owner released the UX-principles analysis, the quiet start and the work on the edges for publication on 2026-12-07; since then they are on the branch develop of the public repository. Before that they existed on local branches only.

## Commands

```sh
npm test               # unit tests of core and cockpit logic
npm run evaluate       # evaluate milestones, append derived events, write data/derived/
npm run docs           # regenerate the status documents from data/
npm run demo           # serve the repository on http://127.0.0.1:4173/ (cockpit at /cockpit/, demo at /demo/, the engine at /demo/?arch=a3)
```

## Blockers

None.
