# Step 2: Components and templates

**Deck mapping:** Part 2, "Components and templates". Demo slide: "Demo: header and job list".

**Goal:** Render the eight seed jobs as cards: a `Header` component, a `JobList` page, interpolation, bindings, `@for`, `@if` and the `date` pipe.

**Ends at:** the tag `part-2` for everything under `src/`.

## Starts from
This step expects the `start` branch, the end of Part 1. Check these files before writing anything. Reading files is enough, no git.
- Must exist: `src/app/app.ts`
- Must exist: `src/app/app.html`
- Must not exist yet: `src/app/pages/job-list/job-list.ts`

If a "Must exist" line fails, this is not the course repository on the `start` branch: say so and stop. If the "Must not exist yet" file exists, the tree is already at or past step 2: say so and ask before overwriting.

## On camera
For the human only. Never write this section to a file and never run its commands.

- Typed by hand: `header.ts`, `app.ts`, `app.html`, `job-list.ts`, and the bindings inside `job-list.html`.
- Pasted: the card shell `snippets/part-2-job-list-shell.html` into `job-list.html`.
- Already on `start`: `src/app/job.ts` and `src/app/seed-jobs.ts`. They are listed below with the same contents, so writing them again changes nothing.
- Shown, not typed: the spec files.

## FILE: src/app/app.html
```html
<app-header />
<app-job-list />
```

## FILE: src/app/app.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('renders the header and the job list', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toContain('Job Tracker');
    expect(element.querySelector('app-job-list')).not.toBeNull();
  });
});
```

## FILE: src/app/app.ts
```ts
import { Component } from '@angular/core';
import { Header } from './header/header';
import { JobList } from './pages/job-list/job-list';

@Component({
  imports: [Header, JobList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
```

## FILE: src/app/header/header.ts
```ts
import { Component } from '@angular/core';

@Component({
  selector: 'app-header',
  template: `
    <header class="navbar bg-base-200 px-6 shadow">
      <h1 class="text-xl font-bold">Job Tracker</h1>
    </header>
  `,
})
export class Header {}
```

## FILE: src/app/job.ts
```ts
export const API_URL = 'http://localhost:3000';
export const JOB_STATUSES = ['applied', 'interview', 'offer', 'rejected'] as const;
export type JobStatus = (typeof JOB_STATUSES)[number];
export type StatusFilter = JobStatus | 'all';
export interface Job {
  id: string;
  company: string;
  role: string;
  location: string;
  status: JobStatus;
  appliedOn: string; // ISO date, for example '2026-11-02'
  notes: string;
}
export type NewJob = Omit<Job, 'id'>;
```

## FILE: src/app/pages/job-list/job-list.html
```html
<main class="mx-auto max-w-3xl p-6">
  <div class="grid gap-4">
    @for (job of jobs; track job.id) {
      <article data-testid="job-card" class="card bg-base-200 shadow">
        <div class="card-body">
          <div class="flex items-start justify-between gap-4">
            <div>
              <h2 class="card-title">{{ job.company }}</h2>
              <p>{{ job.role }}</p>
              <p class="text-sm opacity-70">
                {{ job.location }}, applied {{ job.appliedOn | date: 'mediumDate' }}
              </p>
            </div>
            <span class="badge" [class]="statusClass[job.status]">{{ job.status }}</span>
          </div>
          @if (job.notes) {
            <p class="text-sm italic">{{ job.notes }}</p>
          }
          <div class="card-actions justify-end">
            <button type="button" class="btn btn-sm btn-ghost" (click)="logJob(job)">Log</button>
          </div>
        </div>
      </article>
    } @empty {
      <p class="text-center opacity-70">No applications yet</p>
    }
  </div>
</main>
```

## FILE: src/app/pages/job-list/job-list.spec.ts
```ts
import { formatDate } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { SEED_JOBS } from '../../seed-jobs';
import { JobList } from './job-list';

describe('JobList', () => {
  function cards(element: HTMLElement) {
    return element.querySelectorAll<HTMLElement>('[data-testid="job-card"]');
  }

  it('renders one card per job', () => {
    const fixture = TestBed.createComponent(JobList);
    fixture.detectChanges();

    expect(cards(fixture.nativeElement).length).toBe(8);
  });

  it('shows company, role and formatted date', () => {
    const fixture = TestBed.createComponent(JobList);
    fixture.detectChanges();

    const first = SEED_JOBS[0];
    const text = cards(fixture.nativeElement)[0].textContent;
    expect(text).toContain(first.company);
    expect(text).toContain(first.role);
    expect(text).toContain(formatDate(first.appliedOn, 'mediumDate', 'en-US'));
  });

  it('shows the empty message when there are no jobs', () => {
    const fixture = TestBed.createComponent(JobList);
    fixture.componentInstance.jobs = [];
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No applications yet');
  });

  it('logs the job when Log is clicked', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const fixture = TestBed.createComponent(JobList);
    fixture.detectChanges();

    cards(fixture.nativeElement)[0].querySelector('button')!.click();

    expect(log).toHaveBeenCalledWith(SEED_JOBS[0]);
    log.mockRestore();
  });
});
```

## FILE: src/app/pages/job-list/job-list.ts
```ts
import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { Job, JobStatus } from '../../job';
import { SEED_JOBS } from '../../seed-jobs';

@Component({
  selector: 'app-job-list',
  imports: [DatePipe],
  templateUrl: './job-list.html',
})
export class JobList {
  jobs: Job[] = SEED_JOBS;

  protected readonly statusClass: Record<JobStatus, string> = {
    applied: 'badge-info',
    interview: 'badge-warning',
    offer: 'badge-success',
    rejected: 'badge-error',
  };

  logJob(job: Job) {
    console.log(job);
  }
}
```

## FILE: src/app/seed-jobs.ts
```ts
import { Job } from './job';

export const SEED_JOBS: Job[] = [
  {
    id: '1',
    company: 'Northwind Robotics',
    role: 'Frontend Engineer',
    location: 'Remote',
    status: 'applied',
    appliedOn: '2026-11-02',
    notes: 'Referred by a former teammate.',
  },
  {
    id: '2',
    company: 'Bluefern Analytics',
    role: 'Angular Developer',
    location: 'Berlin, Germany',
    status: 'interview',
    appliedOn: '2026-10-21',
    notes: 'Technical round on Thursday, review signals and forms.',
  },
  {
    id: '3',
    company: 'Lumen Harbor',
    role: 'Senior Frontend Engineer',
    location: 'Toronto, Canada',
    status: 'offer',
    appliedOn: '2026-10-05',
    notes: 'Offer received, decision due next Friday.',
  },
  {
    id: '4',
    company: 'Quillstone Labs',
    role: 'UI Engineer',
    location: 'Remote',
    status: 'rejected',
    appliedOn: '2026-09-28',
    notes: 'Position filled internally.',
  },
  {
    id: '5',
    company: 'Larkspur Health Tech',
    role: 'Full Stack Developer',
    location: 'Austin, USA',
    status: 'interview',
    appliedOn: '2026-10-30',
    notes: 'Recruiter screen went well, system design next.',
  },
  {
    id: '6',
    company: 'Mossbyte Games',
    role: 'Web Platform Engineer',
    location: 'Lisbon, Portugal',
    status: 'applied',
    appliedOn: '2026-11-09',
    notes: '',
  },
  {
    id: '7',
    company: 'Glassbrook Finance',
    role: 'Frontend Architect',
    location: 'London, UK',
    status: 'applied',
    appliedOn: '2026-11-12',
    notes: 'Ask about the design system team.',
  },
  {
    id: '8',
    company: 'Saffron Grid',
    role: 'Software Engineer, Frontend',
    location: 'Dubai, UAE',
    status: 'rejected',
    appliedOn: '2026-10-14',
    notes: 'Wanted more React experience.',
  },
];
```

## Explanation (write verbatim to STEP-2-EXPLAINED.md)
```md
# Step 2: Components and templates (end of Part 2)

- New: `Header` (inline template) and `JobList` (`job-list.ts` plus `job-list.html`). `App` shows both.
- One card uses `{{ }}` interpolation, a `[class]` binding and a `(click)` event binding.
- `@for (job of jobs; track job.id)` with `@empty`, `@if (job.notes)`, and the `date` pipe.
- `jobs` is a plain array property. Part 3 turns it into a signal.

Try it: eight cards render. Open DevTools and click Log on a card.
```
