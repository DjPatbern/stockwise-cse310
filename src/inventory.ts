import { CategoryNode, Department, Product, ProductData } from './models';

/** Manages a typed list of products and validates inventory operations. */
export class InventoryManager {
  private products: Product[] = [];

  /** Restore products from validated JSON records. */
  load(records: ProductData[]): void {
    const seen = new Set<number>();
    this.products = records.map((record) => {
      if (seen.has(record.id)) throw new Error(`Duplicate product ID: ${record.id}`);
      seen.add(record.id);
      return new Product(record.id, record.name, record.department, record.quantity, record.unitPrice, record.reorderLevel);
    });
  }

  /** Return independent product records to prevent accidental mutation. */
  list(): ProductData[] {
    return this.products.map(({ id, name, department, quantity, unitPrice, reorderLevel }) => ({
      id, name, department, quantity, unitPrice, reorderLevel
    }));
  }

  /** Add a product and generate its next numeric ID. */
  add(name: string, department: Department, quantity: number, price: number, reorderLevel: number): Product {
    const id = Math.max(0, ...this.products.map((item) => item.id)) + 1;
    const product = new Product(id, name, department, quantity, price, reorderLevel);
    this.products.push(product);
    return product;
  }

  /** Find a product by ID or throw an exception for the caller to handle. */
  find(id: number): Product {
    const product = this.products.find((item) => item.id === id);
    if (!product) throw new Error(`No product found with ID ${id}.`);
    return product;
  }

  /** Update stock quantity using a validated signed adjustment. */
  adjustStock(id: number, difference: number): Product {
    if (!Number.isSafeInteger(difference)) throw new Error('Stock adjustment must be an integer.');
    const product = this.find(id);
    const next = product.quantity + difference;
    if (next < 0 || !Number.isSafeInteger(next)) throw new Error('Not enough stock, or quantity exceeds the supported range.');
    product.quantity = next;
    return product;
  }

  /** Remove a product from the inventory list. */
  remove(id: number): void {
    this.find(id);
    this.products = this.products.filter((product) => product.id !== id);
  }

  /** Search product names without regard to case. */
  search(term: string): Product[] {
    return this.products.filter((product) => product.name.toLowerCase().includes(term.toLowerCase()));
  }

  /** Return products that require replenishment. */
  lowStock(): Product[] {
    return this.products.filter((product) => product.needsRestock);
  }

  /** Calculate inventory value using the array reduce method. */
  totalValue(): number {
    return this.products.reduce((sum, product) => sum + product.stockValue, 0);
  }

  /** Recursively count units across a tree of nested categories. */
  recursiveUnits(node: CategoryNode): number {
    const here = node.productIds.reduce((sum, id) => sum + this.find(id).quantity, 0);
    return here + node.children.reduce((sum, child) => sum + this.recursiveUnits(child), 0);
  }

  /** Create a sample hierarchy containing nested groups and all products once. */
  categoryTree(): CategoryNode {
    const departments: Department[] = ['Electronics', 'Stationery', 'Groceries', 'Other'];
    return {
      name: 'All Stock', productIds: [], children: [
        { name: 'Retail', productIds: [], children: departments.slice(0, 2).map((department) => ({
          name: department, productIds: this.products.filter((p) => p.department === department).map((p) => p.id), children: []
        })) },
        { name: 'General', productIds: [], children: departments.slice(2).map((department) => ({
          name: department, productIds: this.products.filter((p) => p.department === department).map((p) => p.id), children: []
        })) }
      ]
    };
  }
}
