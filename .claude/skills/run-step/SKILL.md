---
name: run-step
description: Use when the user says "run step N", "run the next step", or "run step 1..7" in the Angular 22 Crash Course repo. Applies that step's pre-baked code from `.video-steps/step-N.md` so the repo matches the end of Part N, and writes a short STEP-N-EXPLAINED.md. Always invoke for these phrases; do not hand-write the code yourself.
allowed-tools:
  - Read
  - Write
  - Edit
  - Glob
  - Bash
---

# run-step

Executes one catch-up step of the Angular 22 Crash Course.

## What to do
1. Read `.video-steps/RUNNER.md` for the execution rules.
2. Read `.video-steps/step-N.md` for the step the user asked for.
3. Follow RUNNER.md exactly: run the `## RUN` checks if the spec has them (step 1 only),
   overwrite each `## FILE:` block with its exact contents, delete each `## DELETE:` path,
   write `STEP-N-EXPLAINED.md` from the spec's Explanation block, then print a short recap.

## Rules
- The step spec is the single source of truth. Apply it verbatim; do not improvise code.
- An `## On camera` section is for the human. Never write it to a file, never run its commands.
- Use Bash only for step 1's `## RUN` checks. Do not run git, do not commit, do not build.
- `STEP-N-EXPLAINED.md` stays at 12 lines or fewer. No em-dashes or en-dashes.
- Steps are cumulative and run in order from the `start` branch.
