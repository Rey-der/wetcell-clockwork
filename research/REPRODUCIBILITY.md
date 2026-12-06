# Reproducibility

## Principles

- Every experiment is one documented command that writes its raw data under `experiments/data/<run>/` together with a manifest: git commit, command line, parameters, seeds, browser version, device description, model names and versions where a model was used.
- Geometry and content cases are generated from fixed constants (`experiments/geometry.js`), never selected by hand.
- A seed makes a run repeatable. A design profile describes an intended design. They are separate fields and separate files.
- The engine core is a pure function; identical inputs give identical outputs. This is itself tested (E5).
- Steps that use a model are development-time steps. Their prompts, inputs and outputs are stored with the run, because a model's answer may not repeat exactly.

## Environment

Node 22 or newer; for browser experiments Playwright with a Chromium-based browser. Exact versions are recorded in each run's manifest.

## Commands

Filled in as the experiments are built (work package R.8).
