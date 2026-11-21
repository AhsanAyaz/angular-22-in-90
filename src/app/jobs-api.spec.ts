import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Job, NewJob } from './job';
import { JobsApi } from './jobs-api';

const JOBS: Job[] = [
  {
    id: '1',
    company: 'Northwind Robotics',
    role: 'Frontend Engineer',
    location: 'Remote',
    status: 'applied',
    appliedOn: '2026-11-02',
    notes: '',
  },
  {
    id: '2',
    company: 'Bluefern Analytics',
    role: 'Angular Developer',
    location: 'Berlin, Germany',
    status: 'interview',
    appliedOn: '2026-10-21',
    notes: '',
  },
];

describe('JobsApi', () => {
  let api: JobsApi;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClientTesting()] });
    api = TestBed.inject(JobsApi);
    httpTesting = TestBed.inject(HttpTestingController);
    TestBed.tick();
    httpTesting.expectOne('http://localhost:3000/jobs').flush(JOBS);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('loads jobs', () => {
    expect(api.jobs.value().length).toBe(2);
  });

  it('add posts then reloads', async () => {
    const newJob: NewJob = {
      company: 'Mossbyte Games',
      role: 'Web Platform Engineer',
      location: 'Lisbon, Portugal',
      status: 'applied',
      appliedOn: '2026-11-09',
      notes: '',
    };

    const added = api.add(newJob);
    const post = httpTesting.expectOne({ method: 'POST', url: 'http://localhost:3000/jobs' });
    expect(post.request.body).toEqual(newJob);
    post.flush({ ...newJob, id: '3' });
    expect(await added).toEqual({ ...newJob, id: '3' });
    TestBed.tick();

    httpTesting.expectOne({ method: 'GET', url: 'http://localhost:3000/jobs' });
  });

  it('updateStatus patches then reloads', async () => {
    const updated = api.updateStatus('1', 'offer');
    const patch = httpTesting.expectOne({ method: 'PATCH', url: 'http://localhost:3000/jobs/1' });
    expect(patch.request.body).toEqual({ status: 'offer' });
    patch.flush({ ...JOBS[0], status: 'offer' });
    expect((await updated).status).toBe('offer');
    TestBed.tick();

    httpTesting.expectOne({ method: 'GET', url: 'http://localhost:3000/jobs' });
  });
});
