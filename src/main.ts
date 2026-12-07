import { Component, ElementRef, computed, provideZonelessChangeDetection, signal, viewChild } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';

import { Product, categories, price, label } from './products';
import { ProductCard } from './product-card';
import { Loader } from './loader';

const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const pageSize = 12;

@Component({
  selector: 'nova-store',
  templateUrl: './store.html',
  imports: [Loader, ProductCard],
})
class Store {
  readonly categories = categories;
  readonly products = signal<Product[]>([]);
  readonly state = signal<'loading' | 'ready' | 'error'>('loading');
  readonly query = signal('');
  readonly category = signal('');
  readonly sort = signal('featured');
  readonly shown = signal(pageSize);
  readonly booting = signal(true);
  readonly selected = signal<Product | null>(null);
  readonly photo = signal(0);
  readonly details = viewChild.required<ElementRef<HTMLDialogElement>>('details');
  readonly filtered = computed(() => {
    const terms = normalize(this.query()).trim().split(/\s+/);
    const category = categories.find(item => item.name === this.category());
    const matches = this.products().filter(product =>
      (!category || category.keys.includes(product.category)) &&
      terms.every(term => normalize(product.title).includes(term))
    );
    switch (this.sort()) {
      case 'low': return matches.sort((a, b) => a.price - b.price);
      case 'high': return matches.sort((a, b) => b.price - a.price);
      case 'name': return matches.sort((a, b) => a.title.localeCompare(b.title));
      default: return matches;
    }
  });

  constructor() {
    void this.load();
  }

  async load() {
    this.state.set('loading');
    try {
      const response = await fetch('https://dummyjson.com/products?limit=0', {
        signal: AbortSignal.timeout(12000),
      });
      if (!response.ok) throw new Error('Error de catálogo');
      const data: { products: Product[] } = await response.json();
      if (!Array.isArray(data.products)) throw new Error('Respuesta inválida');
      this.products.set(data.products);
      this.state.set('ready');
    } catch {
      this.state.set('error');
    }
  }

  readonly price = price;
  readonly label = label;

  setQuery(value: string) {
    this.query.set(value);
    this.shown.set(pageSize);
  }

  setCategory(value: string) {
    this.category.set(value);
    this.shown.set(pageSize);
  }

  setSort(value: string) {
    this.sort.set(value);
    this.shown.set(pageSize);
  }

  reset() {
    this.setQuery('');
    this.setCategory('');
    this.setSort('featured');
  }

  showDetails(product: Product) {
    this.selected.set(product);
    this.photo.set(0);
    this.details().nativeElement.showModal();
  }

  closeDetails() {
    this.details().nativeElement.close();
  }

  closeOnBackdrop(event: MouseEvent) {
    const dialog = this.details().nativeElement;
    const bounds = dialog.getBoundingClientRect();
    if (event.target === dialog &&
      (event.clientX < bounds.left || event.clientX > bounds.right ||
       event.clientY < bounds.top || event.clientY > bounds.bottom)) {
      this.closeDetails();
    }
  }
}

bootstrapApplication(Store, { providers: [provideZonelessChangeDetection()] }).catch(console.error);

