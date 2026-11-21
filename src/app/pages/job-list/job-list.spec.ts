import { formatDate } from '@angular/common';
import { TestBed } from '@angular/core/testing';
import { SEED_JOBS } from '../../seed-jobs';
import { JobList } from './job-list';

describe('JobList', () => {
  function cards(element: HTMLElement) {
    return element.querySelectorAll<HTMLElement>('[data-testid="job-card"]');
  }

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
    fixture.componentInstance.jobs = [];
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('No applications yet');
  });

  it('logs the job when Log is clicked', () => {
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const fixture = TestBed.createComponent(JobList);
    fixture.detectChanges();

    cards(fixture.nativeElement)[0].querySelector('button')!.click();

    expect(log).toHaveBeenCalledWith(SEED_JOBS[0]);
    log.mockRestore();
  });
});
