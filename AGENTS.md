# Instructions for agents and contributors

## Start of every session

1. `git status`, `git log --oneline -15`, `git fetch` and compare with the remote.
2. Read [PROJECT_STATE.md](PROJECT_STATE.md), then [HANDOVER.md](HANDOVER.md), then the open rows of [TASKS.md](TASKS.md).
3. Take the next executable task, implement it, validate it, update the state files, commit, push to `develop`, continue.

## One place per fact

| Fact | File |
| --- | --- |
| scope, work packages, acceptance | IMPLEMENTATION_PLAN.md |
| status of a work package | TASKS.md |
| what is true and validated now | PROJECT_STATE.md |
| next executable step | HANDOVER.md |
| why something was decided | DECISION_LOG.md |
| what changed | CHANGELOG.md |
| performance numbers | BENCHMARKS.md |
| structure of the system | ARCHITECTURE.md |
| hypotheses and thresholds | research/HYPOTHESES.md |
| experiment definitions | research/EXPERIMENTAL_PROTOCOL.md |
| experiment runs | research/EXPERIMENT_LOG.md |
| findings | research/RESULTS.md, research/NEGATIVE_RESULTS.md |

Do not copy a fact into a second file. Link to it.

## Rules that do not bend

- Hard rules of a layout contract are never traded for a better score. Feasibility is decided before scoring.
- The runtime makes no model call and no network request, and is a pure function of its inputs.
- DOM order is never changed for layout. No positive `tabindex`.
- A task is marked done only with evidence (a passing test, a logged run, a verified push). A check that did not run stays open.
- No invented measurements, sources, attributions or results. An unverified source is listed as unverified.
- Thresholds in research/HYPOTHESES.md and the splits in the protocol are not changed after a run without a decision-log entry.
- Simulated preference data is labelled as simulated wherever it appears.
- The repository is public (released by the owner on 6 Dec 2026): every push is published at once. Nothing from the owner's website, no private moodboard, no credential and no personal data enters it. Check each commit for such material before pushing.
- No application to any programme is submitted by an agent.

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
