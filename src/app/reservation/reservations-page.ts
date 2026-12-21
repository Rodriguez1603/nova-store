import { Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { formatDate } from '../data/availability';
import { price } from '../data/product';
import { ReservationService } from '../data/reservation.service';

@Component({
  selector: 'nova-reservations-page',
  templateUrl: './reservations-page.html',
  styleUrl: './reservations-page.css',
  imports: [RouterLink],
})
export class ReservationsPage {
  readonly service = inject(ReservationService);
  readonly cancelling = signal('');
  readonly price = price;
  readonly formatDate = formatDate;

  cancel(code: string) {
    this.service.cancel(code);
    this.cancelling.set('');
  }
}
