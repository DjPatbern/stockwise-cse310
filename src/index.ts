import { createInterface } from 'node:readline/promises';
import process from 'node:process';
import { InventoryManager } from './inventory';
import { Department, ProductData } from './models';
import { InventoryStorage } from './storage';

const departments: Department[] = ['Electronics', 'Stationery', 'Groceries', 'Other'];

/** Print a formatted inventory table in the terminal. */
function printProducts(items: ProductData[]): void {
  if (items.length === 0) return console.log('No products found.');
  console.table(items.map((p) => ({
    ID: p.id, Product: p.name, Department: p.department,
    Qty: p.quantity, 'Price (NGN)': p.unitPrice, 'Reorder at': p.reorderLevel
  })));
}

/** Parse user-entered numeric values and reject invalid input. */
function parseNumber(value: string, label: string): number {
  if (!value.trim()) throw new Error(`${label} is required.`);
  const number = Number(value);
  if (!Number.isFinite(number)) throw new Error(`${label} must be a valid number.`);
  return number;
}

/** Run a repeatable, noninteractive demonstration of all required concepts. */
async function runDemo(manager: InventoryManager, storage: InventoryStorage): Promise<void> {
  console.log('\nSTOCKWISE — TYPESCRIPT MODULE DEMO\n');
  console.log('1. CLASSES + LISTS: inventory stored by InventoryManager and Product classes');
  printProducts(manager.list());
  console.log('\n2. RECURSION: count units in nested department tree');
  console.log('Total units:', manager.recursiveUnits(manager.categoryTree()));
  console.log('\n3. LIST OPERATIONS: products needing restock');
  printProducts(manager.lowStock());
  console.log('\n4. ASYNC: read inventory from disk (already loaded) and save it');
  await storage.save(manager);
  console.log('Saved asynchronously to data/inventory.json');
  console.log('\n5. EXCEPTIONS: throw and catch an invalid stock adjustment');
  try {
    manager.adjustStock(1, -999999);
  } catch (error: unknown) {
    console.log('Handled expected error:', error instanceof Error ? error.message : String(error));
  }
  console.log('\nInventory value: NGN', manager.totalValue().toLocaleString('en-NG'));
  console.log('\nDemo finished. Run npm start for the interactive menu.');
}

/** Interactive command-line application driven by user input. */
async function runMenu(manager: InventoryManager, storage: InventoryStorage): Promise<void> {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  try {
    let running = true;
    while (running) {
      console.log('\n=== STOCKWISE INVENTORY ===');
      console.log('1 List  2 Add  3 Adjust stock  4 Search  5 Low stock');
      console.log('6 Category totals (recursion)  7 Delete  8 Value  0 Exit');
      const choice = (await rl.question('Choose an option: ')).trim();
      try {
        switch (choice) {
          case '1': printProducts(manager.list()); break;
          case '2': {
            const name = await rl.question('Product name: ');
            console.log('Departments:', departments.join(', '));
            const department = await rl.question('Department: ');
            if (!departments.includes(department as Department)) throw new Error('Choose a listed department (case-sensitive).');
            const quantity = parseNumber(await rl.question('Quantity: '), 'Quantity');
            const price = parseNumber(await rl.question('Unit price (NGN): '), 'Unit price');
            const reorder = parseNumber(await rl.question('Reorder threshold: '), 'Reorder threshold');
            const added = manager.add(name, department as Department, quantity, price, reorder);
            await storage.save(manager);
            console.log(`Added product #${added.id}.`);
            break;
          }
          case '3': {
            const id = parseNumber(await rl.question('Product ID: '), 'ID');
            const delta = parseNumber(await rl.question('Quantity change (+/-): '), 'Quantity change');
            const updated = manager.adjustStock(id, delta);
            await storage.save(manager);
            console.log(`${updated.name} now has ${updated.quantity} units.`);
            break;
          }
          case '4': printProducts(manager.search(await rl.question('Search term: '))); break;
          case '5': printProducts(manager.lowStock().map((p) => ({ ...p }))); break;
          case '6': {
            const tree = manager.categoryTree();
            console.log('Nested category tree:', JSON.stringify(tree, null, 2));
            console.log('Recursive total units:', manager.recursiveUnits(tree));
            break;
          }
          case '7': {
            const id = parseNumber(await rl.question('Product ID to delete: '), 'ID');
            manager.remove(id);
            await storage.save(manager);
            console.log(`Deleted product #${id}.`);
            break;
          }
          case '8': console.log('Total inventory value: NGN', manager.totalValue().toLocaleString('en-NG')); break;
          case '0': running = false; break;
          default: console.log('Unknown option. Choose 0–8.');
        }
      } catch (error: unknown) {
        console.error('Handled error:', error instanceof Error ? error.message : String(error));
      }
    }
  } finally {
    rl.close();
  }
}

/** Start the application and handle unexpected startup failures. */
async function main(): Promise<void> {
  const manager = new InventoryManager();
  const storage = new InventoryStorage();
  await storage.load(manager);
  if (process.argv.includes('--demo')) await runDemo(manager, storage);
  else await runMenu(manager, storage);
}

main().catch((error: unknown) => {
  console.error('Unable to start StockWise:', error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
