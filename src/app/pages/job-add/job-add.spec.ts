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
