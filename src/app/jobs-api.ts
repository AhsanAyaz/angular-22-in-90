import { HttpClient, httpResource } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { firstValueFrom } from 'rxjs';
import { API_URL, Job, JobStatus, NewJob } from './job';

@Service()
export class JobsApi {
  private readonly http = inject(HttpClient);

  readonly jobs = httpResource<Job[]>(() => `${API_URL}/jobs`, { defaultValue: [] });

  job(id: () => string) {
    return httpResource<Job>(() => `${API_URL}/jobs/${id()}`);
  }

  async add(job: NewJob): Promise<Job> {
    const added = await firstValueFrom(this.http.post<Job>(`${API_URL}/jobs`, job));
    this.jobs.reload();
    return added;
  }

  async updateStatus(id: string, status: JobStatus): Promise<Job> {
    const updated = await firstValueFrom(this.http.patch<Job>(`${API_URL}/jobs/${id}`, { status }));
    this.jobs.reload();
    return updated;
  }
}
