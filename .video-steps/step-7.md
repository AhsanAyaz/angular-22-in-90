# Step 7: Signal Forms

**Deck mapping:** Part 7, "Signal Forms". Demo slide: "Demo: the Add application form".

**Goal:** Build the Add application form with Signal Forms: a model signal, a schema with validators, field bindings and `submit()`.

**Ends at:** the tag `part-7` for everything under `src/`.

## Starts from
This step expects the end of Part 6. Check these files before writing anything. Reading files is enough, no git.
- Must exist: `src/app/jobs-api.ts`
- Must exist: `src/app/jobs-api.spec.ts`
- Must not exist yet: `src/app/pages/job-add/job-add.spec.ts`

If a "Must exist" line fails, earlier steps are missing: apply steps 2 to 6, in order, first, as RUNNER.md says, then this step. If the "Must not exist yet" file exists, the tree is already at or past step 7: say so and ask before overwriting.

## On camera
For the human only. Never write this section to a file and never run its commands.

- Typed by hand: the imports, the schema, `onSubmit`, the save error, and the company and role fields.
- Pasted: `snippets/part-7-job-add-model.ts` (the initial values), `snippets/part-7-job-add-main.html` (the `<main>` wrapper) and `snippets/part-7-job-add-fields.html` (the other four fields).
- Shown, not typed: `job-add.spec.ts` and the one-line spec changes in `app.routes.spec.ts` and `app.spec.ts`.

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
    httpTesting.expectOne('http://localhost:3000/jobs').flush([]);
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
    httpTesting.expectOne('http://localhost:3000/jobs').flush([]);
  });
});
```

## FILE: src/app/pages/job-add/job-add.html
```html
<h2 class="mx-auto max-w-3xl p-6 text-2xl font-bold">Add application</h2>

<main class="mx-auto max-w-3xl px-6 pb-6">
  @if (saveError()) {
    <div role="alert" class="alert alert-warning mb-4" data-testid="save-error">
      <span>{{ saveError() }}</span>
    </div>
  }

  <form class="grid gap-2" novalidate (submit)="onSubmit($event)">
    <label class="fieldset">
      <span class="fieldset-legend">Company</span>
      <input class="input w-full" data-testid="company-input" [formField]="jobForm.company" />
      @if (jobForm.company().touched() && jobForm.company().invalid()) {
        @for (error of jobForm.company().errors(); track error.kind) {
          <span class="text-error" data-testid="field-error">{{ error.message }}</span>
        }
      }
    </label>

    <label class="fieldset">
      <span class="fieldset-legend">Role</span>
      <input class="input w-full" data-testid="role-input" [formField]="jobForm.role" />
      @if (jobForm.role().touched() && jobForm.role().invalid()) {
        @for (error of jobForm.role().errors(); track error.kind) {
          <span class="text-error" data-testid="field-error">{{ error.message }}</span>
        }
      }
    </label>

    <label class="fieldset">
      <span class="fieldset-legend">Location</span>
      <input class="input w-full" data-testid="location-input" [formField]="jobForm.location" />
    </label>

    <label class="fieldset">
      <span class="fieldset-legend">Status</span>
      <select
        class="select w-full capitalize"
        data-testid="status-input"
        [formField]="jobForm.status"
      >
        @for (status of statuses; track status) {
          <option [value]="status">{{ status }}</option>
        }
      </select>
    </label>

    <label class="fieldset">
      <span class="fieldset-legend">Applied on</span>
      <input
        type="date"
        class="input w-full"
        data-testid="applied-on-input"
        [formField]="jobForm.appliedOn"
      />
      @if (jobForm.appliedOn().touched() && jobForm.appliedOn().invalid()) {
        @for (error of jobForm.appliedOn().errors(); track error.kind) {
          <span class="text-error" data-testid="field-error">{{ error.message }}</span>
        }
      }
    </label>

    <label class="fieldset">
      <span class="fieldset-legend">Notes</span>
      <textarea
        class="textarea w-full"
        data-testid="notes-input"
        [formField]="jobForm.notes"
      ></textarea>
    </label>

    <button class="btn btn-primary" data-testid="submit-button" [disabled]="jobForm().submitting()">
      Save application
    </button>
  </form>
</main>
```

## FILE: src/app/pages/job-add/job-add.spec.ts
```ts
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { Job, NewJob } from '../../job';
import { JobsApi } from '../../jobs-api';
import { JobAdd } from './job-add';

describe('JobAdd', () => {
  let resolveAdd: (job: Job) => void;
  let rejectAdd: (error: Error) => void;
  let add: ReturnType<typeof vi.fn<(job: NewJob) => Promise<Job>>>;

  beforeEach(() => {
    add = vi.fn(
      () =>
        new Promise<Job>((resolve, reject) => {
          resolveAdd = resolve;
          rejectAdd = reject;
        }),
    );
    TestBed.configureTestingModule({
      providers: [
        { provide: JobsApi, useValue: { add } },
        provideRouter([
          { path: '', children: [] },
          { path: 'jobs/new', component: JobAdd },
        ]),
      ],
    });
  });

  async function render() {
    const harness = await RouterTestingHarness.create('/jobs/new');
    const element = harness.routeNativeElement!;
    const page = harness.routeDebugElement!.componentInstance as JobAdd;
    return { harness, element, page };
  }

  function byTestId<T extends HTMLElement>(element: HTMLElement, id: string) {
    return element.querySelector<T>(`[data-testid="${id}"]`)!;
  }

  function type(element: HTMLElement, id: string, value: string) {
    const input = byTestId<HTMLInputElement>(element, id);
    input.value = value;
    input.dispatchEvent(new Event('input'));
  }

  function submitForm(element: HTMLElement) {
    element.querySelector('form')!.dispatchEvent(new Event('submit', { cancelable: true }));
  }

  function fillValidForm(element: HTMLElement) {
    type(element, 'company-input', 'Acme');
    type(element, 'role-input', 'Frontend Developer');
    type(element, 'applied-on-input', '2026-11-20');
  }

  it('starts invalid and shows no errors', async () => {
    const { element, page } = await render();

    expect(page.jobForm().valid()).toBe(false);
    expect(element.querySelector('[data-testid="field-error"]')).toBeNull();
  });

  it('shows the message after touching an empty field', async () => {
    const { harness, element } = await render();

    const company = byTestId(element, 'company-input');
    company.dispatchEvent(new Event('focus'));
    company.dispatchEvent(new Event('blur'));
    await harness.fixture.whenStable();

    expect(element.textContent).toContain('Company is required');
  });

  it('shows the length message for a one-letter role', async () => {
    const { harness, element } = await render();

    type(element, 'role-input', 'A');
    byTestId(element, 'role-input').dispatchEvent(new Event('blur'));
    await harness.fixture.whenStable();

    expect(element.textContent).toContain('Role must be at least 2 characters');
  });

  it('does not submit while invalid', async () => {
    const { harness, element } = await render();

    submitForm(element);
    await harness.fixture.whenStable();

    expect(add).toHaveBeenCalledTimes(0);
    expect(element.textContent).toContain('Company is required');
  });

  it('submits a valid form once and navigates', async () => {
    const { harness, element } = await render();
    fillValidForm(element);

    submitForm(element);
    submitForm(element);
    await harness.fixture.whenStable();

    expect(add).toHaveBeenCalledTimes(1);
    expect(add).toHaveBeenCalledWith({
      company: 'Acme',
      role: 'Frontend Developer',
      location: '',
      status: 'applied',
      appliedOn: '2026-11-20',
      notes: '',
    });
    expect(byTestId<HTMLButtonElement>(element, 'submit-button').disabled).toBe(true);

    resolveAdd({ id: '9', ...add.mock.calls[0][0] });

    await vi.waitFor(() => expect(TestBed.inject(Router).url).toBe('/'));
  });

  it('shows a message when saving fails', async () => {
    const { harness, element } = await render();
    fillValidForm(element);

    submitForm(element);
    rejectAdd(new Error('API down'));
    await harness.fixture.whenStable();

    expect(byTestId(element, 'save-error').textContent).toContain(
      'Could not save the application. Is the API running?',
    );
    expect(TestBed.inject(Router).url).toBe('/jobs/new');
    expect(byTestId<HTMLInputElement>(element, 'company-input').value).toBe('Acme');
  });
});
```

## FILE: src/app/pages/job-add/job-add.ts
```ts
import { formatDate } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, minLength, required, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { JOB_STATUSES, NewJob } from '../../job';
import { JobsApi } from '../../jobs-api';

@Component({
  imports: [FormField],
  selector: 'app-job-add',
  templateUrl: './job-add.html',
})
export class JobAdd {
  private readonly api = inject(JobsApi);
  private readonly router = inject(Router);
  protected readonly statuses = JOB_STATUSES;
  readonly saveError = signal('');

  readonly model = signal<NewJob>({
    company: '',
    role: '',
    location: '',
    status: 'applied',
    appliedOn: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
    notes: '',
  });

  readonly jobForm = form(this.model, (path) => {
    required(path.company, { message: 'Company is required' });
    required(path.role, { message: 'Role is required' });
    minLength(path.role, 2, { message: 'Role must be at least 2 characters' });
    required(path.appliedOn, { message: 'Date is required' });
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    submit(this.jobForm, async () => {
      this.saveError.set('');
      try {
        await this.api.add(this.model());
        await this.router.navigateByUrl('/');
      } catch {
        this.saveError.set('Could not save the application. Is the API running?');
      }
    });
  }
}
```

## Explanation (write verbatim to STEP-7-EXPLAINED.md)
```md
# Step 7: Signal Forms (end of Part 7)

- `model` is a `signal<NewJob>()`, and `form(this.model, ...)` builds a field for each property.
- The schema holds the rules: `required()` and `minLength()`, each with its own message.
- `[formField]="jobForm.company"` binds an input. Errors come from `jobForm.company().errors()`.
- `submit()` marks every field touched and only runs the save when the form is valid.

Try it: click Save application with an empty form, then add a valid job.
```
