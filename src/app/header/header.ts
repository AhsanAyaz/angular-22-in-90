import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  imports: [RouterLink, RouterLinkActive],
  selector: 'app-header',
  template: `
    <header class="navbar bg-base-200 px-6 shadow">
      <h1 class="text-xl font-bold">Job Tracker</h1>
      <nav class="ml-auto flex gap-2">
        <a
          class="btn btn-ghost"
          routerLink="/"
          routerLinkActive="btn-primary"
          [routerLinkActiveOptions]="{ exact: true }"
        >
          Applications
        </a>
        <a class="btn btn-ghost" routerLink="/jobs/new" routerLinkActive="btn-primary">
          Add application
        </a>
      </nav>
    </header>
  `,
})
export class Header {}
