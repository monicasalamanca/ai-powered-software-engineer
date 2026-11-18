export interface CartLine {
  sku: string;
  unitPriceCents: number;
  quantity: number;
}

export interface Totals {
  subtotalCents: number;
  discountCents: number;
  taxCents: number;
  totalCents: number;
}

export const TAX_RATE = 0.08;

export class UnknownDiscountError extends Error {
  constructor(readonly code: string) {
    super(`Unknown discount code: ${code}`);
    this.name = 'UnknownDiscountError';
  }
}

/** Tax applies to the subtotal AFTER the discount. Each step rounds to whole cents. */
export function calculateTotals(lines: readonly CartLine[], discountCode?: string): Totals {
  const subtotalCents = lines.reduce((sum, line) => sum + line.unitPriceCents * line.quantity, 0);
  const discountCents = discountFor(subtotalCents, discountCode);
  const taxableCents = subtotalCents - discountCents;
  const taxCents = Math.round(taxableCents * TAX_RATE);
  return { subtotalCents, discountCents, taxCents, totalCents: taxableCents + taxCents };
}

function discountFor(subtotalCents: number, code: string | undefined): number {
  if (code === undefined) return 0;
  switch (code.trim().toUpperCase()) {
    case 'SAVE10':
      return Math.round(subtotalCents * 0.1);
    case 'FLAT5':
      return subtotalCents >= 2000 ? 500 : 0;
    case 'BULK15':
      return subtotalCents >= 10000 ? Math.round(subtotalCents * 0.15) : 0;
    default:
      throw new UnknownDiscountError(code);
  }
}
