# Step 6: Services and data

**Deck mapping:** Part 6, "Services and data". Demo slide: "Demo: from seed data to the API".

**Goal:** Load and update applications through a `JobsApi` service built on `httpResource`, and delete the seed data.

**Ends at:** the tag `part-6` for everything under `src/`.

## Starts from
This step expects the end of Part 5. Check these files before writing anything. Reading files is enough, no git.
- Must exist: `src/app/pages/job-detail/job-detail.ts`
- Must exist: `src/app/pages/job-add/job-add.ts`
- Must exist: `src/app/app.routes.spec.ts`
- Must not exist yet: `src/app/pages/job-add/job-add.spec.ts`

If a "Must exist" line fails, earlier steps are missing: apply steps 2 to 5, in order, first, as RUNNER.md says, then this step. If the "Must not exist yet" file exists, the tree is already at or past step 6: say so and ask before overwriting.

## On camera
For the human only. Never write this section to a file and never run its commands.

- Run on camera: `ng generate service jobs-api`. The files below already contain the result, so do not run this command.
- Typed by hand: `jobs-api.ts` and the changes in `job-list` and `job-detail`.
- Deleted on camera: `src/app/seed-jobs.ts`.
- Shown, not typed: the spec files.

## FILE: src/app/app.routes.spec.ts
```ts
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from './app.config';
import { Job } from './job';

const JOB: Job = {
  id: '2',
  company: 'Bluefern Analytics',
  role: 'Angular Developer',
  location: 'Berlin, Germany',
  status: 'interview',
  appliedOn: '2026-10-21',
  notes: '',
};

describe('routes', () => {
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('navigating to /jobs/2 shows that job', async () => {
    const harness = await RouterTestingHarness.create('/jobs/2');
    expect(harness.routeNativeElement?.textContent).toContain('Loading application');

    httpTesting.expectOne('http://localhost:3000/jobs').flush([JOB]);
    httpTesting.expectOne('http://localhost:3000/jobs/2').flush(JOB);
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement?.textContent).toContain(JOB.company);
  });

  it('detail page shows not found', async () => {
    const harness = await RouterTestingHarness.create('/jobs/999');
    httpTesting.expectOne('http://localhost:3000/jobs').flush([JOB]);
    httpTesting
      .expectOne('http://localhost:3000/jobs/999')
      .flush('Not Found', { status: 404, statusText: 'Not Found' });
    await harness.fixture.whenStable();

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
    httpTesting.expectOne('http://localhost:3000/jobs').flush([]);
  });
});
```

## FILE: src/app/app.spec.ts
```ts
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';

describe('App', () => {
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('renders the header and the job list at /', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toContain('Job Tracker');
    expect(element.querySelector('app-job-list')).not.toBeNull();
    httpTesting.expectOne('http://localhost:3000/jobs').flush([]);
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

## FILE: src/app/job-card/job-card.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Job, JobStatus } from '../job';
import { JobCard } from './job-card';

const JOBS: Job[] = [
  {
    id: '1',
    company: 'Northwind Robotics',
    role: 'Frontend Engineer',
    location: 'Remote',
    status: 'applied',
    appliedOn: '2026-11-02',
    notes: '',
  },
  {
    id: '2',
    company: 'Bluefern Analytics',
    role: 'Angular Developer',
    location: 'Berlin, Germany',
    status: 'interview',
    appliedOn: '2026-10-21',
    notes: '',
  },
];

describe('JobCard', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([])] });
  });

  it('emits the new status', () => {
    const fixture = TestBed.createComponent(JobCard);
    fixture.componentRef.setInput('job', { ...JOBS[0], status: 'applied' });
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
    fixture.componentRef.setInput('job', JOBS[1]);
    fixture.detectChanges();

    const link = fixture.nativeElement.querySelector(
      '[data-testid="job-link"]',
    ) as HTMLAnchorElement;
    expect(link.textContent).toContain(JOBS[1].company);
    expect(link.getAttribute('href')).toBe(`/jobs/${JOBS[1].id}`);
  });
});
```

## FILE: src/app/jobs-api.spec.ts
```ts
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Job, NewJob } from './job';
import { JobsApi } from './jobs-api';

const JOBS: Job[] = [
  {
    id: '1',
    company: 'Northwind Robotics',
    role: 'Frontend Engineer',
    location: 'Remote',
    status: 'applied',
    appliedOn: '2026-11-02',
    notes: '',
  },
  {
    id: '2',
    company: 'Bluefern Analytics',
    role: 'Angular Developer',
    location: 'Berlin, Germany',
    status: 'interview',
    appliedOn: '2026-10-21',
    notes: '',
  },
];

describe('JobsApi', () => {
  let api: JobsApi;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
    api = TestBed.inject(JobsApi);
    httpTesting = TestBed.inject(HttpTestingController);
    TestBed.tick();
    httpTesting.expectOne('http://localhost:3000/jobs').flush(JOBS);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('loads jobs', () => {
    expect(api.jobs.value().length).toBe(2);
  });

  it('add posts then reloads', async () => {
    const newJob: NewJob = {
      company: 'Mossbyte Games',
      role: 'Web Platform Engineer',
      location: 'Lisbon, Portugal',
      status: 'applied',
      appliedOn: '2026-11-09',
      notes: '',
    };

    const added = api.add(newJob);
    const post = httpTesting.expectOne({ method: 'POST', url: 'http://localhost:3000/jobs' });
    expect(post.request.body).toEqual(newJob);
    post.flush({ ...newJob, id: '3' });
    expect(await added).toEqual({ ...newJob, id: '3' });
    TestBed.tick();

    httpTesting.expectOne({ method: 'GET', url: 'http://localhost:3000/jobs' });
  });

  it('updateStatus patches then reloads', async () => {
    const updated = api.updateStatus('1', 'offer');
    const patch = httpTesting.expectOne({ method: 'PATCH', url: 'http://localhost:3000/jobs/1' });
    expect(patch.request.body).toEqual({ status: 'offer' });
    patch.flush({ ...JOBS[0], status: 'offer' });
    expect((await updated).status).toBe('offer');
    TestBed.tick();

    httpTesting.expectOne({ method: 'GET', url: 'http://localhost:3000/jobs' });
  });
});
```

## FILE: src/app/jobs-api.ts
```ts
import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL, Job, JobStatus, NewJob } from './job';

@Service()
export class JobsApi {
  private readonly http = inject(HttpClient);

  readonly jobs = httpResource<Job[]>(() => `${API_URL}/jobs`, { defaultValue: [] });

  job(id: () => string) {
    return httpResource<Job>(() => `${API_URL}/jobs/${id()}`);
  }

  async add(job: NewJob): Promise<Job> {
    const added = await firstValueFrom(this.http.post<Job>(`${API_URL}/jobs`, job));
    this.jobs.reload();
    return added;
  }

  async updateStatus(id: string, status: JobStatus): Promise<Job> {
    const updated = await firstValueFrom(this.http.patch<Job>(`${API_URL}/jobs/${id}`, { status }));
    this.jobs.reload();
    return updated;
  }
}
```

## FILE: src/app/pages/job-detail/job-detail.html
```html
<main class="mx-auto max-w-3xl p-6">
  @if (job.isLoading()) {
    <p>Loading application</p>
  } @else if (job.error()) {
    <p>Application not found</p>
  } @else if (job.value(); as found) {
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
  }
  <a class="btn mt-4" routerLink="/">Back to list</a>
</main>
```

## FILE: src/app/pages/job-detail/job-detail.ts
```ts
import { DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { JobStatus } from '../../job';
import { JobsApi } from '../../jobs-api';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-job-detail',
  templateUrl: './job-detail.html',
})
export class JobDetail {
  readonly id = input.required<string>();
  readonly job = inject(JobsApi).job(this.id);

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
  @if (api.jobs.status() === 'loading') {
    <p class="text-center opacity-70">Loading applications</p>
  } @else if (api.jobs.error()) {
    <div role="alert" class="alert alert-error">
      <span>Could not reach the API. Run <code>npm start</code> and reload the page.</span>
    </div>
  } @else {
    @if (saveError()) {
      <div role="alert" class="alert alert-warning mb-4" data-testid="save-error">
        <span>{{ saveError() }}</span>
      </div>
    }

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
  }
</main>
```

## FILE: src/app/pages/job-list/job-list.spec.ts
```ts
import { formatDate } from '@angular/common';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { Job } from '../../job';
import { JobList } from './job-list';

const JOBS: Job[] = [
  {
    id: '1',
    company: 'Northwind Robotics',
    role: 'Frontend Engineer',
    location: 'Remote',
    status: 'applied',
    appliedOn: '2026-11-02',
    notes: '',
  },
  {
    id: '2',
    company: 'Bluefern Analytics',
    role: 'Angular Developer',
    location: 'Berlin, Germany',
    status: 'interview',
    appliedOn: '2026-10-21',
    notes: '',
  },
  {
    id: '3',
    company: 'Lumen Harbor',
    role: 'Senior Frontend Engineer',
    location: 'Toronto, Canada',
    status: 'interview',
    appliedOn: '2026-10-05',
    notes: '',
  },
];

describe('JobList', () => {
  let httpTesting: HttpTestingController;

  function cards(element: HTMLElement) {
    return element.querySelectorAll<HTMLElement>('[data-testid="job-card"]');
  }

  async function render(jobs: Job[] = JOBS) {
    const fixture = TestBed.createComponent(JobList);
    fixture.detectChanges();
    httpTesting.expectOne('http://localhost:3000/jobs').flush(jobs);
    await fixture.whenStable();
    return fixture;
  }

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClientTesting()] });
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
    localStorage.clear();
  });

  it('list page shows a loading state', () => {
    const fixture = TestBed.createComponent(JobList);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Loading applications');
    expect(element.querySelector('[data-testid="filter-all"]')).toBeNull();
    httpTesting.expectOne('http://localhost:3000/jobs').flush([]);
  });

  it('list page shows a helpful error when the API is down', async () => {
    const fixture = TestBed.createComponent(JobList);
    fixture.detectChanges();
    httpTesting.expectOne('http://localhost:3000/jobs').error(new ProgressEvent('error'));
    await fixture.whenStable();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.textContent).toContain('Could not reach the API');
    expect(element.textContent).toContain('npm start');
    expect(element.querySelector('[data-testid="filter-all"]')).toBeNull();
    expect(fixture.componentInstance.filtered()).toEqual([]);
    expect(fixture.componentInstance.counts().applied).toBe(0);
  });

  it('renders one card per job', async () => {
    const fixture = await render();

    expect(cards(fixture.nativeElement).length).toBe(3);
  });

  it('shows company, role and formatted date', async () => {
    const fixture = await render();

    const first = JOBS[0];
    const text = cards(fixture.nativeElement)[0].textContent;
    expect(text).toContain(first.company);
    expect(text).toContain(first.role);
    expect(text).toContain(formatDate(first.appliedOn, 'mediumDate', 'en-US'));
  });

  it('shows the empty message when there are no jobs', async () => {
    const fixture = await render([]);

    expect(fixture.nativeElement.textContent).toContain('No applications yet');
  });

  it('filters by status', async () => {
    const list = (await render()).componentInstance;
    list.filter.set('interview');

    expect(list.filtered().map((job) => job.id)).toEqual(['2', '3']);
  });

  it('counts each status', async () => {
    const list = (await render()).componentInstance;

    expect(list.counts()).toEqual({ applied: 1, interview: 2, offer: 0, rejected: 0 });
  });

  it('saves the filter', async () => {
    const list = (await render()).componentInstance;
    list.filter.set('offer');
    TestBed.tick();

    expect(localStorage.getItem('job-tracker.filter')).toBe('offer');
  });

  it('restores a saved filter', async () => {
    localStorage.setItem('job-tracker.filter', 'rejected');
    const list = (await render()).componentInstance;

    expect(list.filter()).toBe('rejected');
  });

  it('ignores an invalid saved filter', async () => {
    localStorage.setItem('job-tracker.filter', 'banana');
    const list = (await render()).componentInstance;

    expect(list.filter()).toBe('all');
  });

  it('clears the highlight when the filter changes', async () => {
    const list = (await render()).componentInstance;
    list.highlightedId.set('1');
    list.filter.set('applied');

    expect(list.highlightedId()).toBeNull();
  });

  it('shows the empty message when the filter matches nothing', async () => {
    const fixture = await render([]);
    fixture.componentInstance.filter.set('offer');
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('No applications');
  });

  it('says no application matches the filter when jobs exist', async () => {
    const fixture = await render();
    fixture.componentInstance.filter.set('offer');
    await fixture.whenStable();

    expect(fixture.nativeElement.textContent).toContain('No applications match this filter');
  });

  it('search narrows the list', async () => {
    const list = (await render()).componentInstance;
    list.query.set('LUMEN');

    expect(list.filtered().map((job) => job.id)).toEqual(['3']);
  });

  it('updateStatus saves the status and reloads the list', async () => {
    const fixture = await render();
    const list = fixture.componentInstance;

    const saved = list.updateStatus('1', 'rejected');
    const patch = httpTesting.expectOne({ method: 'PATCH', url: 'http://localhost:3000/jobs/1' });
    expect(patch.request.body).toEqual({ status: 'rejected' });
    patch.flush({ ...JOBS[0], status: 'rejected' });
    await saved;
    TestBed.tick();

    expect(cards(fixture.nativeElement).length).toBe(3);
    const reloaded = JOBS.map((job) => (job.id === '1' ? { ...job, status: 'rejected' } : job));
    httpTesting.expectOne({ method: 'GET', url: 'http://localhost:3000/jobs' }).flush(reloaded);
    await fixture.whenStable();

    expect(list.counts()).toEqual({ applied: 0, interview: 2, offer: 0, rejected: 1 });
  });

  it('shows a message when saving the status fails', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;

    const saved = fixture.componentInstance.updateStatus('1', 'offer');
    httpTesting
      .expectOne({ method: 'PATCH', url: 'http://localhost:3000/jobs/1' })
      .error(new ProgressEvent('error'));
    await saved;
    await fixture.whenStable();

    expect(element.querySelector('[data-testid="save-error"]')?.textContent).toContain(
      'Could not save the change',
    );
    expect(cards(element).length).toBe(3);
    httpTesting.expectNone({ method: 'GET', url: 'http://localhost:3000/jobs' });
  });

  it('clears the save message on the next successful change', async () => {
    const fixture = await render();
    const element = fixture.nativeElement as HTMLElement;
    const list = fixture.componentInstance;

    const failed = list.updateStatus('1', 'offer');
    httpTesting
      .expectOne({ method: 'PATCH', url: 'http://localhost:3000/jobs/1' })
      .error(new ProgressEvent('error'));
    await failed;

    const saved = list.updateStatus('1', 'offer');
    httpTesting
      .expectOne({ method: 'PATCH', url: 'http://localhost:3000/jobs/1' })
      .flush({ ...JOBS[0], status: 'offer' });
    await saved;
    TestBed.tick();
    httpTesting.expectOne({ method: 'GET', url: 'http://localhost:3000/jobs' }).flush(JOBS);
    await fixture.whenStable();

    expect(element.querySelector('[data-testid="save-error"]')).toBeNull();
  });

  it('highlights the clicked card', async () => {
    const fixture = await render();

    cards(fixture.nativeElement)[1].click();
    await fixture.whenStable();

    expect(fixture.componentInstance.highlightedId()).toBe(JOBS[1].id);
    expect(cards(fixture.nativeElement)[1].classList).toContain('ring-2');
  });
});
```

## FILE: src/app/pages/job-list/job-list.ts
```ts
import { Component, computed, effect, inject, linkedSignal, signal } from '@angular/core';
import { JOB_STATUSES, JobStatus, StatusFilter } from '../../job';
import { JobCard } from '../../job-card/job-card';
import { JobsApi } from '../../jobs-api';
import { SearchBox } from '../../search-box/search-box';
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
  protected readonly api = inject(JobsApi);
  readonly jobs = this.api.jobs.value;
  readonly filter = signal<StatusFilter>(savedFilter());
  readonly query = signal('');
  readonly saveError = signal('');

  readonly filtered = computed(() => {
    const filter = this.filter();
    const query = this.query().trim().toLowerCase();
    const jobs = this.api.jobs.hasValue() ? this.jobs() : [];
    return jobs.filter(
      (job) =>
        (filter === 'all' || job.status === filter) &&
        (job.company.toLowerCase().includes(query) || job.role.toLowerCase().includes(query)),
    );
  });

  readonly counts = computed(() => {
    const counts: Record<JobStatus, number> = { applied: 0, interview: 0, offer: 0, rejected: 0 };
    const jobs = this.api.jobs.hasValue() ? this.jobs() : [];
    for (const job of jobs) {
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

  async updateStatus(id: string, status: JobStatus): Promise<void> {
    this.saveError.set('');
    try {
      await this.api.updateStatus(id, status);
    } catch {
      this.saveError.set('Could not save the change. Is the API running?');
    }
  }
}
```

## DELETE: src/app/seed-jobs.ts
Delete this file. Nothing imports it after this step.

## Explanation (write verbatim to STEP-6-EXPLAINED.md)
```md
# Step 6: Services and data (end of Part 6)

- `JobsApi` is a `@Service()`: `httpResource` for `jobs` and `job(id)`, plus `add()` and `updateStatus()`.
- `JobList` and `JobDetail` use `inject(JobsApi)`. `src/app/seed-jobs.ts` is deleted.
- The templates read the resource state: `status()`, `isLoading()`, `error()` and `value()`.
- A failed save shows an alert instead of breaking the page.

Try it: change a status, reload the page, and it is still saved in db.json.
```
