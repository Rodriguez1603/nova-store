import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';

import { CatalogService } from '../data/catalog.service';
import { categories } from '../data/product';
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

  showCategory(name: string, section: HTMLElement) {
    this.catalog.setCategory(this.catalog.category() === name ? '' : name);
    section.scrollIntoView();
  }
}
