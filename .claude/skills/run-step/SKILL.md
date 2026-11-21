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
3. Follow RUNNER.md exactly: check the `## Starts from` files (steps 2 to 7), run the
   `## RUN` checks if the spec has them (step 1 only), overwrite each `## FILE:` block with
   its exact contents, delete each `## DELETE:` path, write `STEP-N-EXPLAINED.md` from the
   spec's Explanation block, then print a short recap.

## Rules
- Steps are complete snapshots of the files they list, so applying steps in order is always
  safe. If the "Starts from" check of step N fails because earlier files are missing, apply
  every earlier step from 2 up to N-1 first, in order, tell the user you did, then apply
  step N. If the step's "Must not exist yet" file already exists, the tree is at or past
  that step: say so and ask before overwriting.
- Before writing anything, list the existing files whose contents differ from the step's
  target (and any file a `## DELETE:` heading removes), tell the user they will be replaced,
  and suggest committing first. Proceed only after the user confirms. If there are none,
  proceed without asking.
- The step spec is the single source of truth. Apply it verbatim; do not improvise code.
- An `## On camera` section is for the human. Never write it to a file, never run its commands.
- Allowed commands: in step 1 only `node --version`, `npm install` and `npm start` (stopped
  afterwards); in every step, nothing else. No git, no build, no tests. If you cannot run
  commands, ask the user to run them and tell you the result.
- `STEP-N-EXPLAINED.md` stays at 12 lines or fewer. No em-dashes or en-dashes.
- Steps are cumulative and run in order from the `start` branch.
