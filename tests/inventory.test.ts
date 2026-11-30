import { InventoryManager } from '../src/inventory';
import { Product } from '../src/models';

/** Populate a fresh in-memory inventory for each test that needs sample products. */
function sampleInventory(): InventoryManager {
  const inventory = new InventoryManager();
  inventory.add('USB Keyboard', 'Electronics', 8, 2500, 3);
  inventory.add('Notebook', 'Stationery', 3, 500, 3);
  inventory.add('USB Cable', 'Electronics', 0, 750, 2);
  return inventory;
}

/** Verify that product creation preserves inputs and computes stock properties. */
test('creates a product with its stock value and restock status', () => {
  const product = new Product(4, 'Notebook', 'Stationery', 3, 500, 3);
  expect(product).toMatchObject({
    id: 4, name: 'Notebook', department: 'Stationery', quantity: 3,
    unitPrice: 500, reorderLevel: 3
  });
  expect(product.stockValue).toBe(1500);
  expect(product.needsRestock).toBe(true);
});

/** Verify that invalid names and fractional quantities are rejected at creation. */
test('rejects invalid product data', () => {
  expect(() => new Product(1, ' ', 'Other', 1, 10, 0)).toThrow(/name/i);
  expect(() => new Product(1, 'Pen', 'Stationery', 1.5, 10, 0)).toThrow(/quantity/i);
});

/** Verify that inventory generates IDs, returns independent records, and removes products. */
test('adds, lists, finds, values, and removes products', () => {
  const inventory = sampleInventory();
  expect(inventory.list().map(({ id }) => id)).toEqual([1, 2, 3]);
  expect(inventory.totalValue()).toBe(21500);

  const snapshot = inventory.list();
  snapshot[0].quantity = 100;
  expect(inventory.find(1).quantity).toBe(8);

  inventory.remove(2);
  expect(inventory.list().map(({ id }) => id)).toEqual([1, 3]);
  expect(() => inventory.find(2)).toThrow(/no product/i);
});

/** Verify that loading records preserves their IDs and that later additions use the next ID. */
test('continues ID generation after loading inventory records', () => {
  const inventory = new InventoryManager();
  inventory.load([
    { id: 12, name: 'Pen', department: 'Stationery', quantity: 2, unitPrice: 100, reorderLevel: 1 }
  ]);
  expect(inventory.find(12).name).toBe('Pen');
  expect(inventory.add('Paper', 'Stationery', 1, 50, 0).id).toBe(13);
});

/** Verify that stock can increase and decrease, including down to zero. */
test('applies positive and negative stock adjustments', () => {
  const inventory = sampleInventory();
  expect(inventory.adjustStock(1, 2).quantity).toBe(10);
  expect(inventory.adjustStock(1, -10).quantity).toBe(0);
});

/** Verify that invalid adjustments leave the product quantity unchanged. */
test('rejects fractional adjustments and stock underflow without changing quantity', () => {
  const inventory = sampleInventory();
  expect(() => inventory.adjustStock(1, 0.5)).toThrow(/integer/i);
  expect(() => inventory.adjustStock(1, -9)).toThrow(/not enough stock/i);
  expect(inventory.find(1).quantity).toBe(8);
});

/** Verify that recursive totals include products on both parent and descendant nodes. */
test('counts units across nested categories', () => {
  const inventory = sampleInventory();
  expect(inventory.recursiveUnits(inventory.categoryTree())).toBe(11);
  expect(inventory.recursiveUnits({
    name: 'Root',
    productIds: [1],
    children: [{
      name: 'Branch',
      productIds: [],
      children: [{ name: 'Leaf', productIds: [2], children: [] }]
    }]
  })).toBe(11);
  expect(inventory.recursiveUnits({ name: 'Empty', productIds: [], children: [] })).toBe(0);
});

/** Verify that searching matches partial names regardless of letter case. */
test('finds case-insensitive partial matches and returns no unrelated products', () => {
  const inventory = sampleInventory();
  expect(inventory.search('sB').map(({ name }) => name)).toEqual(['USB Keyboard', 'USB Cable']);
  expect(inventory.search('mouse')).toEqual([]);
});

/** Verify that low-stock filtering includes the threshold and responds to replenishment. */
test('filters products at or below their reorder levels', () => {
  const inventory = sampleInventory();
  expect(inventory.lowStock().map(({ id }) => id)).toEqual([2, 3]);
  inventory.adjustStock(2, 1);
  expect(inventory.lowStock().map(({ id }) => id)).toEqual([3]);
});
