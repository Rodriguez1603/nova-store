import { Injectable, computed, effect, signal } from '@angular/core';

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
const personKey = 'nova-person';
export const sessionMinutes = 30;

function readSaved(): Reservation[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '[]');
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function readSession(): Session | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(personKey) ?? 'null');
    const valid = saved && typeof saved.name === 'string' && typeof saved.phone === 'string' && typeof saved.until === 'number';
    return valid && saved.until > Date.now() ? saved : null;
  } catch {
    return null;
  }
}

function createCode() {
  const letters = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const values = crypto.getRandomValues(new Uint32Array(6));
  return 'NV-' + Array.from(values, value => letters[value % letters.length]).join('');
}

export interface Visit {
  key: string;
  date: string;
  time: string;
  name: string;
  items: Reservation[];
  total: number;
}

export interface Person {
  name: string;
  phone: string;
}

export interface Session extends Person {
  until: number;
}

const cleanName = (name: string) =>
  name.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ');
const firstName = (name: string) => cleanName(name).split(' ')[0];
const cleanPhone = (phone: string) => phone.replace(/\D/g, '');

export function formatPhone(value: string) {
  const digits = cleanPhone(value).slice(0, 8);
  return digits.length > 4 ? `${digits.slice(0, 4)} ${digits.slice(4)}` : digits;
}

export function samePerson(a: Person, b: Person) {
  return cleanPhone(a.phone).length === 8
    && cleanPhone(a.phone) === cleanPhone(b.phone)
    && firstName(a.name).length > 1
    && firstName(a.name) === firstName(b.name);
}

export function isPast(reservation: Reservation, now = new Date()) {
  return new Date(`${reservation.date}T${reservation.time}`) < now;
}

export function groupByVisit(list: Reservation[]): Visit[] {
  const visits = new Map<string, Visit>();
  for (const item of list) {
    const key = `${item.date} ${item.time} ${cleanPhone(item.phone)} ${firstName(item.name)}`;
    const visit = visits.get(key) ?? { key, date: item.date, time: item.time, name: item.name, items: [], total: 0 };
    visit.items.push(item);
    visit.total += item.price * item.quantity;
    visits.set(key, visit);
  }
  return [...visits.values()];
}

@Injectable({ providedIn: 'root' })
export class ReservationService {
  readonly reservations = signal<Reservation[]>(readSaved());
  readonly upcoming = computed(() => this.reservations().filter(item => !isPast(item)));

  readonly person = signal<Session | null>(readSession());
  readonly expired = signal(false);
  private timer?: ReturnType<typeof setTimeout>;
  readonly mine = computed(() => {
    const person = this.person();
    return person ? this.reservations().filter(item => samePerson(person, item)) : [];
  });
  readonly myUpcoming = computed(() => this.mine().filter(item => !isPast(item)));

  constructor() {
    effect(() => localStorage.setItem(storageKey, JSON.stringify(this.reservations())));
    effect(() => {
      const person = this.person();
      clearTimeout(this.timer);
      if (person) {
        sessionStorage.setItem(personKey, JSON.stringify(person));
        this.timer = setTimeout(() => this.end(), person.until - Date.now());
      } else {
        sessionStorage.removeItem(personKey);
      }
    });
  }

  identify(person: Person) {
    const found = this.reservations().some(item => samePerson(person, item));
    if (found) this.start({ name: person.name.trim(), phone: formatPhone(person.phone) });
    return found;
  }

  forget() {
    this.expired.set(false);
    this.person.set(null);
  }

  add(details: Omit<Reservation, 'code'>) {
    const reservation = { ...details, code: createCode() };
    this.reservations.update(list => [reservation, ...list]);
    this.start({ name: details.name, phone: details.phone });
    return reservation;
  }

  private start(person: Person) {
    this.expired.set(false);
    this.person.set({ ...person, until: Date.now() + sessionMinutes * 60_000 });
  }

  private end() {
    this.person.set(null);
    this.expired.set(true);
  }

  cancel(code: string) {
    this.reservations.update(list => list.filter(item => item.code !== code));
  }
}
