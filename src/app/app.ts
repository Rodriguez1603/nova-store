import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { CatalogService } from './data/catalog.service';
import { ReservationService } from './data/reservation.service';
import { Loader } from './loader/loader';

@Component({
  selector: 'nova-store',
  templateUrl: './app.html',
  imports: [Loader, RouterOutlet, RouterLink, RouterLinkActive],
})
export class App {
  readonly catalog = inject(CatalogService);
  readonly reservations = inject(ReservationService).reservations;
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
