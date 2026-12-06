# Open-science infrastructure: what is prepared and what waits

Nothing in this folder has been registered, deposited or published anywhere. Each step below that leaves the repository needs the owner's explicit release, because most of them cannot be undone.

| Item | State | What is in the repository | What only the owner can do | Can it be undone? |
| --- | --- | --- | --- | --- |
| Citation file | in place on the development branch | [`CITATION.cff`](../CITATION.cff), format 1.2.0; the author is listed by GitHub handle and ORCID iD | state the name to cite; merge to the default branch so that GitHub shows "Cite this repository" | yes |
| ORCID iD | entered | the iD the owner supplied on 2026-12-06, in `CITATION.cff`, `data/contributions.json` and the research object metadata; a test verifies its check digit and that the three places agree; the ORCID record itself was not opened | decide what the ORCID record shows; add the repository to the record after a release, if wanted | the record stays the person's own |
| Research object metadata | generated | [`ro-crate-metadata.json`](../ro-crate-metadata.json), RO-Crate 1.3, written by `npm run docs` from the project data | run an external validator before a release | yes |
| Versioned protocols | in place | `data/protocols.json` with a version and a change note per protocol; the git history shows that a version existed before its runs | – | – |
| Preregistration | not registered | hypotheses with thresholds in `research/HYPOTHESES.md`, protocols in `data/protocols.json` | create a registration at osf.io for experiments E1 to E9 before their first run | **no**: a registration cannot be edited and eventually becomes public; it can only be withdrawn, leaving a trace |
| Reproducible experiment package | in place for the first comparison | run records in `data/runs/`, raw data in `experiments/data/`, the runner `experiments/vis.mjs`, the commands in each record | – | – |
| Automated reproducibility test | in place | `tests/unit/reproduce.test.js` recomputes every number of the findings from the raw data on each `npm test` | – | – |
| Continuous integration | prepared as an example | [`ci-workflow.example.yml`](ci-workflow.example.yml) | copy it to `.github/workflows/ci.yml` with an access token that has the `workflow` scope; the token used for this work does not have it, and that limit was not worked around | yes |
| Archive deposit with DOI | not deposited | [`zenodo.draft.json`](zenodo.draft.json), a draft of the record's metadata; the file name keeps Zenodo from reading it | link the GitHub account at zenodo.org, switch the repository on, rename the draft to `.zenodo.json` after naming the creators, create a release | **only within 30 days**; afterwards the record and its DOI stay, at most as a tombstone |

## Order that makes sense

1. State the name under which the owner is cited. The ORCID iD is entered; until the name is stated, the metadata list the GitHub handle.
2. Have a person review at least one area (task QF.7). Until then nothing in the quality register can be shown as independently reviewed.
3. Preregister E1 to E9 before their first run.
4. Tag a release, then deposit it. The DOI goes into `CITATION.cff` and the research object metadata.

## What is deliberately not here

- No DOI, no badge and no "archived at" statement: none exists.
- No statement of conformity with any standard: see [`QUALITY.md`](../QUALITY.md).
- No application to any funding programme: a draft may be written in the repository, and it is never submitted by the project's tools or assistants.
