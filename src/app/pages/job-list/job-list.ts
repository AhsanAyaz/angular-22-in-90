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
