import { Component, model } from '@angular/core';

@Component({
  imports: [],
  selector: 'app-search-box',
  template: `
    <input
      #search
      type="search"
      class="input mb-4 w-full"
      data-testid="search-input"
      placeholder="Search company or role"
      [value]="query()"
      (input)="query.set(search.value)"
    />
  `,
})
export class SearchBox {
  readonly query = model('');
}
