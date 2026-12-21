import { Routes } from '@angular/router';

import { CatalogPage } from './catalog/catalog-page';
import { ProductPage } from './product/product-page';

export const routes: Routes = [
  { path: '', component: CatalogPage, title: 'NOVA Store | Catálogo de productos' },
  { path: 'producto/:id', component: ProductPage },
  { path: '**', redirectTo: '' },
];
