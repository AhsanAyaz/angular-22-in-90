# Typing budget

Lines of TypeScript plus HTML typed on camera per Part. Budget: 60 lines per Part. Markup that exists
only for styling arrives pre-written and does not count.

| Part | Typed lines | Budget |
|---|---|---|
| 2 | 53 | 60 |
| 3 | 55 | 60 |
| 4 | 81 (over budget by 21) | 60 |

## Part 2

Counted: non-blank lines a presenter types, per file.

| File | Typed lines |
|---|---|
| `src/app/pages/job-list/job-list.html` | 16 |
| `src/app/pages/job-list/job-list.ts` | 21 |
| `src/app/header/header.ts` | 10 |
| `src/app/app.ts` | 4 (two imports, the `imports` array, `export class App {}`) |
| `src/app/app.html` | 2 (generated placeholder deleted, not typed) |
| Total | 53 |

Pre-supplied, not counted:

- `src/app/job.ts` and `src/app/seed-jobs.ts` (whole files).
- Spec files: `job-list.spec.ts` and `app.spec.ts` are shown, not typed.
- Styling-only lines in `job-list.html` (12 lines): `<main class="mx-auto max-w-3xl p-6">`,
  `<div class="grid gap-4">`, `<div class="card-body">`, `<div class="flex items-start justify-between gap-4">`,
  the bare `<div>` around company, role and date, `<div class="card-actions justify-end">`, and the six
  closing tags of those wrappers. The presenter types the bindings and content inside them.
- Class attributes on typed elements are typed together with the element and count as part of its line.

## Part 3

Counted: non-blank lines added or changed relative to `part-2`, per file.

| File | Typed lines |
|---|---|
| `src/app/pages/job-list/job-list.ts` | 28 (two changed imports, `FILTER_KEY`, `FILTERS`, `savedFilter` (4), `jobs`, `filter`, `filtered` (4), `counts` (7), `highlightedId` (4), the `effect`, `filters`, `statuses`) |
| `src/app/pages/job-list/job-list.html` | 27 (stats loop (4), filter buttons (11), the `@for` over `filtered()`, the card `<article>` with ring and click (6), the empty-state `@if`/`@else` (5)) |
| Total | 55 |

Pre-supplied, not counted:

- Spec file: `job-list.spec.ts` is shown, not typed.
- Styling-only lines in `job-list.html` (6 lines): `<div class="stats mb-4 w-full bg-base-200 shadow">`,
  `<div class="stat">`, `<div class="mb-4 flex flex-wrap gap-2">`, and their three closing tags.

## Part 4

Counted: non-blank lines added or changed relative to `part-3`, per file. Markup and code that only move
from `job-list.html` or `job-list.ts` into a child component, unchanged, count as pasted, not typed. A moved
line that is edited on the way (for example `job.company` becoming `job().company`) counts as typed.

| File | Typed lines |
|---|---|
| `src/app/pages/job-list/job-list.html` | 8 (`<app-stats-bar>`, `<app-search-box>`, the `<app-job-card>` element with its 4 bindings (6)) |
| `src/app/pages/job-list/job-list.ts` | 13 (3 component imports, the changed `imports` array, `query`, `filtered` body (6), `updateStatus` (2)) |
| `src/app/job-card/job-card.ts` | 14 (2 imports, `@Component` block (5), `export class`, `job`, `highlighted`, `statusChange`, `picked`, `statuses`, closing brace) |
| `src/app/job-card/job-card.html` | 18 (ring and click lines (2), six moved lines edited from `job.` to `job()`, the status `<select>` block (10)) |
| `src/app/search-box/search-box.ts` | 18 (whole file) |
| `src/app/stats-bar/stats-bar.ts` | 10 (2 imports, `@Component` block and template backticks (6), `counts`, closing brace) |
| Total | 81 |

Pre-supplied or pasted, not counted:

- Spec files: `job-card.spec.ts` and `job-list.spec.ts` are shown, not typed.
- Moved unchanged into `job-card.html`: the `<article>` opening lines, `data-testid`, its class line, the
  `card-body`, flex and bare `<div>` wrappers, `<div class="card-actions justify-end">`, and their closing tags.
- Moved unchanged into `job-card.ts`: the `DatePipe` import and the `statusClass` map (6 lines).
- Moved unchanged into `stats-bar.ts`: the whole stats markup (the `stat-value` line is wrapped by Prettier)
  and the `statuses` field.
- Deleted lines (the `Log` button, `logJob`, the old inline card and stats markup) are not typed.

Over budget: 81 typed lines against 60. No required behavior was cut. The three component skeletons
(`import { Component }`, the `@Component` block, `export class X {}`) account for about 21 lines. Generating
them with `ng generate component <name> --inline-template --inline-style --skip-tests` (verified with
`--dry-run`: it creates only `<name>.ts`) would bring the typed count to about 60, at the cost of deleting
the generated placeholder template and empty `styles` on camera. This is a decision for the controller.

