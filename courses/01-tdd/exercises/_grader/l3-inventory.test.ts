import { beforeEach, describe, expect, test } from 'vitest';
import {
  DuplicateSkuError,
  InsufficientStockError,
  InventoryRepository,
  InventoryService,
  type Product,
  ProductNotFoundError,
  ValidationError,
} from '../src/l3-inventory/index';

const mug = (): Product => ({ sku: 'MUG-01', name: 'Mug', priceCents: 1200, stock: 5 });
const pen = (): Product => ({ sku: 'PEN-01', name: 'Pen', priceCents: 150, stock: 40 });
const cap = (): Product => ({ sku: 'CAP-01', name: 'Cap', priceCents: 1800, stock: 0 });

function caught(fn: () => unknown): unknown {
  try {
    fn();
  } catch (error) {
    return error;
  }
  throw new Error('Expected function to throw');
}

describe('InventoryRepository', () => {
  let repo: InventoryRepository;
  beforeEach(() => {
    repo = new InventoryRepository();
  });

  test('create returns the product and makes it retrievable', () => {
    expect(repo.create(mug())).toEqual(mug());
    expect(repo.get('MUG-01')).toEqual(mug());
  });

  test('create rejects a duplicate sku and keeps the original', () => {
    repo.create(mug());
    const error = caught(() => repo.create({ ...mug(), name: 'Other' }));
    expect(error).toBeInstanceOf(DuplicateSkuError);
    expect(error).toMatchObject({ sku: 'MUG-01' });
    expect(repo.get('MUG-01')?.name).toBe('Mug');
  });

  test('get returns undefined for an unknown sku', () => {
    expect(repo.get('NOPE')).toBeUndefined();
  });

  test('list is empty initially', () => {
    expect(repo.list()).toEqual([]);
  });

  test('list is sorted by sku ascending', () => {
    repo.create(pen());
    repo.create(mug());
    repo.create(cap());
    expect(repo.list().map((p) => p.sku)).toEqual(['CAP-01', 'MUG-01', 'PEN-01']);
  });

  test('update changes only the given fields', () => {
    repo.create(mug());
    expect(repo.update('MUG-01', { priceCents: 999 })).toEqual({ ...mug(), priceCents: 999 });
    expect(repo.get('MUG-01')).toEqual({ ...mug(), priceCents: 999 });
  });

  test('update of an unknown sku throws ProductNotFoundError', () => {
    const error = caught(() => repo.update('NOPE', { stock: 1 }));
    expect(error).toBeInstanceOf(ProductNotFoundError);
    expect(error).toMatchObject({ sku: 'NOPE' });
  });

  test('update cannot change the sku', () => {
    repo.create(mug());
    repo.update('MUG-01', { name: 'Big mug', sku: 'HACK' } as never);
    expect(repo.get('MUG-01')).toEqual({ ...mug(), name: 'Big mug' });
    expect(repo.get('HACK')).toBeUndefined();
  });

  test('delete returns true then false, and removes the product', () => {
    repo.create(mug());
    expect(repo.delete('MUG-01')).toBe(true);
    expect(repo.get('MUG-01')).toBeUndefined();
    expect(repo.delete('MUG-01')).toBe(false);
  });

  test('delete of an unknown sku returns false', () => {
    expect(repo.delete('NOPE')).toBe(false);
  });

  describe('no aliasing', () => {
    test('mutating the input to create does not change stored state', () => {
      const input = mug();
      repo.create(input);
      input.stock = 999;
      expect(repo.get('MUG-01')?.stock).toBe(5);
    });
    test('mutating the result of create does not change stored state', () => {
      const created = repo.create(mug());
      created.stock = 999;
      expect(repo.get('MUG-01')?.stock).toBe(5);
    });
    test('mutating the result of get does not change stored state', () => {
      repo.create(mug());
      const got = repo.get('MUG-01');
      if (got) got.stock = 999;
      expect(repo.get('MUG-01')?.stock).toBe(5);
    });
    test('mutating the result of list does not change stored state', () => {
      repo.create(mug());
      const [first] = repo.list();
      if (first) first.stock = 999;
      expect(repo.get('MUG-01')?.stock).toBe(5);
    });
    test('mutating the result of update does not change stored state', () => {
      repo.create(mug());
      const updated = repo.update('MUG-01', { name: 'Big mug' });
      updated.stock = 999;
      expect(repo.get('MUG-01')?.stock).toBe(5);
    });
    test('mutating the changes object after update does not change stored state', () => {
      repo.create(mug());
      const changes = { name: 'Big mug' };
      repo.update('MUG-01', changes);
      changes.name = 'Hacked';
      expect(repo.get('MUG-01')?.name).toBe('Big mug');
    });
  });
});

describe('InventoryService', () => {
  let repo: InventoryRepository;
  let service: InventoryService;
  beforeEach(() => {
    repo = new InventoryRepository();
    service = new InventoryService(repo);
  });

  describe('addProduct', () => {
    test('creates a valid product', () => {
      expect(service.addProduct(mug())).toEqual(mug());
      expect(repo.get('MUG-01')).toEqual(mug());
    });

    test('stores a trimmed name', () => {
      expect(service.addProduct({ ...mug(), name: '  Mug  ' }).name).toBe('Mug');
      expect(repo.get('MUG-01')?.name).toBe('Mug');
    });

    test.each(['AB', 'A'.repeat(21), 'mug-01', 'MUG 01', 'MUG_01', ''])('rejects sku %j', (sku) => {
      const error = caught(() => service.addProduct({ ...mug(), sku }));
      expect(error).toBeInstanceOf(ValidationError);
      expect(error).toMatchObject({ field: 'sku' });
    });

    test.each(['ABC', 'A'.repeat(20), '123', 'A-1'])('accepts sku %j', (sku) => {
      expect(service.addProduct({ ...mug(), sku }).sku).toBe(sku);
    });

    test.each(['', '   '])('rejects name %j', (name) => {
      expect(caught(() => service.addProduct({ ...mug(), name }))).toMatchObject({ field: 'name' });
    });

    test.each([-1, 1.5, Number.NaN])('rejects priceCents %s', (priceCents) => {
      expect(caught(() => service.addProduct({ ...mug(), priceCents }))).toMatchObject({
        field: 'priceCents',
      });
    });

    test.each([-1, 0.5, Number.NaN])('rejects stock %s', (stock) => {
      expect(caught(() => service.addProduct({ ...mug(), stock }))).toMatchObject({
        field: 'stock',
      });
    });

    test('accepts zero price and zero stock', () => {
      expect(service.addProduct({ ...mug(), priceCents: 0, stock: 0 })).toMatchObject({
        priceCents: 0,
        stock: 0,
      });
    });

    test('reports the first invalid field in sku, name, priceCents, stock order', () => {
      const all = { sku: 'x', name: '', priceCents: -1, stock: -1 };
      expect(caught(() => service.addProduct(all))).toMatchObject({ field: 'sku' });
      expect(caught(() => service.addProduct({ ...all, sku: 'OK1' }))).toMatchObject({
        field: 'name',
      });
      expect(caught(() => service.addProduct({ ...all, sku: 'OK1', name: 'n' }))).toMatchObject({
        field: 'priceCents',
      });
      expect(
        caught(() => service.addProduct({ ...all, sku: 'OK1', name: 'n', priceCents: 1 })),
      ).toMatchObject({ field: 'stock' });
    });

    test('does not store invalid products', () => {
      caught(() => service.addProduct({ ...mug(), stock: -1 }));
      expect(repo.list()).toEqual([]);
    });

    test('duplicates still throw DuplicateSkuError', () => {
      service.addProduct(mug());
      expect(() => service.addProduct(mug())).toThrow(DuplicateSkuError);
    });
  });

  describe('restock', () => {
    test('adds to stock and returns the product', () => {
      service.addProduct(mug());
      expect(service.restock('MUG-01', 3)).toEqual({ ...mug(), stock: 8 });
      expect(repo.get('MUG-01')?.stock).toBe(8);
    });

    test.each([0, -2, 1.5])('rejects quantity %s', (quantity) => {
      service.addProduct(mug());
      expect(caught(() => service.restock('MUG-01', quantity))).toMatchObject({
        field: 'quantity',
      });
      expect(repo.get('MUG-01')?.stock).toBe(5);
    });

    test('validates quantity before looking up the sku', () => {
      const error = caught(() => service.restock('NOPE', 0));
      expect(error).toBeInstanceOf(ValidationError);
    });

    test('unknown sku throws ProductNotFoundError', () => {
      expect(() => service.restock('NOPE', 1)).toThrow(ProductNotFoundError);
    });
  });

  describe('reserve', () => {
    test('subtracts from stock and returns the product', () => {
      service.addProduct(mug());
      expect(service.reserve('MUG-01', 2)).toEqual({ ...mug(), stock: 3 });
      expect(repo.get('MUG-01')?.stock).toBe(3);
    });

    test('reserving exactly the available stock leaves zero', () => {
      service.addProduct(mug());
      expect(service.reserve('MUG-01', 5).stock).toBe(0);
    });

    test('reserving more than available throws with details and leaves stock unchanged', () => {
      service.addProduct(mug());
      const error = caught(() => service.reserve('MUG-01', 6));
      expect(error).toBeInstanceOf(InsufficientStockError);
      expect(error).toMatchObject({ sku: 'MUG-01', requested: 6, available: 5 });
      expect(repo.get('MUG-01')?.stock).toBe(5);
    });

    test.each([0, -1, 2.5])('rejects quantity %s', (quantity) => {
      service.addProduct(mug());
      expect(caught(() => service.reserve('MUG-01', quantity))).toMatchObject({
        field: 'quantity',
      });
    });

    test('validates quantity before looking up the sku', () => {
      expect(caught(() => service.reserve('NOPE', 0))).toBeInstanceOf(ValidationError);
    });

    test('unknown sku throws ProductNotFoundError', () => {
      expect(() => service.reserve('NOPE', 1)).toThrow(ProductNotFoundError);
    });
  });

  describe('lowStock', () => {
    beforeEach(() => {
      service.addProduct(pen());
      service.addProduct(mug());
      service.addProduct(cap());
      service.addProduct({ sku: 'BAG-01', name: 'Bag', priceCents: 3000, stock: 5 });
    });

    test('returns products at or below the threshold, sorted by stock then sku', () => {
      expect(service.lowStock(5).map((p) => p.sku)).toEqual(['CAP-01', 'BAG-01', 'MUG-01']);
    });

    test('threshold zero returns only out-of-stock products', () => {
      expect(service.lowStock(0).map((p) => p.sku)).toEqual(['CAP-01']);
    });

    test('a threshold just below a stock level excludes it', () => {
      expect(service.lowStock(4).map((p) => p.sku)).toEqual(['CAP-01']);
    });

    test.each([-1, 1.5])('rejects threshold %s', (threshold) => {
      expect(caught(() => service.lowStock(threshold))).toMatchObject({ field: 'threshold' });
    });
  });
});
