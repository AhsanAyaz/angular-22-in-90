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
