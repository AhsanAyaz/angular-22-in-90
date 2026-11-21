import { DatePipe } from '@angular/common';
import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { JobStatus } from '../../job';
import { JobsApi } from '../../jobs-api';

@Component({
  imports: [DatePipe, RouterLink],
  selector: 'app-job-detail',
  templateUrl: './job-detail.html',
})
export class JobDetail {
  readonly id = input.required<string>();
  readonly job = inject(JobsApi).job(this.id);

  protected readonly statusClass: Record<JobStatus, string> = {
    applied: 'badge-info',
    interview: 'badge-warning',
    offer: 'badge-success',
    rejected: 'badge-error',
  };
}
