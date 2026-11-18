import { describe, expect, test } from 'vitest';
import { splitBill } from '../src/l5-bug-hunt/split-bill';

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe('splitBill', () => {
  test('the reported case adds up to the grand total', () => {
    expect(splitBill(10000, 3, 15)).toEqual([3834, 3833, 3833]);
  });

  test('even splits', () => {
    expect(splitBill(9000, 3)).toEqual([3000, 3000, 3000]);
  });

  test('extra cents go to the first people', () => {
    expect(splitBill(1001, 4)).toEqual([251, 250, 250, 250]);
    expect(splitBill(1003, 4)).toEqual([251, 251, 251, 250]);
  });

  test('tip defaults to zero', () => {
    expect(splitBill(100, 2)).toEqual([50, 50]);
  });

  test('tip is rounded to whole cents, halves up', () => {
    // 999 × 15% = 149.85 → 150; 1150 × 10% = 115 exactly; 1005 × 10% = 100.5 → 101
    expect(sum(splitBill(999, 1, 15))).toBe(1149);
    expect(sum(splitBill(1150, 1, 10))).toBe(1265);
    expect(sum(splitBill(1005, 1, 10))).toBe(1106);
  });

  test('all shares are whole cents', () => {
    for (const share of splitBill(999, 7, 12.5)) expect(Number.isInteger(share)).toBe(true);
  });

  test('a zero bill splits to zeros', () => {
    expect(splitBill(0, 3, 20)).toEqual([0, 0, 0]);
  });

  test('one person pays everything', () => {
    expect(splitBill(1234, 1, 0)).toEqual([1234]);
  });

  test('invariant: sum is exact and shares differ by at most one cent, descending', () => {
    for (const total of [0, 1, 7, 99, 100, 101, 999, 1234, 10000, 99999]) {
      for (const people of [1, 2, 3, 4, 6, 7, 11]) {
        for (const tip of [0, 10, 12.5, 15, 18, 20]) {
          const shares = splitBill(total, people, tip);
          const expectedTip = Math.round((total * tip) / 100);
          expect(shares).toHaveLength(people);
          expect(sum(shares)).toBe(total + expectedTip);
          const max = Math.max(...shares);
          const min = Math.min(...shares);
          expect(max - min).toBeLessThanOrEqual(1);
          expect([...shares].sort((a, b) => b - a)).toEqual(shares);
        }
      }
    }
  });

  describe('invalid input throws RangeError', () => {
    test.each([
      ['negative total', -1, 2, 0],
      ['fractional total', 10.5, 2, 0],
      ['NaN total', Number.NaN, 2, 0],
      ['zero people', 100, 0, 0],
      ['negative people', 100, -2, 0],
      ['fractional people', 100, 2.5, 0],
      ['NaN people', 100, Number.NaN, 0],
      ['negative tip', 100, 2, -5],
      ['NaN tip', 100, 2, Number.NaN],
      ['infinite tip', 100, 2, Number.POSITIVE_INFINITY],
    ])('%s', (_label, total, people, tip) => {
      expect(() => splitBill(total, people, tip)).toThrow(RangeError);
    });
  });
});
