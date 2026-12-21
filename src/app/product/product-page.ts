import { Location } from '@angular/common';
import { Component, computed, effect, inject, input, linkedSignal } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { Router, RouterLink } from '@angular/router';

import { ProductCard } from '../catalog/product-card';
import { CatalogService } from '../data/catalog.service';
import { categories, hasDeal, label, originalPrice, price, stockLabel } from '../data/product';

@Component({
  selector: 'nova-product-page',
  templateUrl: './product-page.html',
  styleUrl: './product-page.css',
  imports: [RouterLink, ProductCard],
})
export class ProductPage {
  readonly id = input.required<string>();

  readonly catalog = inject(CatalogService);
  private readonly router = inject(Router);
  private readonly location = inject(Location);

  readonly product = computed(() => this.catalog.find(Number(this.id())));
  readonly related = computed(() => {
    const product = this.product();
    return product ? this.catalog.related(product) : [];
  });
  readonly group = computed(() => categories.find(item => item.keys.includes(this.product()?.category ?? '')));
  readonly photo = linkedSignal({ source: this.product, computation: () => 0 });

  readonly price = price;
  readonly label = label;
  readonly hasDeal = hasDeal;
  readonly originalPrice = originalPrice;
  readonly stockLabel = stockLabel;

  constructor() {
    const title = inject(Title);
    effect(() => {
      const product = this.product();
      if (product) title.setTitle(`${product.title} | NOVA Store`);
    });
  }

  back() {
    if (this.router.lastSuccessfulNavigation?.previousNavigation) {
      this.location.back();
    } else {
      void this.router.navigate(['/'], { fragment: 'catalogo' });
    }
  }

  showGroup(name: string) {
    this.catalog.setQuery('');
    this.catalog.setCategory(name);
  }
}
