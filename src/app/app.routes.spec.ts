import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from './app.config';
import { SEED_JOBS } from './seed-jobs';

describe('routes', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: appConfig.providers });
  });

  it('navigating to /jobs/2 shows that job', async () => {
    const harness = await RouterTestingHarness.create('/jobs/2');

    const job = SEED_JOBS.find((job) => job.id === '2')!;
    expect(harness.routeNativeElement?.textContent).toContain(job.company);
  });

  it('navigating to /jobs/999 shows not found', async () => {
    const harness = await RouterTestingHarness.create('/jobs/999');

    const element = harness.routeNativeElement!;
    expect(element.textContent).toContain('Application not found');
    const back = element.querySelector('a[href="/"]');
    expect(back?.textContent).toContain('Back to list');
  });

  it('navigating to /jobs/new shows the add page', async () => {
    const harness = await RouterTestingHarness.create('/jobs/new');

    expect(harness.routeNativeElement?.textContent).toContain('Add application');
  });

  it('unknown paths go to the list', async () => {
    await RouterTestingHarness.create('/nope');

    expect(TestBed.inject(Router).url).toBe('/');
  });
});
