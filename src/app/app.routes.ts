import { Routes } from '@angular/router';

import { CatalogPage } from './catalog/catalog-page';
import { ProductPage } from './product/product-page';
import { ReservationPage } from './reservation/reservation-page';
import { ReservationsPage } from './reservation/reservations-page';

export const routes: Routes = [
  { path: '', component: CatalogPage, title: 'NOVA Store | Catálogo de productos' },
  { path: 'producto/:id', component: ProductPage },
  { path: 'reservar/:id', component: ReservationPage, title: 'Reservar | NOVA Store' },
  { path: 'reservas', component: ReservationsPage, title: 'Mis reservas | NOVA Store' },
  { path: '**', redirectTo: '' },
];
