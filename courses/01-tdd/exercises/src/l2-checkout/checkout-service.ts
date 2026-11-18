import type { CartRepository } from './cart-repository';
import { type CartLine, calculateTotals, type Totals } from './pricing';

export class InvalidLineError extends Error {
  constructor(readonly field: keyof CartLine) {
    super(`Invalid ${field}`);
    this.name = 'InvalidLineError';
  }
}

export class EmptyCartError extends Error {
  constructor(readonly cartId: string) {
    super(`Cart ${cartId} is empty`);
    this.name = 'EmptyCartError';
  }
}

export class CheckoutService {
  constructor(private readonly carts: CartRepository) {}

  addItem(cartId: string, line: CartLine): CartLine[] {
    if (typeof line.sku !== 'string' || line.sku.trim() === '') throw new InvalidLineError('sku');
    if (!Number.isInteger(line.quantity) || line.quantity < 1)
      throw new InvalidLineError('quantity');
    if (!Number.isInteger(line.unitPriceCents) || line.unitPriceCents < 0) {
      throw new InvalidLineError('unitPriceCents');
    }
    this.carts.addLine(cartId, { ...line, sku: line.sku.trim() });
    return this.carts.getLines(cartId);
  }

  removeItem(cartId: string, sku: string): boolean {
    return this.carts.removeLine(cartId, sku);
  }

  quote(cartId: string, discountCode?: string): Totals {
    const lines = this.carts.getLines(cartId);
    if (lines.length === 0) throw new EmptyCartError(cartId);
    return calculateTotals(lines, discountCode);
  }
}
