import { Component } from '@angular/core';
import { Header } from './header/header';
import { JobList } from './pages/job-list/job-list';

@Component({
  imports: [Header, JobList],
  selector: 'app-root',
  styleUrl: './app.css',
  templateUrl: './app.html',
})
export class App {}
