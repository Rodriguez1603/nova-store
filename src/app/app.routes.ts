import { Routes } from '@angular/router';

import { CatalogPage } from './catalog/catalog-page';
import { ProductPage } from './product/product-page';
import { ReservationPage } from './reservation/reservation-page';
import { ReservationsPage } from './reservation/reservations-page';

export const routes: Routes = [
  { path: '', component: CatalogPage },
  { path: 'producto/:id', component: ProductPage },
  { path: 'reservar/:id', component: ReservationPage },
  { path: 'reservas', component: ReservationsPage },
  { path: '**', redirectTo: '' },
];
