import type { CartLine } from './pricing';

/** In-memory cart storage. Adding a SKU that's already in the cart increases its quantity. */
export class CartRepository {
  readonly #carts = new Map<string, CartLine[]>();

  getLines(cartId: string): CartLine[] {
    return (this.#carts.get(cartId) ?? []).map((line) => ({ ...line }));
  }

  addLine(cartId: string, line: CartLine): void {
    const lines = this.#carts.get(cartId) ?? [];
    const existing = lines.find((l) => l.sku === line.sku);
    if (existing) {
      existing.quantity += line.quantity;
      existing.unitPriceCents = line.unitPriceCents;
    } else {
      lines.push({ ...line });
    }
    this.#carts.set(cartId, lines);
  }

  removeLine(cartId: string, sku: string): boolean {
    const lines = this.#carts.get(cartId);
    if (!lines) return false;
    const index = lines.findIndex((l) => l.sku === sku);
    if (index === -1) return false;
    lines.splice(index, 1);
    return true;
  }
}
