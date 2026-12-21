import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterOutlet } from '@angular/router';

import { CatalogService } from './data/catalog.service';
import { Loader } from './loader/loader';

@Component({
  selector: 'nova-store',
  templateUrl: './app.html',
  imports: [Loader, RouterOutlet, RouterLink],
})
export class App {
  readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);
  readonly booting = signal(true);

  search(value: string) {
    this.catalog.setQuery(value);
    if (this.router.url.split(/[?#]/)[0] !== '/') {
      void this.router.navigate(['/'], { fragment: 'catalogo' });
    }
  }

  showResults() {
    void this.router.navigate(['/'], { fragment: 'catalogo' });
  }
}
