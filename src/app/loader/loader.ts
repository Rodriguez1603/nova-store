import { Component, DestroyRef, effect, inject, input, output, signal } from '@angular/core';

@Component({
  selector: 'nova-loader',
  templateUrl: './loader.html',
})
export class Loader {
  readonly ready = input(false);
  readonly finished = output();

  private readonly minTime = 2100;
  private readonly exitTime = 450;
  private readonly start = performance.now();
  private timer?: number;

  readonly nova = [...'NOVA'];
  readonly store = [...'STORE'];
  readonly visible = signal(true);
  readonly leaving = signal(false);

  constructor() {
    inject(DestroyRef).onDestroy(() => window.clearTimeout(this.timer));

    effect(() => {
      if (!this.ready() || this.timer) return;
      const wait = Math.max(0, this.minTime - (performance.now() - this.start));
      this.timer = window.setTimeout(() => {
        this.leaving.set(true);
        this.timer = window.setTimeout(() => {
          this.visible.set(false);
          this.finished.emit();
        }, this.exitTime);
      }, wait);
    });
  }
}
