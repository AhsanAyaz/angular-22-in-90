import { Component, computed, effect, linkedSignal, signal } from '@angular/core';
import { JOB_STATUSES, Job, JobStatus, StatusFilter } from '../../job';
import { JobCard } from '../../job-card/job-card';
import { SearchBox } from '../../search-box/search-box';
import { SEED_JOBS } from '../../seed-jobs';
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
  readonly jobs = signal<Job[]>(SEED_JOBS);
  readonly filter = signal<StatusFilter>(savedFilter());
  readonly query = signal('');

  readonly filtered = computed(() => {
    const filter = this.filter();
    const query = this.query().trim().toLowerCase();
    return this.jobs().filter(
      (job) =>
        (filter === 'all' || job.status === filter) &&
        (job.company.toLowerCase().includes(query) || job.role.toLowerCase().includes(query)),
    );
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

  updateStatus(id: string, status: JobStatus): void {
    this.jobs.update((jobs) => jobs.map((job) => (job.id === id ? { ...job, status } : job)));
  }
}
