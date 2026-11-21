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
