# Step 1: Setup check

**Deck mapping:** Part 1, "Setup". Demo slide: "Demo: from `ng new` to the starter branch".

**Goal:** confirm the course repository runs on this machine. Part 1 on camera is `ng new` in a scratch
folder plus a tour, so no app code changes in this step.

**Starts from:** the `start` branch. **Ends at:** the `start` branch, unchanged, with `node_modules` installed.

## On camera
For the human only. Never write this section to a file and never run its commands.
- In a scratch folder: `npx @angular/cli@22.3 new angular-22-in-90`, answers Tailwind CSS, No, Claude Code.
- In the course repository: `git switch start`, `npm install`, `npm start`.
- The tour: `src/styles.css`, `db.json`, http://localhost:3000/jobs, `src/app/job.ts`, `src/app/seed-jobs.ts`.

## RUN
Carry out these checks in order at the repository root and report each one as pass or fail.
The only commands allowed are `node --version`, `npm install` and `npm start`. Opening the two
URLs and stopping the `npm start` you started are part of the `npm start` check. If you cannot
run commands, ask the user to run them and tell you the result.
1. Run `node --version`. It must be in the range `^22.22.3 || ^24.15.0 || >=26.0.0`, from the
   "Prerequisites" section of `README.md`. If it is not, stop and tell the user to install a
   supported Node.js version.
2. Run `npm install`. It must finish without errors.
3. Start `npm start` in the background. It runs json-server on port 3000 and the Angular dev
   server on port 4200. Wait until both answer, up to about 90 seconds.
4. Check that http://localhost:3000/jobs returns a JSON array with 8 jobs, and that
   http://localhost:4200/ returns an HTML page that contains `<app-root>`.
5. Stop the `npm start` process you started, both servers, and check that nothing listens on
   port 3000 or 4200 anymore.
If you cannot run a background process, ask the user to run `npm start`, open both URLs, and
press `Ctrl+C` when done. If port 3000 or 4200 is already in use, say so, check the two URLs
as they are, and do not stop a process you did not start.

## Explanation (write verbatim to STEP-1-EXPLAINED.md)
```md
# Step 1: Setup check (end of Part 1)

- Node.js must be in the range `^22.22.3 || ^24.15.0 || >=26.0.0`.
- `npm start` runs json-server on http://localhost:3000 and the Angular dev server on http://localhost:4200.
- Tour: `src/styles.css` (Tailwind and daisyUI, dim), `db.json` (eight jobs), `src/app/job.ts`, `src/app/seed-jobs.ts`.
- No app code changes in this step. Part 1 on camera is `ng new` in a scratch folder plus a tour.

Try it: run `npm start`, open http://localhost:3000/jobs, then http://localhost:4200.
```
