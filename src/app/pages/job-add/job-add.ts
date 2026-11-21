import { formatDate } from '@angular/common';
import { Component, inject, signal } from '@angular/core';
import { form, FormField, minLength, required, submit } from '@angular/forms/signals';
import { Router } from '@angular/router';
import { JOB_STATUSES, NewJob } from '../../job';
import { JobsApi } from '../../jobs-api';

@Component({
  imports: [FormField],
  selector: 'app-job-add',
  templateUrl: './job-add.html',
})
export class JobAdd {
  private readonly api = inject(JobsApi);
  private readonly router = inject(Router);
  protected readonly statuses = JOB_STATUSES;
  readonly saveError = signal('');

  readonly model = signal<NewJob>({
    company: '',
    role: '',
    location: '',
    status: 'applied',
    appliedOn: formatDate(new Date(), 'yyyy-MM-dd', 'en-US'),
    notes: '',
  });

  readonly jobForm = form(this.model, (path) => {
    required(path.company, { message: 'Company is required' });
    required(path.role, { message: 'Role is required' });
    minLength(path.role, 2, { message: 'Role must be at least 2 characters' });
    required(path.appliedOn, { message: 'Date is required' });
  });

  onSubmit(event: Event): void {
    event.preventDefault();
    submit(this.jobForm, async () => {
      this.saveError.set('');
      try {
        await this.api.add(this.model());
        await this.router.navigateByUrl('/');
      } catch {
        this.saveError.set('Could not save the application. Is the API running?');
      }
    });
  }
}
