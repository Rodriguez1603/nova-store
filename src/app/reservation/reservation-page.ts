import { Component, computed, inject, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { pickupDays, formatDate } from '../data/availability';
import { CatalogService } from '../data/catalog.service';
import { price } from '../data/product';
import { Reservation, ReservationService } from '../data/reservation.service';

type Step = 'schedule' | 'summary' | 'done';

@Component({
  selector: 'nova-reservation-page',
  templateUrl: './reservation-page.html',
  styleUrl: './reservation-page.css',
  imports: [RouterLink],
})
export class ReservationPage {
  readonly id = input.required<string>();

  readonly catalog = inject(CatalogService);
  private readonly reservations = inject(ReservationService);

  readonly product = computed(() => {
    const product = this.catalog.find(Number(this.id()));
    return product && product.stock > 0 ? product : undefined;
  });
  readonly days = computed(() => pickupDays(Number(this.id())));
  readonly maxQuantity = computed(() => Math.min(this.product()?.stock ?? 1, 5));

  readonly step = signal<Step>('schedule');
  readonly quantity = signal(1);
  readonly date = linkedSignal(() => this.days().find(day => day.open)?.iso ?? '');
  readonly time = linkedSignal({ source: this.date, computation: () => '' });
  readonly name = signal('');
  readonly phone = signal('');
  readonly submitted = signal(false);
  readonly confirmed = signal<Reservation | null>(null);

  readonly selectedDay = computed(() => this.days().find(day => day.iso === this.date()));
  readonly total = computed(() => (this.product()?.price ?? 0) * this.quantity());
  readonly errors = computed(() => ({
    time: !this.time(),
    name: this.name().trim().length < 3,
    phone: this.phone().replace(/\D/g, '').length !== 8,
  }));
  readonly valid = computed(() => !Object.values(this.errors()).some(Boolean));

  readonly price = price;
  readonly formatDate = formatDate;

  changeQuantity(amount: number) {
    this.quantity.update(value => Math.min(this.maxQuantity(), Math.max(1, value + amount)));
  }

  review() {
    this.submitted.set(true);
    if (this.valid()) this.goTo('summary');
  }

  confirm() {
    const product = this.product();
    if (!product) return;
    this.confirmed.set(this.reservations.add({
      productId: product.id,
      title: product.title,
      thumbnail: product.thumbnail,
      price: product.price,
      quantity: this.quantity(),
      date: this.date(),
      time: this.time(),
      name: this.name().trim(),
      phone: this.phone().trim(),
    }));
    this.goTo('done');
  }

  goTo(step: Step) {
    this.step.set(step);
    window.scrollTo({ top: 0 });
  }
}
