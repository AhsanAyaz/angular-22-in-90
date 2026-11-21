import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { appConfig } from './app.config';
import { Job } from './job';

const JOB: Job = {
  id: '2',
  company: 'Bluefern Analytics',
  role: 'Angular Developer',
  location: 'Berlin, Germany',
  status: 'interview',
  appliedOn: '2026-10-21',
  notes: '',
};

describe('routes', () => {
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [...appConfig.providers, provideHttpClientTesting()],
    });
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTesting.verify();
  });

  it('navigating to /jobs/2 shows that job', async () => {
    const harness = await RouterTestingHarness.create('/jobs/2');
    expect(harness.routeNativeElement?.textContent).toContain('Loading application');

    httpTesting.expectOne('http://localhost:3000/jobs').flush([JOB]);
    httpTesting.expectOne('http://localhost:3000/jobs/2').flush(JOB);
    await harness.fixture.whenStable();

    expect(harness.routeNativeElement?.textContent).toContain(JOB.company);
  });

  it('detail page shows not found', async () => {
    const harness = await RouterTestingHarness.create('/jobs/999');
    httpTesting.expectOne('http://localhost:3000/jobs').flush([JOB]);
    httpTesting
      .expectOne('http://localhost:3000/jobs/999')
      .flush('Not Found', { status: 404, statusText: 'Not Found' });
    await harness.fixture.whenStable();

    const element = harness.routeNativeElement!;
    expect(element.textContent).toContain('Application not found');
    const back = element.querySelector('a[href="/"]');
    expect(back?.textContent).toContain('Back to list');
  });

  it('navigating to /jobs/new shows the add page', async () => {
    const harness = await RouterTestingHarness.create('/jobs/new');

    expect(harness.routeNativeElement?.textContent).toContain('Add application');
    httpTesting.expectOne('http://localhost:3000/jobs').flush([]);
  });

  it('unknown paths go to the list', async () => {
    await RouterTestingHarness.create('/nope');

    expect(TestBed.inject(Router).url).toBe('/');
    httpTesting.expectOne('http://localhost:3000/jobs').flush([]);
  });
});
