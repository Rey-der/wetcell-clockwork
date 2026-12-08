# Instructions for agents and contributors

## Start of every session

1. `git status`, `git log --oneline -15`, `git fetch` and compare with the remote.
2. Run `npm run evaluate` and `npm run status`; read [PROJECT_STATE.md](PROJECT_STATE.md) and [HANDOVER.md](HANDOVER.md).
3. Take the next executable task, implement it, validate it, record the evidence in `data/`, regenerate the documents, commit, push to `develop`, continue.

## One place per fact

Status lives in `data/*.json`: tasks, milestones and their evidence, decisions, runs, findings, checks, events, reports, handover notes, the standards register, requirements, contributions and reviews. The cockpit (`npm run cockpit`, then http://127.0.0.1:4173/cockpit/) shows it.

- Change status by changing the data, then run `npm run evaluate` and `npm run docs`.
- Never edit the generated files by hand: TASKS.md, PROJECT_STATE.md, HANDOVER.md, DECISION_LOG.md, QUALITY.md, ro-crate-metadata.json, research/RESULTS.md, research/EXPERIMENT_LOG.md, research/NEGATIVE_RESULTS.md.
- Record an executed test with `node tools/cockpit.mjs check --id ... --title ... --paths ... -- <command>`; record an event with `node tools/cockpit.mjs event ...`; write a summary with `node tools/cockpit.mjs report --session-end` before an interruption.
- A milestone is reached by computation from evidence. There is no field to type it in.
- Hand-written and authoritative: IMPLEMENTATION_PLAN.md (scope, packages, acceptance), ARCHITECTURE.md, research/HYPOTHESES.md (thresholds), research/EXPERIMENTAL_PROTOCOL.md, BENCHMARKS.md, SCIENTIFIC_CREDITS.md.

Do not copy a fact into a second file. Link to it.

## Rules that do not bend

- Hard rules of a layout contract are never traded for a better score. Feasibility is decided before scoring.
- The runtime makes no model call and no network request, and is a pure function of its inputs.
- DOM order is never changed for layout. No positive `tabindex`.
- A task is marked done only with evidence (a passing test, a logged run, a verified push). A check that did not run stays open.
- No invented measurements, sources, attributions or results. An unverified source is listed as unverified.
- Thresholds in research/HYPOTHESES.md and the splits in the protocol are not changed after a run without a decision-log entry.
- Simulated preference data is labelled as simulated wherever it appears.
- The repository is private since 8 Dec 2026 (public from 6 to 8 Dec 2026) and the software is proprietary; making it public again needs the owner's word. Its history may become public again. Nothing from the owner's website, no private moodboard, no credential and no personal data enters it. Check each commit for such material before pushing.
- No application to any programme is submitted by an agent.
- A status in the standards register is a claim. Enter one only with the evidence that carries it; never write that the project conforms to a standard, is certified or was independently validated. A check by another AI assistant is recorded as a review that is not independent.
- People are named only as they named themselves. AI assistance is recorded in `data/contributions.json` (model, tasks, inputs, outputs, human decision) and never as an author or a CRediT role.
- External registrations and deposits (preregistration, DOI archive, continuous-integration job, anything under another account) are prepared and wait for the owner's explicit release.

## Code

- Plain ES modules, JSDoc types, no build step, no runtime dependency. A new dependency needs a decision-log entry and an entry in THIRD_PARTY_NOTICES.md with the licence read from the package.
- `src/core` is pure: no DOM, no clock, no randomness. Everything that touches the browser is in `src/dom`; development tools are in `src/dev` and are not part of the visitor flow.
- CSS custom properties and data attributes of the engine use the prefix `cw`.
- Tests: `npm test` (core) must pass before every commit. Browser tests run before a commit that touches `src/dom`, `demo` or `baselines`.

## Git

- Conventional commits. Experimental or unvalidated states are marked in the message body.
- Work on `develop`; `main` receives validated states. No force push, no rewriting of shared history.
- Commit after each work package, after validated tests, after an architecture decision, before a risky refactoring, before an interruption, and at least every 20 to 30 minutes of active work when there are sensible changes.
- If GitHub access fails: commit locally, record the blocker in HANDOVER.md, do not work around permissions.
