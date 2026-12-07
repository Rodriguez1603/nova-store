import { Component, input, output } from '@angular/core';
import { Product, price, label } from './products';

@Component({
  selector: 'nova-product-card',
  host: { class: 'product' },
  template: `
    <button class="product-link" type="button" (click)="open.emit(product())" [attr.aria-label]="'Ver detalle de ' + product().title">
      <span class="product-image"><img [src]="product().thumbnail" alt="" loading="lazy" decoding="async" width="240" height="240"></span>
      <span class="product-body">
        <span class="product-category">{{ label(product().category) }}</span>
        <strong class="product-title">{{ product().title }}</strong>
        <span class="product-bottom"><strong>{{ price(product().price) }}</strong></span>
        <span class="product-action">Ver detalle <span aria-hidden="true">↗</span></span>
      </span>
    </button>
  `,
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly open = output<Product>();
  readonly price = price;
  readonly label = label;
}
