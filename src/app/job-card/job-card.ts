import { DatePipe } from '@angular/common';
import { Component, input, output } from '@angular/core';
import { RouterLink } from '@angular/router';
import { JOB_STATUSES, Job, JobStatus } from '../job';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-job-card',
  templateUrl: './job-card.html',
})
export class JobCard {
  readonly job = input.required<Job>();
  readonly highlighted = input(false);
  readonly statusChange = output<JobStatus>();
  readonly picked = output<void>();

  protected readonly statuses = JOB_STATUSES;

  protected readonly statusClass: Record<JobStatus, string> = {
    applied: 'badge-info',
    interview: 'badge-warning',
    offer: 'badge-success',
    rejected: 'badge-error',
  };
}
