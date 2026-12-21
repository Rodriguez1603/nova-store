import { Injectable, effect, signal } from '@angular/core';

export interface Reservation {
  code: string;
  productId: number;
  title: string;
  thumbnail: string;
  price: number;
  quantity: number;
  date: string;
  time: string;
  name: string;
  phone: string;
}

const storageKey = 'nova-reservations';

function readSaved(): Reservation[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function createCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const values = crypto.getRandomValues(new Uint32Array(6));
  return 'NV-' + Array.from(values, value => letters[value % letters.length]).join('');
}

@Injectable({ providedIn: 'root' })
export class ReservationService {
  readonly reservations = signal<Reservation[]>(readSaved());

  constructor() {
    effect(() => localStorage.setItem(storageKey, JSON.stringify(this.reservations())));
  }

  add(details: Omit<Reservation, 'code'>) {
    const reservation = { ...details, code: createCode() };
    this.reservations.update(list => [reservation, ...list]);
    return reservation;
  }

  cancel(code: string) {
    this.reservations.update(list => list.filter(item => item.code !== code));
  }
}
