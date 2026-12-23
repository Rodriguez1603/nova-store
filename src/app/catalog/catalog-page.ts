import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CatalogService } from '../data/catalog.service';
import { categories } from '../data/product';
import { SeoService } from '../data/seo.service';
import { ProductCard } from './product-card';

@Component({
  selector: 'nova-catalog-page',
  templateUrl: './catalog-page.html',
  imports: [ProductCard, RouterLink],
})
export class CatalogPage {
  readonly catalog = inject(CatalogService);
  readonly categories = categories;
  readonly skeletons = [1, 2, 3, 4];

  constructor() {
    inject(SeoService).update({
      title: 'NOVA Store | Catálogo de productos',
      description: 'Explora el catálogo de NOVA Store: tecnología, hogar, belleza y moda. Reserva en línea y recoge en tienda sin pago anticipado.',
      path: '/',
    });
  }

  select(name: string, tile: HTMLElement) {
    this.catalog.setCategory(name);
    tile.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'smooth' });
  }
}
