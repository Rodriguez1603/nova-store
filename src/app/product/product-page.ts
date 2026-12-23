import { Location } from '@angular/common';
import { Component, computed, effect, inject, input, linkedSignal, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { ProductCard } from '../catalog/product-card';
import { formatDate, pickupDays } from '../data/availability';
import { CatalogService } from '../data/catalog.service';
import { categories, hasDeal, label, originalPrice, price, Product, stockLabel } from '../data/product';
import { SeoService } from '../data/seo.service';

const reviewDate = new Intl.DateTimeFormat('es-GT', { day: 'numeric', month: 'short', year: 'numeric' });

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
  readonly turn = signal(0);

  readonly firstPickup = computed(() => {
    const product = this.product();
    if (!product || product.stock === 0) return undefined;
    const days = pickupDays(product.id);
    const index = days.findIndex(day => day.open);
    if (index < 0) return undefined;
    const slot = days[index].slots.find(item => item.available);
    const day = index === 0 ? 'Hoy' : index === 1 ? 'Mañana' : formatDate(days[index].iso);
    return `${day}, ${slot?.time}`;
  });

  readonly ratingBars = computed(() => {
    const reviews = this.product()?.reviews ?? [];
    return [5, 4, 3, 2, 1].map(stars => {
      const count = reviews.filter(review => Math.round(review.rating) === stars).length;
      return { stars, count, percent: reviews.length ? (count / reviews.length) * 100 : 0 };
    });
  });

  readonly price = price;
  readonly label = label;
  readonly hasDeal = hasDeal;
  readonly originalPrice = originalPrice;
  readonly stockLabel = stockLabel;

  constructor() {
    const seo = inject(SeoService);
    effect(() => {
      const product = this.product();
      const path = `/producto/${this.id()}`;
      if (product) {
        seo.update({
          title: `${product.title} | NOVA Store`,
          description: `${product.description} Reserva en línea y recoge en tienda.`,
          path,
          image: product.thumbnail,
          type: 'product',
          schema: this.schema(product, path),
        });
      } else if (this.catalog.state() === 'ready') {
        seo.update({ title: 'Producto no encontrado | NOVA Store', description: 'Este producto no está disponible.', path, index: false });
      }
    });
  }

  private schema(product: Product, path: string) {
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.title,
      description: product.description,
      image: product.images,
      sku: product.sku,
      category: label(product.category),
      ...(product.brand && { brand: { '@type': 'Brand', name: product.brand } }),
      ...(product.reviews?.length && {
        aggregateRating: { '@type': 'AggregateRating', ratingValue: product.rating.toFixed(1), reviewCount: product.reviews.length },
      }),
      offers: {
        '@type': 'Offer',
        url: location.origin + path,
        price: product.price.toFixed(2),
        priceCurrency: 'USD',
        availability: product.stock > 0 ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      },
    };
  }

  showPhoto(index: number) {
    if (index === this.photo()) return;
    this.turn.set(index > this.photo() ? 1 : -1);
    this.photo.set(index);
  }

  back() {
    if (this.router.lastSuccessfulNavigation?.previousNavigation) {
      this.location.back();
    } else {
      void this.router.navigate(['/'], { fragment: 'catalogo' });
    }
  }

  closeOnBackdrop(event: MouseEvent, dialog: HTMLDialogElement) {
    if (event.target === dialog) dialog.close();
  }

  initials(name: string) {
    return name.split(' ').slice(0, 2).map(part => part[0]).join('');
  }

  reviewDate(iso: string) {
    return reviewDate.format(new Date(iso)).replace('.', '');
  }

  showGroup(name: string) {
    this.catalog.setQuery('');
    this.catalog.setCategory(name);
  }
}
