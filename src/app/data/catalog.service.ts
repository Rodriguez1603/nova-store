import { Injectable, computed, signal } from '@angular/core';
import { Product, categories } from './product';

const pageSize = 12;
const normalize = (value: string) => value.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();

@Injectable({ providedIn: 'root' })
export class CatalogService {
  readonly products = signal<Product[]>([]);
  readonly state = signal<'loading' | 'ready' | 'error'>('loading');

  readonly query = signal('');
  readonly category = signal('');
  readonly sort = signal('featured');
  readonly shown = signal(pageSize);

  private readonly searched = computed(() => {
    const terms = normalize(this.query()).trim().split(/\s+/);
    return this.products().filter(product => terms.every(term => normalize(product.title).includes(term)));
  });
  readonly counts = computed(() => {
    const list = this.searched();
    const counts: Record<string, number> = { '': list.length };
    for (const item of categories) counts[item.name] = list.filter(product => item.keys.includes(product.category)).length;
    return counts;
  });

  countLabel(name: string) {
    const total = this.counts()[name] ?? 0;
    return total === 1 ? '1 producto' : `${total} productos`;
  }

  readonly filtered = computed(() => {
    const category = categories.find(item => item.name === this.category());
    const matches = this.searched().filter(product => !category || category.keys.includes(product.category));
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
      if (!response.ok) throw new Error(`La API respondió ${response.status}`);
      const data: { products: Product[] } = await response.json();
      if (!Array.isArray(data.products)) throw new Error('Respuesta inválida de la API');
      this.products.set(data.products);
      this.state.set('ready');
    } catch (error) {
      console.error('No se pudo cargar el catálogo', error);
      this.state.set('error');
    }
  }

  find(id: number) {
    return this.products().find(product => product.id === id);
  }

  related(product: Product, count = 4) {
    return this.products()
      .filter(item => item.category === product.category && item.id !== product.id)
      .slice(0, count);
  }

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

  showMore() {
    this.shown.update(count => count + pageSize);
  }

  reset() {
    this.setQuery('');
    this.setCategory('');
    this.setSort('featured');
  }
}
