# Step 5: Routing

**Deck mapping:** Part 5, "Routing". Demo slide: "Demo: three pages, lazy loaded".

**Goal:** Add routes with two lazy pages, a detail page that reads the `:id` as an input, and header and card links.

**Ends at:** the tag `part-5` for everything under `src/`.

## Starts from
This step expects the end of Part 4. Check these files before writing anything. Reading files is enough, no git.
- Must exist: `src/app/job-card/job-card.ts`
- Must exist: `src/app/search-box/search-box.ts`
- Must exist: `src/app/stats-bar/stats-bar.ts`
- Must not exist yet: `src/app/pages/job-detail/job-detail.ts`

If a "Must exist" line fails, earlier steps are missing: apply steps 2 to 4, in order, first, as RUNNER.md says, then this step. If the "Must not exist yet" file exists, the tree is already at or past step 5: say so and ask before overwriting.

## On camera
For the human only. Never write this section to a file and never run its commands.

- Run on camera: `npx ng generate component pages/job-detail --style=none --skip-tests` and `npx ng generate component pages/job-add --style=none --skip-tests`. The files below already contain the result, so do not run these commands.
- Typed by hand: the routes, `withComponentInputBinding()`, the outlet, the links, the `id` input and the lookup.
- Pasted: `snippets/part-5-job-detail.html` into `job-detail.html` and `snippets/part-5-job-detail-status-class.ts` into `job-detail.ts`.
- Shown, not typed: the spec files.

## FILE: src/app/app.config.ts
```ts
import { ApplicationConfig, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter, withComponentInputBinding } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes, withComponentInputBinding()),
  ],
};
```

## FILE: src/app/app.html
```html
<app-header />
<router-outlet />
```

## FILE: src/app/app.routes.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from './app.config';
import { SEED_JOBS } from './seed-jobs';

describe('routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });

  it('navigating to /jobs/2 shows that job', async () => {
    const harness = await RouterTestingHarness.create('/jobs/2');

    const job = SEED_JOBS.find((job) => job.id === '2')!;
    expect(harness.routeNativeElement?.textContent).toContain(job.company);
  });

  it('navigating to /jobs/999 shows not found', async () => {
    const harness = await RouterTestingHarness.create('/jobs/999');

    const element = harness.routeNativeElement!;
    expect(element.textContent).toContain('Application not found');
    const back = element.querySelector('a[href="/"]');
    expect(back?.textContent).toContain('Back to list');
  });

  it('navigating to /jobs/new shows the add page', async () => {
    const harness = await RouterTestingHarness.create('/jobs/new');

    expect(harness.routeNativeElement?.textContent).toContain('Add application');
  });

  it('unknown paths go to the list', async () => {
    await RouterTestingHarness.create('/nope');

    expect(TestBed.inject(Router).url).toBe('/');
  });
});
```

## FILE: src/app/app.routes.ts
```ts
import { Routes } from '@angular/router';
import { JobList } from './pages/job-list/job-list';

export const routes: Routes = [
  { path: '', component: JobList },
  {
    path: 'jobs/new',
    loadComponent: () => import('./pages/job-add/job-add').then((m) => m.JobAdd),
  },
  {
    path: 'jobs/:id',
    loadComponent: () => import('./pages/job-detail/job-detail').then((m) => m.JobDetail),
  },
  { path: '**', redirectTo: '' },
];
```

## FILE: src/app/app.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });

  it('renders the header and the job list at /', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toContain('Job Tracker');
    expect(element.querySelector('app-job-list')).not.toBeNull();
  });

  it('marks only the active header link', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/jobs/new');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    const list = element.querySelector('header a[href="/"]')!;
    const add = element.querySelector('header a[href="/jobs/new"]')!;
    expect(add.classList).toContain('btn-primary');
    expect(list.classList).not.toContain('btn-primary');
    expect(element.querySelector('app-job-add')).not.toBeNull();
  });
});
```

## FILE: src/app/app.ts
```ts
import { Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Header } from './header/header';

@Component({
  imports: [Header, RouterOutlet],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
```

## FILE: src/app/header/header.ts
```ts
import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  template: `
    <header class="navbar bg-base-200 px-6 shadow">
      <h1 class="text-xl font-bold">Job Tracker</h1>
      <nav class="ml-auto flex gap-2">
        <a
          class="btn btn-ghost"
          routerLink="/"
          routerLinkActive="btn-primary"
          [routerLinkActiveOptions]="{ exact: true }"
        >
          Applications
        </a>
        <a class="btn btn-ghost" routerLink="/jobs/new" routerLinkActive="btn-primary">
          Add application
        </a>
      </nav>
    </header>
  `,
})
export class Header {}
```

## FILE: src/app/job-card/job-card.html
```html
<article
  data-testid="job-card"
  class="card cursor-pointer bg-base-200 shadow ring-primary"
  [class.ring-2]="highlighted()"
  (click)="picked.emit()"
>
  <div class="card-body">
    <div class="flex items-start justify-between gap-4">
      <div>
        <h2 class="card-title">
          <a data-testid="job-link" class="link link-hover" [routerLink]="['/jobs', job().id]">
            {{ job().company }}
          </a>
        </h2>
        <p>{{ job().role }}</p>
        <p class="text-sm opacity-70">
          {{ job().location }}, applied {{ job().appliedOn | date: 'mediumDate' }}
        </p>
      </div>
      <span class="badge" [class]="statusClass[job().status]">{{ job().status }}</span>
    </div>
    @if (job().notes) {
      <p class="text-sm italic">{{ job().notes }}</p>
    }
    <div class="card-actions justify-end">
      <select
        #select
        data-testid="status-select"
        class="select select-sm w-auto"
        (change)="statusChange.emit(statuses[select.selectedIndex])"
      >
        @for (status of statuses; track status) {
          <option [value]="status" [selected]="status === job().status">{{ status }}</option>
        }
      </select>
    </div>
  </div>
</article>
```

## FILE: src/app/job-card/job-card.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { JobStatus } from '../job';
import { SEED_JOBS } from '../seed-jobs';
import { JobCard } from './job-card';

describe('JobCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('emits the new status', () => {
    const fixture = TestBed.createComponent(JobCard);
    fixture.componentRef.setInput('job', { ...SEED_JOBS[0], status: 'applied' });
    fixture.detectChanges();

    const emitted: JobStatus[] = [];
    fixture.componentInstance.statusChange.subscribe((status) => emitted.push(status));

    const select = fixture.nativeElement.querySelector(
      '[data-testid="status-select"]',
    ) as HTMLSelectElement;
    expect(select.value).toBe('applied');
    select.value = 'offer';
    select.dispatchEvent(new Event('change'));

    expect(emitted).toEqual(['offer']);
  });

  it('links the company name to the detail page', () => {
    const fixture = TestBed.createComponent(JobCard);
    fixture.componentRef.setInput('job', SEED_JOBS[1]);
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector(
      '[data-testid="job-link"]',
    ) as HTMLAnchorElement;
    expect(link.textContent).toContain(SEED_JOBS[1].company);
    expect(link.getAttribute('href')).toBe(`/jobs/${SEED_JOBS[1].id}`);
  });
});
```

## FILE: src/app/job-card/job-card.ts
```ts
import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { JOB_STATUSES, Job, JobStatus } from '../job';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-job-card',
  templateUrl: './job-card.html',
})
export class JobCard {
  readonly job = input.required<Job>();
  readonly highlighted = input(false);
  readonly statusChange = output<JobStatus>();
  readonly picked = output<void>();

  protected readonly statuses = JOB_STATUSES;

  protected readonly statusClass: Record<JobStatus, string> = {
    applied: 'badge-info',
    interview: 'badge-warning',
    offer: 'badge-success',
    rejected: 'badge-error',
  };
}
```

## FILE: src/app/pages/job-add/job-add.html
```html
<h2 class="mx-auto max-w-3xl p-6 text-2xl font-bold">Add application</h2>
```

## FILE: src/app/pages/job-add/job-add.ts
```ts
import { Component } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-job-add',
  templateUrl: './job-add.html',
})
export class JobAdd {}
```

## FILE: src/app/pages/job-detail/job-detail.html
```html
<main class="mx-auto max-w-3xl p-6">
  @if (job(); as found) {
    <article class="card bg-base-200 shadow">
      <div class="card-body">
        <div class="flex items-start justify-between gap-4">
          <div>
            <h2 class="card-title">{{ found.company }}</h2>
            <p>{{ found.role }}</p>
            <p class="text-sm opacity-70">
              {{ found.location }}, applied {{ found.appliedOn | date: 'mediumDate' }}
            </p>
          </div>
          <span class="badge" [class]="statusClass[found.status]">{{ found.status }}</span>
        </div>
        @if (found.notes) {
          <p class="text-sm italic">{{ found.notes }}</p>
        }
      </div>
    </article>
  } @else {
    <p>Application not found</p>
  }
  <a class="btn mt-4" routerLink="/">Back to list</a>
</main>
```

## FILE: src/app/pages/job-detail/job-detail.ts
```ts
import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { JobStatus } from '../../job';
import { SEED_JOBS } from '../../seed-jobs';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-job-detail',
  templateUrl: './job-detail.html',
})
export class JobDetail {
  readonly id = input.required<string>();
  readonly job = computed(() => SEED_JOBS.find((job) => job.id === this.id()));

  protected readonly statusClass: Record<JobStatus, string> = {
    applied: 'badge-info',
    interview: 'badge-warning',
    offer: 'badge-success',
    rejected: 'badge-error',
  };
}
```

## FILE: src/app/pages/job-list/job-list.spec.ts
```ts
import { formatDate } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { JOB_STATUSES } from '../../job';
import { SEED_JOBS } from '../../seed-jobs';
import { JobList } from './job-list';

describe('JobList', () => {
  function cards(element: HTMLElement) {
    return element.querySelectorAll<HTMLElement>('[data-testid="job-card"]');
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  afterEach(() => {
    localStorage.clear();
  });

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
    fixture.componentInstance.jobs.set([]);
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No applications yet');
  });

  it('filters by status', () => {
    const list = TestBed.createComponent(JobList).componentInstance;
    list.filter.set('interview');

    const filtered = list.filtered();
    expect(filtered.length).toBe(SEED_JOBS.filter((job) => job.status === 'interview').length);
    expect(filtered.every((job) => job.status === 'interview')).toBe(true);
  });

  it('counts each status', () => {
    const list = TestBed.createComponent(JobList).componentInstance;

    const expected = Object.fromEntries(
      JOB_STATUSES.map((status) => [status, SEED_JOBS.filter((job) => job.status === status).length]),
    );
    expect(list.counts()).toEqual(expected);
  });

  it('saves the filter', () => {
    const list = TestBed.createComponent(JobList).componentInstance;
    list.filter.set('offer');
    TestBed.tick();

    expect(localStorage.getItem('job-tracker.filter')).toBe('offer');
  });

  it('restores a saved filter', () => {
    localStorage.setItem('job-tracker.filter', 'rejected');
    const list = TestBed.createComponent(JobList).componentInstance;

    expect(list.filter()).toBe('rejected');
  });

  it('ignores an invalid saved filter', () => {
    localStorage.setItem('job-tracker.filter', 'banana');
    const list = TestBed.createComponent(JobList).componentInstance;

    expect(list.filter()).toBe('all');
  });

  it('clears the highlight when the filter changes', () => {
    const list = TestBed.createComponent(JobList).componentInstance;
    list.highlightedId.set('1');
    list.filter.set('applied');

    expect(list.highlightedId()).toBeNull();
  });

  it('shows the empty message when the filter matches nothing', () => {
    const fixture = TestBed.createComponent(JobList);
    fixture.componentInstance.jobs.set([]);
    fixture.componentInstance.filter.set('offer');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No applications');
  });

  it('says no application matches the filter when jobs exist', () => {
    const fixture = TestBed.createComponent(JobList);
    fixture.componentInstance.jobs.set([{ ...SEED_JOBS[0], status: 'applied' }]);
    fixture.componentInstance.filter.set('offer');
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No applications match this filter');
  });

  it('search narrows the list', () => {
    const list = TestBed.createComponent(JobList).componentInstance;
    const company = SEED_JOBS[0].company;
    list.query.set(company.toUpperCase());

    const filtered = list.filtered();
    expect(filtered.length).toBe(SEED_JOBS.filter((job) => job.company === company).length);
    expect(filtered.every((job) => job.company === company)).toBe(true);
  });

  it('updateStatus changes one job', () => {
    const list = TestBed.createComponent(JobList).componentInstance;
    const target = SEED_JOBS.find((job) => job.status !== 'rejected')!;
    const rejectedBefore = list.counts().rejected;

    list.updateStatus(target.id, 'rejected');

    for (const job of list.jobs()) {
      const seed = SEED_JOBS.find((s) => s.id === job.id)!;
      expect(job.status).toBe(job.id === target.id ? 'rejected' : seed.status);
    }
    expect(list.counts().rejected).toBe(rejectedBefore + 1);
    expect(target.status).not.toBe('rejected');
  });

  it('highlights the clicked card', () => {
    const fixture = TestBed.createComponent(JobList);
    fixture.detectChanges();

    cards(fixture.nativeElement)[1].click();
    fixture.detectChanges();

    expect(fixture.componentInstance.highlightedId()).toBe(SEED_JOBS[1].id);
    expect(cards(fixture.nativeElement)[1].classList).toContain('ring-2');
  });
});
```

## Explanation (write verbatim to STEP-5-EXPLAINED.md)
```md
# Step 5: Routing (end of Part 5)

- `app.routes.ts`: `''` shows `JobList`. `jobs/new` and `jobs/:id` use `loadComponent`, so they load lazily.
- `withComponentInputBinding()` passes the `:id` route parameter to the `id` input of `JobDetail`.
- `<router-outlet />` in `App`, `routerLink` and `routerLinkActive` in `Header` and `JobCard`.
- `JobDetail` still reads the seed data. Part 6 moves it to the API.

Try it: click a company name, then open /jobs/999 for the not-found message.
```
