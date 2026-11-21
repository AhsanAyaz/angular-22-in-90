# Typing budget

Lines of TypeScript plus HTML typed on camera per Part. Budget: 60 lines per Part. Markup that exists
only for styling arrives pre-written and does not count.

| Part | Typed lines | Budget |
|---|---|---|
| 2 | 53 | 60 |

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
