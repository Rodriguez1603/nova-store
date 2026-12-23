import { afterNextRender, Component, computed, DestroyRef, effect, inject, Injector, input, linkedSignal, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { pickupDays, formatDate } from '../data/availability';
import { CatalogService } from '../data/catalog.service';
import { price } from '../data/product';
import { formatPhone, Reservation, ReservationService, samePerson } from '../data/reservation.service';
import { SeoService } from '../data/seo.service';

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
  private readonly injector = inject(Injector);
  readonly receipt = signal<{ url: string; file: File } | null>(null);
  readonly canShare = signal(false);

  readonly product = computed(() => {
    const product = this.catalog.find(Number(this.id()));
    return product && product.stock > 0 ? product : undefined;
  });
  readonly days = computed(() => pickupDays(Number(this.id())));
  readonly myBookings = computed(() => {
    const person = { name: this.name(), phone: this.phone() };
    return this.reservations.upcoming().filter(item => item.date === this.date() && samePerson(person, item));
  });
  readonly repeatedTimes = computed(() => new Set(
    this.myBookings().filter(item => item.productId === Number(this.id())).map(item => item.time),
  ));
  readonly otherTimes = computed(() => new Set(
    this.myBookings().filter(item => item.productId !== Number(this.id())).map(item => item.time),
  ));
  readonly myTimes = computed(() => [...new Set(this.myBookings().map(item => item.time))].sort().join(', '));
  readonly joined = computed(() => this.myBookings().filter(item => item.time === this.time() && item.productId !== Number(this.id())));
  readonly maxQuantity = computed(() => Math.min(this.product()?.stock ?? 1, 5));

  readonly step = signal<Step>('schedule');
  readonly quantity = signal(1);
  readonly date = linkedSignal(() => this.days().find(day => day.open)?.iso ?? '');
  readonly time = linkedSignal({ source: this.date, computation: () => '' });
  readonly timeOpen = linkedSignal({ source: this.date, computation: () => true });
  readonly name = signal(this.reservations.person()?.name ?? '');
  readonly phone = signal(this.reservations.person()?.phone ?? '');
  readonly submitted = signal(false);
  readonly confirmed = signal<Reservation | null>(null);
  readonly copyState = signal<'idle' | 'ok' | 'error'>('idle');
  private copyTimer?: ReturnType<typeof setTimeout>;

  readonly weekdays = ['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'];
  readonly firstCell = computed(() => {
    const [year, month, day] = (this.days()[0]?.iso ?? '').split('-').map(Number);
    return year ? (new Date(year, month - 1, day).getDay() + 6) % 7 : 0;
  });
  readonly calendarCells = computed(() => [...Array(this.firstCell()).fill(null), ...this.days()]);
  readonly selectedDay = computed(() => this.days().find(day => day.iso === this.date()));
  readonly hasTakenSlots = computed(() => this.selectedDay()?.slots.some(slot => !slot.available) ?? false);
  readonly slotGroups = computed(() => {
    const slots = this.selectedDay()?.slots ?? [];
    const hour = (time: string) => Number(time.slice(0, 2));
    return [
      { name: 'Mañana', slots: slots.filter(slot => hour(slot.time) < 12) },
      { name: 'Tarde', slots: slots.filter(slot => hour(slot.time) >= 12) },
    ].filter(group => group.slots.length);
  });
  readonly total = computed(() => (this.product()?.price ?? 0) * this.quantity());
  readonly errors = computed(() => ({
    time: !this.time(),
    repeated: this.repeatedTimes().has(this.time()),
    name: this.name().trim().length < 3,
    phone: this.phone().replace(/\D/g, '').length !== 8,
  }));
  readonly valid = computed(() => !Object.values(this.errors()).some(Boolean));

  readonly price = price;
  readonly formatDate = formatDate;

  constructor() {
    inject(DestroyRef).onDestroy(() => {
      const receipt = this.receipt();
      if (receipt) URL.revokeObjectURL(receipt.url);
    });
    const seo = inject(SeoService);
    effect(() => {
      const product = this.product();
      seo.update({
        title: product ? `Reservar ${product.title} | NOVA Store` : 'Reservar | NOVA Store',
        description: 'Elige fecha y horario para recoger tu producto en tienda.',
        path: `/reservar/${this.id()}`,
        index: false,
      });
    });
  }

  changeQuantity(amount: number) {
    this.quantity.update(value => Math.min(this.maxQuantity(), Math.max(1, value + amount)));
  }

  setPhone(input: HTMLInputElement) {
    const formatted = formatPhone(input.value);
    input.value = formatted;
    this.phone.set(formatted);
  }

  review(form: HTMLFormElement) {
    this.submitted.set(true);
    if (this.valid()) {
      this.goTo('summary');
      return;
    }
    afterNextRender(() => {
      const error = form.querySelector('.error');
      const field = error?.closest('fieldset, label')?.querySelector<HTMLElement>('input, button:not(:disabled)');
      field?.focus({ preventScroll: true });
      error?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }, { injector: this.injector });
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

  pickTime(time: string) {
    this.time.set(time);
    if (!matchMedia('(max-width: 640px)').matches) return;
    this.timeOpen.set(false);
    afterNextRender(() => document.querySelector<HTMLElement>('.time-picked')?.focus({ preventScroll: true }), { injector: this.injector });
  }

  openTimes() {
    this.timeOpen.set(true);
    afterNextRender(() => document.querySelector<HTMLElement>('.slot[aria-pressed="true"]')?.focus(), { injector: this.injector });
  }

  closeOnBackdrop(event: MouseEvent, dialog: HTMLDialogElement) {
    if (event.target === dialog) dialog.close();
  }

  visitSize(booking: Reservation) {
    return this.reservations.upcoming()
      .filter(item => item.date === booking.date && item.time === booking.time && samePerson(booking, item)).length;
  }

  async copyCode(code: string) {
    try {
      await navigator.clipboard.writeText(code);
      this.copyState.set('ok');
    } catch {
      this.copyState.set('error');
    }
    clearTimeout(this.copyTimer);
    this.copyTimer = setTimeout(() => this.copyState.set('idle'), 2500);
  }

  async openReceipt(booking: Reservation, dialog: HTMLDialogElement) {
    const blob = await this.drawReceipt(booking);
    if (!blob) return;
    const old = this.receipt();
    if (old) URL.revokeObjectURL(old.url);
    const file = new File([blob], `reserva-${booking.code}.png`, { type: 'image/png' });
    this.receipt.set({ url: URL.createObjectURL(blob), file });
    this.canShare.set(!!navigator.canShare?.({ files: [file] }));
    dialog.showModal();
  }

  async share() {
    const receipt = this.receipt();
    if (!receipt) return;
    try {
      await navigator.share({ files: [receipt.file], title: 'Comprobante NOVA Store' });
    } catch {
      this.canShare.set(false);
    }
  }

  private drawReceipt(booking: Reservation): Promise<Blob | null> {
    const width = 640;
    const height = 760;
    const scale = 2;
    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    if (!ctx) return Promise.resolve(null);
    ctx.scale(scale, scale);
    const font = 'Inter, "Segoe UI", system-ui, sans-serif';

    ctx.fillStyle = '#F4F6F8';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#174B5B';
    ctx.fillRect(0, 0, width, 110);
    ctx.fillStyle = '#FFFFFF';
    ctx.font = `800 30px ${font}`;
    ctx.fillText('NOVA Store', 40, 58);
    ctx.font = `500 16px ${font}`;
    ctx.fillText('Comprobante de reservación', 40, 86);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#263238';
    ctx.font = `600 15px ${font}`;
    ctx.fillText('Tu código de reservación', width / 2, 158);
    ctx.fillStyle = '#E8F4F4';
    ctx.strokeStyle = '#329D9C';
    ctx.setLineDash([6, 4]);
    ctx.beginPath();
    ctx.roundRect(150, 176, width - 300, 72, 14);
    ctx.fill();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = '#174B5B';
    ctx.font = `800 34px ${font}`;
    ctx.fillText(booking.code, width / 2, 225);

    const rows: [string, string][] = [
      ['Producto', booking.title],
      ['Cantidad', String(booking.quantity)],
      ['Fecha', formatDate(booking.date)],
      ['Hora', booking.time],
      ['Lugar', 'Tienda NOVA Store'],
      ['A nombre de', booking.name],
      ['Teléfono', booking.phone],
    ];
    ctx.textAlign = 'left';
    let y = 300;
    for (const [label, value] of rows) {
      ctx.fillStyle = '#5B6B73';
      ctx.font = `500 16px ${font}`;
      ctx.fillText(label, 40, y);
      ctx.fillStyle = '#263238';
      ctx.font = `700 16px ${font}`;
      ctx.textAlign = 'right';
      ctx.fillText(this.fit(ctx, value, 380), width - 40, y);
      ctx.textAlign = 'left';
      ctx.fillStyle = '#DCE3E6';
      ctx.fillRect(40, y + 16, width - 80, 1);
      y += 46;
    }

    ctx.fillStyle = '#E8F4F4';
    ctx.beginPath();
    ctx.roundRect(40, y, width - 80, 60, 12);
    ctx.fill();
    ctx.fillStyle = '#174B5B';
    ctx.font = `800 18px ${font}`;
    ctx.fillText('Total al recoger', 60, y + 37);
    ctx.textAlign = 'right';
    ctx.fillText(price(booking.price * booking.quantity), width - 60, y + 37);

    ctx.textAlign = 'center';
    ctx.fillStyle = '#5B6B73';
    ctx.font = `500 14px ${font}`;
    ctx.fillText('Presenta este código en caja. Pagas al recoger.', width / 2, height - 36);

    return new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
  }

  private fit(ctx: CanvasRenderingContext2D, text: string, max: number) {
    if (ctx.measureText(text).width <= max) return text;
    while (text.length && ctx.measureText(`${text}…`).width > max) text = text.slice(0, -1);
    return `${text.trimEnd()}…`;
  }

  goTo(step: Step) {
    this.step.set(step);
    window.scrollTo({ top: 0 });
  }
}
