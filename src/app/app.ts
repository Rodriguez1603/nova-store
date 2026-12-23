import { ViewportScroller } from '@angular/common';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { CatalogService } from './data/catalog.service';
import { categories } from './data/product';
import { ReservationService } from './data/reservation.service';
import { Loader } from './loader/loader';

@Component({
  selector: 'nova-store',
  templateUrl: './app.html',
  imports: [Loader, RouterOutlet, RouterLink, RouterLinkActive],
  host: {
    '(document:click)': 'closeOnOutside($event)',
    '(document:keydown.escape)': 'closeMenu(true)',
  },
})
export class App {
  readonly catalog = inject(CatalogService);
  readonly reservations = inject(ReservationService).myUpcoming;
  private readonly router = inject(Router);
  readonly booting = signal(true);
  readonly categories = categories;
  readonly menuOpen = signal(false);
  private readonly menu = viewChild.required<ElementRef<HTMLElement>>('menu');

  constructor() {
    inject(ViewportScroller).setOffset(() => {
      const header = document.querySelector<HTMLElement>('.site-header');
      const sticky = header && getComputedStyle(header).position === 'sticky';
      return [0, sticky ? header.offsetHeight + 16 : 0];
    });
  }

  search(value: string) {
    this.catalog.setQuery(value);
    if (this.router.url.split(/[?#]/)[0] !== '/') {
      void this.router.navigate(['/'], { fragment: 'catalogo' });
    }
  }

  showResults() {
    void this.router.navigate(['/'], { fragment: 'catalogo' });
  }

  pickCategory(name: string) {
    this.catalog.setCategory(name);
    this.menuOpen.set(false);
    this.showResults();
  }

  closeMenu(focusTrigger = false) {
    if (!this.menuOpen()) return;
    this.menuOpen.set(false);
    if (focusTrigger) this.menu().nativeElement.querySelector('button')?.focus();
  }

  closeOnOutside(event: Event) {
    if (!this.menu().nativeElement.contains(event.target as Node)) this.closeMenu();
  }
}
