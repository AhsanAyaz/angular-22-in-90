# Step 3: Signals

**Deck mapping:** Part 3, "Signals". Demo slide: "Demo: filter, stats, saved filter, highlight".

**Goal:** Turn the list into signals: a status filter, a count per status, a filter saved in `localStorage`, and a highlight that resets.

**Ends at:** the tag `part-3` for everything under `src/`.

## Starts from
This step expects the end of Part 2. Check these files before writing anything. Reading files is enough, no git.
- Must exist: `src/app/header/header.ts`
- Must exist: `src/app/pages/job-list/job-list.ts`
- Must not exist yet: `src/app/job-card/job-card.ts`

If a "Must exist" line fails, earlier steps are missing: apply step 2 first, as RUNNER.md says, then this step. If the "Must not exist yet" file exists, the tree is already past step 3 (that file is new in step 4): say so and ask before overwriting.

## On camera
For the human only. Never write this section to a file and never run its commands.

- Typed by hand: the signals in `job-list.ts`, the filter buttons, stats loop, card and empty state in `job-list.html`.
- Pasted: the stats and filter wrappers `snippets/part-3-job-list-wrappers.html` into `job-list.html`.
- Shown, not typed: `job-list.spec.ts`.

## FILE: src/app/pages/job-list/job-list.html
```html
<main class="mx-auto max-w-3xl p-6">
  <div class="stats mb-4 w-full bg-base-200 shadow">
    @for (status of statuses; track status) {
      <div class="stat">
        <div class="stat-title capitalize">{{ status }}</div>
        <div class="stat-value" [attr.data-testid]="'count-' + status">{{ counts()[status] }}</div>
      </div>
    }
  </div>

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
      <article
        data-testid="job-card"
        class="card cursor-pointer bg-base-200 shadow ring-primary"
        [class.ring-2]="job.id === highlightedId()"
        (click)="highlightedId.set(job.id)"
      >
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
    vi.restoreAllMocks();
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

  it('logs the job when Log is clicked', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const fixture = TestBed.createComponent(JobList);
    fixture.detectChanges();

    cards(fixture.nativeElement)[0].querySelector('button')!.click();

    expect(log).toHaveBeenCalledWith(SEED_JOBS[0]);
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
});
```

## FILE: src/app/pages/job-list/job-list.ts
```ts
import { DatePipe } from '@angular/common';
import { Component, computed, effect, linkedSignal, signal } from '@angular/core';
import { JOB_STATUSES, Job, JobStatus, StatusFilter } from '../../job';
import { SEED_JOBS } from '../../seed-jobs';

const FILTER_KEY = 'job-tracker.filter';
const FILTERS: StatusFilter[] = ['all', ...JOB_STATUSES];

function savedFilter(): StatusFilter {
  const saved = localStorage.getItem(FILTER_KEY);
  return FILTERS.find((filter) => filter === saved) ?? 'all';
}

@Component({
  selector: 'app-job-list',
  imports: [DatePipe],
  templateUrl: './job-list.html',
})
export class JobList {
  readonly jobs = signal<Job[]>(SEED_JOBS);
  readonly filter = signal<StatusFilter>(savedFilter());

  readonly filtered = computed(() => {
    const filter = this.filter();
    return filter === 'all' ? this.jobs() : this.jobs().filter((job) => job.status === filter);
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
  protected readonly statuses = JOB_STATUSES;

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

## Explanation (write verbatim to STEP-3-EXPLAINED.md)
```md
# Step 3: Signals (end of Part 3)

- `jobs` and `filter` are `signal()`s. `filtered` and `counts` are `computed()`.
- An `effect()` saves the filter to `localStorage`. `savedFilter()` reads it back on start.
- `highlightedId` is a `linkedSignal()` that resets to `null` when the filter changes.
- The template calls the signals: `filtered()`, `counts()[status]`, `filter()`.

Try it: click Interview, reload the page, and the filter is still Interview.
```
