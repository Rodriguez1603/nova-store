import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';

import { drawReceipt } from '../data/receipt';
import { Reservation } from '../data/reservation.service';

@Component({
  selector: 'nova-receipt-dialog',
  templateUrl: './receipt-dialog.html',
  styleUrl: './receipt-dialog.css',
})
export class ReceiptDialog {
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  readonly receipt = signal<{ url: string; file: File; code: string } | null>(null);
  readonly canShare = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => this.release());
  }

  async open(booking: Reservation) {
    const blob = await drawReceipt(booking);
    if (!blob) return;
    this.release();
    const file = new File([blob], `reserva-${booking.code}.png`, { type: 'image/png' });
    this.receipt.set({ url: URL.createObjectURL(blob), file, code: booking.code });
    this.canShare.set(!!navigator.canShare?.({ files: [file] }));
    this.dialog().nativeElement.showModal();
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

  closeOnBackdrop(event: MouseEvent) {
    const dialog = this.dialog().nativeElement;
    if (event.target === dialog) dialog.close();
  }

  private release() {
    const receipt = this.receipt();
    if (receipt) URL.revokeObjectURL(receipt.url);
  }
}
