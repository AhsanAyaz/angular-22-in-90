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
