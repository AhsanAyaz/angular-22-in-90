# Typing budget

These are the presenter's notes for the course.

Lines of TypeScript plus HTML typed on camera per Part. Budget: 60 lines per Part. Markup that exists
only for styling arrives pre-written and does not count.

| Part | Typed lines | Budget |
|---|---|---|
| 2 | 53 | 60 |
| 3 | 55 | 60 |
| 4 | 60 | 60 |
| 5 | 51 | 60 |
| 6 | 57 | 60 |
| 7 | 59 | 60 |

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

Recording decision: the three components start from `ng generate component`, and generated skeleton lines
do not count. `StatsBar` is pasted from a snippet file, not typed: it repeats the `input.required()`
pattern that `JobCard` already teaches. `JobCard` (input, output) and `SearchBox` (model) are typed.

Commands, run from the workspace root (each creates `src/app/<name>/`):

```bash
npx ng generate component job-card --style=none --skip-tests
npx ng generate component search-box --inline-template --style=none --skip-tests
npx ng generate component stats-bar --inline-template --style=none --skip-tests
```

`job-card` keeps a separate template (`job-card.ts` plus `job-card.html`), so it takes no
`--inline-template`. `--style=none` writes no stylesheet and no `styles` property. With `--inline-style`
the generator writes `` styles: ``, `` instead, which the presenter would then delete. Generated
`job-card.ts` (Angular 22.3.0):

```ts
import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-job-card',
  templateUrl: './job-card.html',
})
export class JobCard {}
```

`job-card.html` is generated as `<p>job-card works!</p>`. The inline-template variants have
`` template: ` <p>search-box works!</p> `, `` in place of `templateUrl`. The committed files keep this key
order (`imports`, `selector`, template) and the empty `imports: []` in `SearchBox` and `StatsBar`.

Counted: non-blank lines added or changed relative to `part-3` and to the generated skeleton, per file.
Markup and code that move from `job-list.html` or `job-list.ts` into a child component unchanged count as
pasted, not typed. A moved line that is edited on the way (for example `job.company` becoming
`job().company`) counts as typed. Splitting the generated `export class X {}` to put members inside it
does not count.

| File | Typed lines |
|---|---|
| `src/app/pages/job-list/job-list.html` | 8 (`<app-stats-bar>`, `<app-search-box>`, the `<app-job-card>` element with its 4 bindings (6)) |
| `src/app/pages/job-list/job-list.ts` | 13 (3 component imports, the changed `imports` array, `query`, `filtered` body (6), `updateStatus` (2)) |
| `src/app/job-card/job-card.ts` | 8 (`input, output` added to the generated import, the `JOB_STATUSES` import, `imports: [DatePipe]`, `job`, `highlighted`, `statusChange`, `picked`, `statuses`) |
| `src/app/job-card/job-card.html` | 18 (ring and click lines (2), six moved lines edited from `job.` to `job()`, the status `<select>` block (10)) |
| `src/app/search-box/search-box.ts` | 13 (`model` added to the generated import, `template:` opening and closing backtick lines (2), the `<input>` element (9), `query`) |
| `src/app/stats-bar/stats-bar.ts` | 0 (pasted from a snippet file) |
| Total | 60 |

Pre-supplied, generated or pasted, not counted:

- Generated by `ng generate component`: the `import { Component }` line (where unedited), `@Component({`,
  `selector`, `templateUrl`, `})`, and the class shell of each component.
- `src/app/stats-bar/stats-bar.ts`: the whole file, pasted from a snippet.
- Spec files: `job-card.spec.ts` and `job-list.spec.ts` are shown, not typed.
- Moved unchanged into `job-card.html`: the `<article>` opening lines, `data-testid`, its class line, the
  `card-body`, flex and bare `<div>` wrappers, `<div class="card-actions justify-end">`, and their closing tags.
- Moved unchanged into `job-card.ts`: the `DatePipe` import and the `statusClass` map (6 lines).
- Deleted lines (the `Log` button, `logJob`, the generated `<p>... works!</p>` placeholders, the old inline
  card and stats markup) are not typed.

## Part 5

Commands, run from the workspace root (each creates `src/app/pages/<name>/`):

```bash
npx ng generate component pages/job-detail --style=none --skip-tests
npx ng generate component pages/job-add --style=none --skip-tests
```

Both keep a separate template, so neither takes `--inline-template`. The generated files match the Part 4
`job-card` skeleton: `imports: []`, `selector`, `templateUrl`, an empty class, and a
`<p>job-detail works!</p>` or `<p>job-add works!</p>` template.

Recording decision: the `JobDetail` display block arrives pre-written as a pasted snippet. It repeats
bindings that Part 2 already taught (interpolation, the `date` pipe, a class binding, `@if`). Part 5 teaches
routing, so the presenter types the routes, the `provideRouter` option, the outlet, the header links, the
card link, the `id` input, the `computed` lookup and the not-found branch. The snippet is not counted as
styling: it holds real bindings, and it is excluded only because of this decision.

The pasted snippet is:

- `src/app/pages/job-detail/job-detail.html` lines 3 to 19, from `<article class="card bg-base-200 shadow">`
  to `</article>` (17 lines). It shows company, role, location, the applied date with `date: 'mediumDate'`,
  the status badge and the notes `@if`, all read from the `found` alias.
- `src/app/pages/job-detail/job-detail.html` lines 1 and 24, the `<main class="mx-auto max-w-3xl p-6">` and
  `</main>` wrapper (2 lines, styling only).
- `src/app/pages/job-detail/job-detail.ts`: the `statusClass` map (6 lines), which the badge in the snippet
  needs. It is part of the same snippet and is a copy of the map in `job-card.ts`.

The `DatePipe` and `JobStatus` imports in `job-detail.ts` exist only for the snippet, but they are counted
as typed below.

Counted: non-blank lines added or changed relative to `part-4` and to the generated skeleton, per file. Same
rules as Part 4. Prettier reflowing `app.config.ts` onto more lines is not typed.

| File | Typed lines |
|---|---|
| `src/app/app.routes.ts` | 13 (`JobList` import, the opened `[` line, the `''` route, the two `loadComponent` routes (4 each), the `'**'` redirect, `];`) |
| `src/app/app.config.ts` | 2 (`withComponentInputBinding` added to the import, `withComponentInputBinding()` added to `provideRouter`) |
| `src/app/app.ts` | 2 (`RouterOutlet` import, the changed `imports` array) |
| `src/app/app.html` | 1 (`<router-outlet />` replaces `<app-job-list />`) |
| `src/app/header/header.ts` | 15 (router import, `imports`, `<nav>` and `</nav>` (2), the `Applications` link (8), the `Add application` link (3)) |
| `src/app/job-card/job-card.ts` | 2 (`RouterLink` import, the changed `imports` array) |
| `src/app/job-card/job-card.html` | 2 (the `<a data-testid="job-link" ...>` opening line and `</a>`) |
| `src/app/pages/job-detail/job-detail.ts` | 8 (`computed, input` added to the generated import, `DatePipe`, `RouterLink`, `JobStatus` and `SEED_JOBS` imports (4), the changed `imports` array, `id`, `job`) |
| `src/app/pages/job-detail/job-detail.html` | 5 (line 2 `@if (job(); as found) {`, line 20 `} @else {`, line 21 `<p>Application not found</p>`, line 22 `}`, line 23 the `Back to list` link) |
| `src/app/pages/job-add/job-add.html` | 1 (the `Add application` heading replaces the generated `<p>`) |
| `src/app/pages/job-add/job-add.ts` | 0 (generated, unchanged) |
| Total | 51 |

Pre-supplied, generated or pasted, not counted:

- Generated by `ng generate component`: the `import { Component }` line (where unedited), `@Component({`,
  `selector`, `templateUrl`, `})`, and the class shell of `JobDetail` and `JobAdd`.
- The `JobDetail` snippet under the recording decision above: `job-detail.html` lines 1, 3 to 19 and 24, and
  the `statusClass` map in `job-detail.ts` (25 lines in all).
- `job-card.html`: the existing `<h2 class="card-title">` and `{{ job().company }}` lines, which Prettier
  splits onto separate lines around the new link.
- Spec files: `app.routes.spec.ts`, `app.spec.ts`, `job-card.spec.ts` and `job-list.spec.ts` are shown, not
  typed.
- Deleted lines (the `JobList` import and `<app-job-list />` in `App`, the generated `<p>... works!</p>`
  placeholders) are not typed.

## Part 6

Command, run from the workspace root:

```bash
npx ng generate service jobs-api
```

It creates `src/app/jobs-api.ts` (`@Service()`, empty class) and `src/app/jobs-api.spec.ts`. No flags: `flat`
is on by default, there is no `type` suffix, and `@Service` is the default (`--injectable` would switch to
`@Injectable`).

Counted: non-blank lines added or changed relative to `part-5` and to the generated skeleton, per file. Same
rules as Parts 4 and 5.

| File | Typed lines |
|---|---|
| `src/app/jobs-api.ts` | 19 (the `HttpClient, httpResource` import, `inject` added to the generated `Service` import, the `firstValueFrom` import, the `job` import, `http`, `jobs`, `job()` (3), `add()` (5), `updateStatus()` (5)) |
| `src/app/pages/job-list/job-list.ts` | 17 (two changed imports, the `JobsApi` import, `api`, `jobs`, `saveError`, the `hasValue()` guard and changed `return jobs.filter(` in `filtered` (2), the guard and changed `for` in `counts` (2), `updateStatus` (7: the `async` signature, clearing `saveError`, `try {`, the `await`, `} catch {`, setting `saveError`, `}`)) |
| `src/app/pages/job-list/job-list.html` | 13 (the loading `@if` and its `<p>` (2), the error `@else if`, the alert `<div>`, its `<span>` and `</div>` (4), `} @else {`, the closing `}`, the `saveError()` `@if`, its alert `<div>`, `<span>`, `</div>` and `}` (5)) |
| `src/app/pages/job-detail/job-detail.ts` | 3 (the changed core import, the `JobsApi` import, `job`) |
| `src/app/pages/job-detail/job-detail.html` | 5 (`@if (job.isLoading()) {`, `<p>Loading application</p>`, `} @else if (job.error()) {`, `<p>Application not found</p>` moved up, `} @else if (job.value(); as found) {`) |
| Total | 57 |

Pre-supplied, generated or pasted, not counted:

- Generated by `ng generate service`: `@Service()`, and the class shell of `JobsApi`.
- `job-list.html`: the existing stats bar, search box, filter buttons and card grid move one level deeper
  inside the new `@else`. The editor re-indents them; no line is retyped.
- Spec files: `jobs-api.spec.ts`, `job-list.spec.ts`, `app.routes.spec.ts`, `app.spec.ts` and
  `job-card.spec.ts` are shown, not typed.
- Deleted lines (`seed-jobs.ts`, the old `jobs` signal, the old `updateStatus` body, the old `computed`
  lookup and `@else` in `JobDetail`) are not typed.

## Part 7

Recording decisions for Part 7:

1. The remaining fields repeat the same pattern. The form template has six fields with the same label,
   input and wrapper markup. The presenter types the first two fields (company, role) completely,
   including their error blocks. The other four fields arrive as a pasted snippet.
2. The initial value of the `model` signal is pasted. The object literal is plain data that mirrors
   `NewJob`, like the seed data in earlier Parts. The line that declares the signal,
   `readonly model = signal<NewJob>({`, and its closing `});` stay typed.

Everything else stays typed: the imports, the form schema with its validators, `onSubmit`, the save-error
handling, and the first two fields in the template.

Pasted line ranges:

- `src/app/pages/job-add/job-add.html` lines 31 to 71, from the `Location` `<label class="fieldset">` to the
  `Notes` `</label>` (38 non-blank lines). It holds the location input, the status `<select>` with its
  `@for` over `statuses`, the date input with its error block, and the notes `<textarea>` (decision 1).
- `src/app/pages/job-add/job-add.ts` lines 20 to 25, the six properties from `company: '',` to `notes: '',`
  inside `signal<NewJob>({ ... })` (6 lines, decision 2). This includes the `appliedOn` default,
  `formatDate(new Date(), 'yyyy-MM-dd', 'en-US')`. The `formatDate` import it needs is counted as typed.

Counted: non-blank lines added or changed relative to `part-6` and to the generated skeleton, per file. Same
rules as Parts 4 to 6. Prettier output is counted as committed.

| File | Typed lines |
|---|---|
| `src/app/pages/job-add/job-add.ts` | 31 (the `formatDate` import, `inject, signal` added to the generated import, the `@angular/forms/signals`, `Router`, `job` and `JobsApi` imports (4), the changed `imports` array, `api`, `router`, `statuses`, `saveError`, `model` (2: the declaring line and `});`), `jobForm` (6: opening, four validator calls, `});`), `onSubmit` (12: signature, `preventDefault`, `submit(` opening, clearing `saveError`, `try {`, the `add` await, the navigation await, `} catch {`, setting `saveError`, `}`, `});`, `}`)) |
| `src/app/pages/job-add/job-add.html` | 28 (the `saveError()` `@if`, its alert `<div>`, `<span>`, `</div>` and `}` (5), the `<form>` opening line, the company field (9: `<label>`, legend `<span>`, `<input>`, the `@if`, the `@for`, the error `<span>`, two `}`, `</label>`), the role field (9, same lines), the submit button (3), `</form>`) |
| Total | 59 |

Cross-check: the two files have 107 non-blank added lines relative to `part-6`. Subtract the 38 + 6 pasted
lines, the 2 lines of the `<main>` wrapper and the 2 lines of the split class shell: 59.

Pre-supplied, generated or pasted, not counted:

- Generated by `ng generate component` in Part 5: `@Component({`, `selector`, `templateUrl`, `})`, and the
  class shell of `JobAdd`.
- The two pasted ranges under the decisions above.
- `job-add.html` lines 3 and 77, the `<main class="mx-auto max-w-3xl px-6 pb-6">` and `</main>` wrapper
  (styling only). The `Add application` heading on line 1 is unchanged from Part 5.
- Spec files: `job-add.spec.ts` is shown, not typed. The one-line `GET /jobs` flushes added to
  `app.routes.spec.ts` and `app.spec.ts` are spec changes and are not typed.
- Deleted lines: none in `job-add.html`. The generated `imports: []` is replaced by the counted
  `imports: [FormField]`.
