import { DatePipe } from '@angular/common';
import { Component, computed, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { JobStatus } from '../../job';
import { SEED_JOBS } from '../../seed-jobs';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-job-detail',
  templateUrl: './job-detail.html',
})
export class JobDetail {
  readonly id = input.required<string>();
  readonly job = computed(() => SEED_JOBS.find((job) => job.id === this.id()));

  protected readonly statusClass: Record<JobStatus, string> = {
    applied: 'badge-info',
    interview: 'badge-warning',
    offer: 'badge-success',
    rejected: 'badge-error',
  };
}
