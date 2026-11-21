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
