import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Product, hasDeal, label, originalPrice, price, stockLabel } from '../data/product';

@Component({
  selector: 'nova-product-card',
  templateUrl: './product-card.html',
  styleUrl: './product-card.css',
  imports: [RouterLink],
})
export class ProductCard {
  readonly product = input.required<Product>();
  readonly price = price;
  readonly label = label;
  readonly hasDeal = hasDeal;
  readonly originalPrice = originalPrice;
  readonly stockLabel = stockLabel;
}
