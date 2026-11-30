/** Supported inventory departments; a union type prevents invalid values. */
export type Department = 'Electronics' | 'Stationery' | 'Groceries' | 'Other';

/** Product data saved to JSON and displayed in the terminal. */
export interface ProductData {
  id: number;
  name: string;
  department: Department;
  quantity: number;
  unitPrice: number;
  reorderLevel: number;
}

/** A class demonstrates encapsulation and type-safe business rules. */
export class Product implements ProductData {
  constructor(
    public id: number,
    public name: string,
    public department: Department,
    public quantity: number,
    public unitPrice: number,
    public reorderLevel: number
  ) {
    if (!Number.isSafeInteger(id) || id < 1) throw new Error('Product ID must be a positive integer.');
    if (!name.trim()) throw new Error('Product name cannot be empty.');
    if (!Number.isSafeInteger(quantity) || quantity < 0) throw new Error('Quantity must be a nonnegative integer.');
    if (!Number.isFinite(unitPrice) || unitPrice < 0) throw new Error('Price must be a nonnegative number.');
    if (!Number.isSafeInteger(reorderLevel) || reorderLevel < 0) throw new Error('Reorder level must be a nonnegative integer.');
  }

  /** Calculate the monetary value of a product's current stock. */
  get stockValue(): number {
    return this.quantity * this.unitPrice;
  }

  /** Indicate when stock is at or below its reorder threshold. */
  get needsRestock(): boolean {
    return this.quantity <= this.reorderLevel;
  }
}

/** A recursive tree represents departments and nested subcategories. */
export interface CategoryNode {
  name: string;
  productIds: number[];
  children: CategoryNode[];
}
