import { Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { formatDate } from '../data/availability';
import { price } from '../data/product';
import { formatPhone, groupByVisit, isPast, Reservation, ReservationService } from '../data/reservation.service';
import { SeoService } from '../data/seo.service';
import { ReceiptDialog } from './receipt-dialog';

const byPickup = (a: Reservation, b: Reservation) => `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`);

@Component({
  selector: 'nova-reservations-page',
  templateUrl: './reservations-page.html',
  styleUrl: './reservations-page.css',
  imports: [RouterLink, ReceiptDialog],
})
export class ReservationsPage {
  readonly service = inject(ReservationService);
  readonly cancelling = signal('');
  readonly copied = signal('');
  private copyTimer?: ReturnType<typeof setTimeout>;
  readonly price = price;
  readonly formatDate = formatDate;

  readonly name = signal('');
  readonly phone = signal('');
  readonly submitted = signal(false);
  readonly notFound = signal(false);
  readonly errors = computed(() => ({
    name: this.name().trim().length < 2,
    phone: this.phone().replace(/\D/g, '').length !== 8,
  }));

  private readonly now = new Date();
  readonly sections = computed(() => {
    const list = [...this.service.mine()].sort(byPickup);
    const upcoming = list.filter(item => !isPast(item, this.now));
    const past = list.filter(item => isPast(item, this.now)).reverse();
    return [
      { id: 'proximas', title: 'Próximas', past: false, visits: groupByVisit(upcoming) },
      { id: 'pasadas', title: 'Pasadas', past: true, visits: groupByVisit(past) },
    ].filter(section => !section.past || section.visits.length);
  });

  constructor() {
    inject(SeoService).update({
      title: 'Mis reservas | NOVA Store',
      description: 'Consulta y cancela tus reservas para recoger en tienda.',
      path: '/reservas',
      index: false,
    });
  }

  setPhone(input: HTMLInputElement) {
    input.value = formatPhone(input.value);
    this.phone.set(input.value);
    this.notFound.set(false);
  }

  lookup() {
    this.submitted.set(true);
    const { name, phone } = this.errors();
    if (name || phone) return;
    this.notFound.set(!this.service.identify({ name: this.name(), phone: this.phone() }));
  }

  forget() {
    this.service.forget();
    this.name.set('');
    this.phone.set('');
    this.submitted.set(false);
    this.notFound.set(false);
  }

  async copy(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      this.copied.set(code);
    } catch {
      this.copied.set('');
    }
    clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copied.set(''), 2500);
  }

  cancel(code: string) {
    this.service.cancel(code);
    this.cancelling.set('');
  }
}
