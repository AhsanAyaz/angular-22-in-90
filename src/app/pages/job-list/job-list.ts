import { Component, computed, effect, inject, linkedSignal, signal } from '@angular/core';
import { JOB_STATUSES, JobStatus, StatusFilter } from '../../job';
import { JobCard } from '../../job-card/job-card';
import { JobsApi } from '../../jobs-api';
import { SearchBox } from '../../search-box/search-box';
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
  protected readonly api = inject(JobsApi);
  readonly jobs = this.api.jobs.value;
  readonly filter = signal<StatusFilter>(savedFilter());
  readonly query = signal('');
  readonly saveError = signal('');

  readonly filtered = computed(() => {
    const filter = this.filter();
    const query = this.query().trim().toLowerCase();
    const jobs = this.api.jobs.hasValue() ? this.jobs() : [];
    return jobs.filter(
      (job) =>
        (filter === 'all' || job.status === filter) &&
        (job.company.toLowerCase().includes(query) || job.role.toLowerCase().includes(query)),
    );
  });

  readonly counts = computed(() => {
    const counts: Record<JobStatus, number> = { applied: 0, interview: 0, offer: 0, rejected: 0 };
    const jobs = this.api.jobs.hasValue() ? this.jobs() : [];
    for (const job of jobs) {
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

  async updateStatus(id: string, status: JobStatus): Promise<void> {
    this.saveError.set('');
    try {
      await this.api.updateStatus(id, status);
    } catch {
      this.saveError.set('Could not save the change. Is the API running?');
    }
  }
}
