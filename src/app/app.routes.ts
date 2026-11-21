import { Routes } from '@angular/router';
import { JobList } from './pages/job-list/job-list';

export const routes: Routes = [
  { path: '', component: JobList },
  {
    path: 'jobs/new',
    loadComponent: () => import('./pages/job-add/job-add').then((m) => m.JobAdd),
  },
  {
    path: 'jobs/:id',
    loadComponent: () => import('./pages/job-detail/job-detail').then((m) => m.JobDetail),
  },
  { path: '**', redirectTo: '' },
];
