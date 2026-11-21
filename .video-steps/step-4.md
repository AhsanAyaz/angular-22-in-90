# Step 4: Component communication

**Deck mapping:** Part 4, "Component communication". Demo slide: "Demo: card, search box, stats bar".

**Goal:** Split the list into `JobCard`, `SearchBox` and `StatsBar`, wired with `input()`, `output()` and `model()`.

**Ends at:** the tag `part-4` for everything under `src/`.

## Starts from
This step expects the end of Part 3. Check these files before writing anything. Reading files is enough, no git.
- Must exist: `src/app/header/header.ts`
- Must exist: `src/app/pages/job-list/job-list.ts`, and it contains `linkedSignal`
- Must not exist yet: `src/app/job-card/job-card.ts`

If a "Must exist" line fails, earlier steps are missing: apply steps 2 to 3, in order, first, as RUNNER.md says, then this step. If the "Must not exist yet" file exists, the tree is already at or past step 4: say so and ask before overwriting.

## On camera
For the human only. Never write this section to a file and never run its commands.

- Run on camera: `npx ng generate component job-card --style=none --skip-tests`, `npx ng generate component search-box --inline-template --style=none --skip-tests`, `npx ng generate component stats-bar --inline-template --style=none --skip-tests`. The files below already contain the result, so do not run these commands.
- Typed by hand: `JobCard`, `SearchBox` and the changes in `job-list.ts` and `job-list.html`.
- Pasted: the whole `snippets/part-4-stats-bar.ts` over the generated `stats-bar.ts`.
- Shown, not typed: `job-card.spec.ts` and `job-list.spec.ts`.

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
        <h2 class="card-title">{{ job().company }}</h2>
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
import { JobStatus } from '../job';
import { SEED_JOBS } from '../seed-jobs';
import { JobCard } from './job-card';

describe('JobCard', () => {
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
});
```

## FILE: src/app/job-card/job-card.ts
```ts
import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { JOB_STATUSES, Job, JobStatus } from '../job';

@Component({
  imports: [DatePipe],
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

## FILE: src/app/pages/job-list/job-list.html
```html
<main class="mx-auto max-w-3xl p-6">
  <app-stats-bar [counts]="counts()" />

  <app-search-box [(query)]="query" />

  <div class="mb-4 flex flex-wrap gap-2">
    @for (value of filters; track value) {
      <button
        type="button"
        class="btn btn-sm capitalize"
        [class.btn-primary]="filter() === value"
        [attr.data-testid]="'filter-' + value"
        (click)="filter.set(value)"
      >
        {{ value }}
      </button>
    }
  </div>

  <div class="grid gap-4">
    @for (job of filtered(); track job.id) {
      <app-job-card
        [job]="job"
        [highlighted]="job.id === highlightedId()"
        (statusChange)="updateStatus(job.id, $event)"
        (picked)="highlightedId.set(job.id)"
      />
    } @empty {
      @if (jobs().length === 0) {
        <p class="text-center opacity-70">No applications yet</p>
      } @else {
        <p class="text-center opacity-70">No applications match this filter</p>
      }
    }
  </div>
</main>
```

## FILE: src/app/pages/job-list/job-list.spec.ts
```ts
import { formatDate } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { JOB_STATUSES } from '../../job';
import { SEED_JOBS } from '../../seed-jobs';
import { JobList } from './job-list';

describe('JobList', () => {
  function cards(element: HTMLElement) {
    return element.querySelectorAll<HTMLElement>('[data-testid="job-card"]');
  }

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

## FILE: src/app/pages/job-list/job-list.ts
```ts
import { Component, computed, effect, linkedSignal, signal } from '@angular/core';
import { JOB_STATUSES, Job, JobStatus, StatusFilter } from '../../job';
import { JobCard } from '../../job-card/job-card';
import { SearchBox } from '../../search-box/search-box';
import { SEED_JOBS } from '../../seed-jobs';
import { StatsBar } from '../../stats-bar/stats-bar';

const FILTER_KEY = 'job-tracker.filter';
const FILTERS: StatusFilter[] = ['all', ...JOB_STATUSES];

function savedFilter(): StatusFilter {
  const saved = localStorage.getItem(FILTER_KEY);
  return FILTERS.find((filter) => filter === saved) ?? 'all';
}

@Component({
  selector: 'app-job-list',
  imports: [JobCard, SearchBox, StatsBar],
  templateUrl: './job-list.html',
})
export class JobList {
  readonly jobs = signal<Job[]>(SEED_JOBS);
  readonly filter = signal<StatusFilter>(savedFilter());
  readonly query = signal('');

  readonly filtered = computed(() => {
    const filter = this.filter();
    const query = this.query().trim().toLowerCase();
    return this.jobs().filter(
      (job) =>
        (filter === 'all' || job.status === filter) &&
        (job.company.toLowerCase().includes(query) || job.role.toLowerCase().includes(query)),
    );
  });

  readonly counts = computed(() => {
    const counts: Record<JobStatus, number> = { applied: 0, interview: 0, offer: 0, rejected: 0 };
    for (const job of this.jobs()) {
      counts[job.status]++;
    }
    return counts;
  });

  readonly highlightedId = linkedSignal<StatusFilter, string | null>({
    source: this.filter,
    computation: () => null,
  });

  private readonly saveFilter = effect(() => localStorage.setItem(FILTER_KEY, this.filter()));

  protected readonly filters = FILTERS;

  updateStatus(id: string, status: JobStatus): void {
    this.jobs.update((jobs) => jobs.map((job) => (job.id === id ? { ...job, status } : job)));
  }
}
```

## FILE: src/app/search-box/search-box.ts
```ts
import { Component, model } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-search-box',
  template: `
    <input
      #search
      type="search"
      class="input mb-4 w-full"
      data-testid="search-input"
      placeholder="Search company or role"
      [value]="query()"
      (input)="query.set(search.value)"
    />
  `,
})
export class SearchBox {
  readonly query = model('');
}
```

## FILE: src/app/stats-bar/stats-bar.ts
```ts
import { Component, input } from '@angular/core';
import { JOB_STATUSES, JobStatus } from '../job';

@Component({
  imports: [],
  selector: 'app-stats-bar',
  template: `
    <div class="stats mb-4 w-full bg-base-200 shadow">
      @for (status of statuses; track status) {
        <div class="stat">
          <div class="stat-title capitalize">{{ status }}</div>
          <div class="stat-value" [attr.data-testid]="'count-' + status">
            {{ counts()[status] }}
          </div>
        </div>
      }
    </div>
  `,
})
export class StatsBar {
  readonly counts = input.required<Record<JobStatus, number>>();

  protected readonly statuses = JOB_STATUSES;
}
```

## Explanation (write verbatim to STEP-4-EXPLAINED.md)
```md
# Step 4: Component communication (end of Part 4)

- `JobCard`: `input.required<Job>()`, `input(false)`, and two `output()`s, `statusChange` and `picked`.
- `SearchBox`: `model('')`, bound from the list with `[(query)]="query"`.
- `StatsBar`: one `input.required()` for the counts.
- `JobList.updateStatus()` calls `jobs.update()`, so the badge and the counts follow.

Try it: change a card's status, then type "blue" in the search box.
```
