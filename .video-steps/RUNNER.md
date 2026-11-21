# How to run a catch-up step (tool-neutral)

This file tells any coding agent (Claude Code, Gemini CLI, Antigravity) how to execute one
step of the "Angular 22 Crash Course" video. It is referenced by the Claude skill
`.claude/skills/run-step`, the Claude agent `.claude/agents/step-runner.md`, and the Gemini
command `.gemini/commands/run-step.toml`.

## Trigger
The user says "run step N" (or "run the next step", or `/run-step N`), where N is 1 to 7.

## What is special about this video
The presenter types the code by hand on camera. No AI agent appears in the video. These
steps are a catch-up tool: step N brings the repository to the end of Part N of the course,
exactly as it is at the Git tag `part-N`. Viewers use it when they fall behind, and the
presenter uses it as a safety net between takes.

Step N only holds the files that Part N creates, changes or deletes. So steps are
cumulative: they run in order, starting from the `start` branch. Step 1 checks the setup,
steps 2 to 7 write the code.

## Earlier steps
Steps are complete snapshots of the files they list, so applying steps in order is always
safe. If the "Starts from" check of step N fails because earlier files are missing, apply
every earlier step from 2 up to N-1 first, in order, tell the user you did, then apply step
N. Each step's "Must not exist yet" file is a file that step creates (step 3, which creates
no file, checks the file that step 4 creates). If it already exists, the tree is at or past
that step: say so and ask before overwriting.
When you apply earlier steps this way, skip their own "Starts from" checks.

## Protect the user's work
Before writing anything, compare every `## FILE:` path you are about to write (of step N and
of any earlier steps you apply first) with the file on disk, and note every `## DELETE:` path
that still exists. List the existing files whose contents differ from the step's target and
the files that will be deleted, tell the user they will be replaced, and suggest committing
first. Proceed only after the user confirms. If no such file exists, proceed without asking.

## What you do, in order
1. Read `.video-steps/step-N.md`. If it does not exist, say so and stop.
2. If the spec has a `## Starts from` section (steps 2 to 7), check those files first and
   follow "Earlier steps" above. Reading files is enough; you never need git for this.
   Then follow "Protect the user's work" above and wait for the user's confirmation.
3. If the spec has a `## RUN` section (only step 1 does), carry out its checks in order
   and report each result.
4. For every `## FILE: <path>` heading, overwrite that file with the exact contents of the
   fenced block that follows it. The contents are every line between the opening fence line
   and the closing fence line, and the file ends with a single newline. Create the file and
   its folders if they do not exist. If the file already exists with the same contents,
   that is fine: leave it as it is. Do not reformat, reorder, rename or "improve" anything.
5. For every `## DELETE: <path>` heading, delete that file. If it is already gone, carry on.
6. Write `STEP-N-EXPLAINED.md` at the repository root using the spec's "Explanation" block
   verbatim (the contents of its fenced block). This file is git-ignored.
7. Print a short chat recap of at most 4 lines: what changed, the key API, the "try it".
   If you applied earlier steps first, say which ones.

## Allowed commands
- Step 1: `node --version`, `npm install`, and `npm start` (stopped again when its checks
  are done). Opening the two URLs to check them is part of the `npm start` check.
- Every step, including step 1: no other command. That means no `git`, no build, no tests,
  no `ng generate`. Write and delete files with your file tools.
- If you cannot run commands, ask the user to run them and tell you the result.

## Hard rules
- Only `## FILE:` and `## DELETE:` headings change files. Apply only the files listed.
  Leave everything else untouched, including your own or the user's other files.
- A step may have an `## On camera` section. It describes what the presenter typed, ran
  or pasted in the video. It is for the human. Never write it to a file and never run the
  commands in it (for example `ng generate`): the `## FILE:` blocks already contain the
  result of those commands.
- `STEP-N-EXPLAINED.md` stays at 12 lines or fewer.
- No em-dashes or en-dashes anywhere (house rule). Use hyphens, commas or colons.
- Run only the commands listed under "Allowed commands". Do not commit; the user drives Git.
  If `npm start` is already running, the dev server reloads on its own.

## Notes for the presenter and viewers
- Start from the `start` branch and run steps 1 to N in order to reach the end of Part N.
  Asking for step N directly also works: the agent applies the missing earlier steps first.
- To catch up without an agent, run `git restore --source=part-N -- src` from the
  repository root, on your own branch. It replaces the `src` folder with the finished state
  of Part N and keeps you on your branch, with `snippets/` still there. Your own changes in
  `src` are overwritten, so commit first if you want to keep them.
- To just look at a finished Part, `git checkout part-N` works too, but that checkout has no
  `.video-steps/` or `snippets/`, so do not keep building there.
- After step 7 the code under `src/` equals the tag `part-7`, and all unit tests pass.
- The blocks the presenter pastes in the video are in `snippets/`, listed in
  `snippets/README.md`.
