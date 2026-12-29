# Angular 22 Crash Course (2027): Build a Full Zoneless App in 3 Hours

[![Watch the Angular 22 Crash Course on YouTube](https://img.shields.io/badge/YouTube-Watch%20Full%203--Hour%20Course-FF0000?style=for-the-badge&logo=youtube&logoColor=white)](https://youtu.be/AyGfv_mWKZQ)
[![Angular 22.3](https://img.shields.io/badge/Angular-22.3%20Zoneless-DD0031?style=for-the-badge&logo=angular&logoColor=white)](https://angular.dev)
[![TypeScript 6](https://img.shields.io/badge/TypeScript-6.0-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS v4](https://img.shields.io/badge/Tailwind%20CSS-v4%20%2B%20daisyUI%20v5-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Vitest 5 & Playwright](https://img.shields.io/badge/Tests-Vitest%205%20%2B%20Playwright-6E9F18?style=for-the-badge&logo=vitest&logoColor=white)](https://vitest.dev)

Official source code and step-by-step Git checkpoints for the **[Angular 22 Crash Course (2027) | Build a Full Zoneless App in 3 Hours](https://youtu.be/AyGfv_mWKZQ)** by **Code with Ahsan**.

[![Angular 22 Crash Course (2027) - Watch on YouTube](https://i.ytimg.com/vi/AyGfv_mWKZQ/maxresdefault.jpg)](https://youtu.be/AyGfv_mWKZQ)

> **Watch the full 3-hour tutorial on YouTube:** https://youtu.be/AyGfv_mWKZQ
> **Free Angular 22 Cheat Sheet:** https://blog.codewithahsan.dev/angular-22-in-2027-cheat-sheet/

---

## Why This Angular 22 Tutorial?

Modern Angular in 2027 looks completely different from older tutorials. This hands-on crash course is built for working developers (coming from JavaScript, React, Java, C#, or legacy Angular) who want to learn **production Angular 22 architecture** fast:

- **No `NgModules`** (100% standalone components by default)
- **No `Zone.js`** (native zoneless change detection)
- **No `*ngIf` / `*ngFor`** (built-in control flow: `@if`, `@for`, `@empty`)
- **No `BehaviorSubject` boilerplate** (reactive state with `signal()`, `computed()`, `input()`, `output()`, `model()`)
- **Modern data fetching & forms** (`@Service()`, `httpResource()`, `HttpClient`, and **Angular Signal Forms**)
- **Modern testing stack** (unit tests with **Vitest 5** and end-to-end tests with **Playwright**)

---

## What You Will Build: Job Tracker

During the video, you build **Job Tracker**, a complete Angular 22 CRUD application backed by a local REST API (`json-server` + `db.json`):

- Dashboard listing all job applications with live status counts
- Signal-powered status filtering, search bar, and highlighted cards
- Lazy-loaded detail pages using `withComponentInputBinding()`
- One-click application status updates persisted to the REST API
- Add Application form built with **Angular Signal Forms** and validation
- Styled cleanly with **Tailwind CSS v4** and **daisyUI v5**

### Tech Stack

| Layer | Technology |
|---|---|
| Framework | Angular `22.3` (Zoneless, Standalone Components) |
| Reactivity & State | Angular Signals (`signal`, `computed`, `input`, `output`, `model`) |
| Forms & Data | Angular Signal Forms, `httpResource()`, `HttpClient`, `@Service()` |
| Styling | Tailwind CSS `v4.1` + daisyUI `v5.8` |
| Language | TypeScript `6.0` |
| Mock REST API | `json-server` (`db.json` on `http://localhost:3000`) |
| Unit & E2E Testing | Vitest `5.0` + Playwright |

---

## Video Chapters, Timestamps & Git Checkpoints

Every coding Part in the YouTube course ends with a matching Git tag (`part-1` through `part-7`) holding the finished code for that Part. Click any timestamp to jump directly to that section in the video:

| Timestamp | Video Chapter | Git Tag | What You Build |
|---|---|---|---|
| [00:00](https://youtu.be/AyGfv_mWKZQ?t=0) | Intro: Modern Angular 22 in 2027 | `start` | Why modern Angular 22 is different |
| [01:20](https://youtu.be/AyGfv_mWKZQ?t=80) | Job Tracker App Demo & Setup Overview | `start` | Tour of the finished app and repo workflow |
| [05:15](https://youtu.be/AyGfv_mWKZQ?t=315) | Part 1: Setup & Zoneless Angular 22 | `part-1` | Fresh Angular 22.3 zoneless scaffold with Tailwind CSS v4, daisyUI v5, and `json-server` |
| [13:02](https://youtu.be/AyGfv_mWKZQ?t=782) | Part 2: Components, Templates & Binding | `part-2` | Rendering the job applications list from seed data with `@for` / `@if` / `@empty` |
| [38:57](https://youtu.be/AyGfv_mWKZQ?t=2337) | Legacy Angular Syntax Note (`*ngFor`, `*ngIf`) | `part-2` | Recognizing older template syntax in existing codebases |
| [39:47](https://youtu.be/AyGfv_mWKZQ?t=2387) | Part 3: Angular Signals Deep Dive | `part-3` | Mental model for `signal()`, `computed()`, and reactive graphs |
| [55:09](https://youtu.be/AyGfv_mWKZQ?t=3309) | Part 3 (Live Coding): Signals in Job Tracker | `part-3` | Status filters, per-status counts, and highlighted card state |
| [1:08:18](https://youtu.be/AyGfv_mWKZQ?t=4098) | Part 4: Component Communication (`input()`, `output()`, `model()`) | `part-4` | Extracting reusable Job Card, Search Box, and Stats Bar components |
| [1:43:45](https://youtu.be/AyGfv_mWKZQ?t=6225) | Part 5: Routing, Lazy Loading & Detail Pages | `part-5` | Lazy-loaded job detail and add pages with route input binding |
| [2:09:02](https://youtu.be/AyGfv_mWKZQ?t=7742) | Part 6: Services, `@Service()`, `HttpClient` & `httpResource()` | `part-6` | Loading and updating applications against the REST API |
| [2:42:44](https://youtu.be/AyGfv_mWKZQ?t=9764) | Part 7: Signal Forms, Validation & Course Wrap-Up | `part-7` | Add Application form built with Angular Signal Forms and validation |
| [3:06:38](https://youtu.be/AyGfv_mWKZQ?t=11198) | Outro: Mastering Angular Signals & Next Video (Angular + AI) | `main` | Where to go next (Angular Signals deep dive + Angular MCP & Agent Skills) |

---

## Prerequisites

- **Node.js** `^22.22.3 || ^24.15.0 || >=26.0.0` (required by Angular 22.3). Verify with `node --version`.
- **npm** (included with Node.js).
- **Git**.
- A code editor (VS Code or your preferred IDE).

---

## Getting Started (Code Along From Scratch)

```bash
git clone https://github.com/AhsanAyaz/angular-22-in-90.git
cd angular-22-in-90
git switch start
npm install
npm start
```

`npm start` launches both servers in one terminal:
- **Mock REST API (`json-server`):** http://localhost:3000
- **Angular 22 Dev Server:** http://localhost:4200

Open http://localhost:4200 in your browser. Press `Ctrl+C` to stop both servers.

- Use the **`start`** branch to follow along from scratch with the video.
- Stay on the **`main`** branch if you want to explore or run the finished app right away.

---

## Catching Up or Jumping to Any Part

If you fall behind, want to skip ahead, or something breaks, you have two ways to sync your `src/` folder cleanly:

### Option 1: Restore a Checkpoint with Git
Run this from the repository root on your own branch (replace `3` with any Part number `1` to `7`):

```bash
git restore --source=part-3 -- src
```

This replaces `src/` with the finished state of Part 3 while keeping you on your branch with `snippets/` intact. Commit your changes first if you want to keep them. Any extra files you created under `src/` that are not in that Part stay untouched.

To inspect a finished Part read-only, `git checkout part-3` also works (note that tag checkouts do not include `.video-steps/` or `snippets/`, so switch back to your branch before continuing).

### Option 2: Use an AI Coding Agent (`run step N`)
You can ask an AI coding agent inside this repo to **"run step N"** (works in **Claude Code**, **Gemini CLI**, and **Antigravity**; in Gemini CLI you can also run `/run-step N`). Step definitions live in `.video-steps/`:
- Step 1 verifies your local setup.
- Steps 2 to 7 apply the exact code for Parts 2 to 7 in order, listing modified files for confirmation before replacing them.

### Copy-Paste Snippets
Any larger template or data blocks pasted during the video live in `snippets/`. See [`snippets/README.md`](./snippets/README.md) for where each snippet goes.

---

## Running Unit & End-to-End Tests

### Unit Tests (Vitest 5)

```bash
npm test
```

Runs unit tests with Vitest in watch mode (press `q` to quit). Unit tests live on `main` and in the `part-2` through `part-7` tags. On the `start` branch before Part 2, `npm test` reporting `"No tests found"` is expected.

### End-to-End Tests (Playwright)

First-time browser install:

```bash
npx playwright install chromium
```

Stop any running `npm start` first (Playwright starts the app on ports `3000` and `4200`), then run on `main` or after Part 7:

```bash
npm run e2e
```

Playwright launches the app, walks through the full Job Tracker user flow in Chromium, and restores `db.json` afterward.

---

## Go Deeper: Angular 22 Resources

- **Free Angular 22 (2027) Cheat Sheet:** https://blog.codewithahsan.dev/angular-22-in-2027-cheat-sheet/
- **Book: *Mastering Angular Signals* (Updated for Angular 22):** Deep dive on Signals, `linkedSignal`, `httpResource`, Signal Forms, zoneless performance, testing, and migrating legacy RxJS codebases (one runnable app per chapter + free updates for every Angular release): https://leanpub.com/mastering-angular-signals
- **YouTube Channel:** https://www.youtube.com/@CodeWithAhsan
- **Engineering Articles & Guides:** https://blog.codewithahsan.dev

If this crash course helped you ship with Angular 22, consider starring this repo and subscribing on YouTube!
