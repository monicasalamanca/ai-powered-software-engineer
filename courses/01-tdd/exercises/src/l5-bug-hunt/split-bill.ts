/**
 * Splits a restaurant bill (plus tip) between people, in whole cents.
 *
 * Intended behaviour (from the product spec):
 * - tip = totalCents × tipPercent / 100, rounded to the nearest cent (halves round up)
 * - The shares are whole cents and add up EXACTLY to totalCents + tip.
 * - Shares differ by at most 1 cent; any extra cents go to the first people in the list.
 * - totalCents: integer ≥ 0. people: integer ≥ 1. tipPercent: finite number ≥ 0, default 0.
 *   Anything else throws a RangeError.
 */
export function splitBill(totalCents: number, people: number, tipPercent = 0): number[] {
  if (totalCents < 0) throw new RangeError('totalCents must be >= 0');
  const tip = totalCents * (tipPercent / 100);
  const grandTotal = totalCents + tip;
  const share = Math.round(grandTotal / people);
  return Array.from({ length: people }, () => share);
}
