import { DatePipe } from '@angular/common';
import { Component } from '@angular/core';
import { Job, JobStatus } from '../../job';
import { SEED_JOBS } from '../../seed-jobs';

@Component({
  selector: 'app-job-list',
  imports: [DatePipe],
  templateUrl: './job-list.html',
})
export class JobList {
  jobs: Job[] = SEED_JOBS;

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
