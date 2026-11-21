import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { App } from './app';
import { appConfig } from './app.config';

describe('App', () => {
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

  it('renders the header and the job list at /', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toContain('Job Tracker');
    expect(element.querySelector('app-job-list')).not.toBeNull();
    httpTesting.expectOne('http://localhost:3000/jobs').flush([]);
  });

  it('marks only the active header link', async () => {
    const fixture = TestBed.createComponent(App);
    await TestBed.inject(Router).navigateByUrl('/jobs/new');
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    const list = element.querySelector('header a[href="/"]')!;
    const add = element.querySelector('header a[href="/jobs/new"]')!;
    expect(add.classList).toContain('btn-primary');
    expect(list.classList).not.toContain('btn-primary');
    expect(element.querySelector('app-job-add')).not.toBeNull();
    httpTesting.expectOne('http://localhost:3000/jobs').flush([]);
  });
});
