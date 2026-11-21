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
