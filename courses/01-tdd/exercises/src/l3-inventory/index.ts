// The contract (exported names, signatures and error classes) is fixed: the acceptance suite imports
// these. Implement the method bodies test-first. You may split code into more files; keep these exports.

export interface Product {
  sku: string;
  name: string;
  priceCents: number;
  stock: number;
}

export type ProductChanges = Partial<Omit<Product, 'sku'>>;

export class DuplicateSkuError extends Error {
  constructor(readonly sku: string) {
    super(`Product ${sku} already exists`);
    this.name = 'DuplicateSkuError';
  }
}

export class ProductNotFoundError extends Error {
  constructor(readonly sku: string) {
    super(`Product ${sku} not found`);
    this.name = 'ProductNotFoundError';
  }
}

export class ValidationError extends Error {
  constructor(readonly field: keyof Product | 'quantity' | 'threshold') {
    super(`Invalid ${field}`);
    this.name = 'ValidationError';
  }
}

export class InsufficientStockError extends Error {
  constructor(
    readonly sku: string,
    readonly requested: number,
    readonly available: number,
  ) {
    super(`Cannot reserve ${requested} of ${sku}: only ${available} available`);
    this.name = 'InsufficientStockError';
  }
}

export class InventoryRepository {
  create(_product: Product): Product {
    throw new Error('Not implemented');
  }
  get(_sku: string): Product | undefined {
    throw new Error('Not implemented');
  }
  list(): Product[] {
    throw new Error('Not implemented');
  }
  update(_sku: string, _changes: ProductChanges): Product {
    throw new Error('Not implemented');
  }
  delete(_sku: string): boolean {
    throw new Error('Not implemented');
  }
}

export class InventoryService {
  constructor(private readonly repository: InventoryRepository) {}

  addProduct(_input: Product): Product {
    throw new Error('Not implemented');
  }
  restock(_sku: string, _quantity: number): Product {
    throw new Error('Not implemented');
  }
  reserve(_sku: string, _quantity: number): Product {
    throw new Error('Not implemented');
  }
  lowStock(_threshold: number): Product[] {
    throw new Error('Not implemented');
  }
}
