import { TestBed } from '@angular/core/testing';
import { App } from './app';

describe('App', () => {
  it('renders the header and the job list', () => {
    const fixture = TestBed.createComponent(App);
    fixture.detectChanges();
    const element = fixture.nativeElement as HTMLElement;

    expect(element.querySelector('h1')?.textContent).toContain('Job Tracker');
    expect(element.querySelector('app-job-list')).not.toBeNull();
  });
});
