import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import process from 'node:process';
import { InventoryManager } from './inventory';
import { Department, ProductData } from './models';

const allowedDepartments: Department[] = ['Electronics', 'Stationery', 'Groceries', 'Other'];

/** JSON file storage demonstrates async/await with real file operations. */
export class InventoryStorage {
  constructor(private readonly filePath = resolve(process.cwd(), 'data/inventory.json')) {}

  /** Load JSON asynchronously; initialize a safe sample dataset if missing. */
  async load(manager: InventoryManager): Promise<void> {
    try {
      const text = await readFile(this.filePath, 'utf8');
      const parsed: unknown = JSON.parse(text);
      if (!Array.isArray(parsed) || !parsed.every(isProductData)) {
        throw new Error('Inventory JSON contains invalid product records.');
      }
      manager.load(parsed);
    } catch (error: unknown) {
      if (isMissingFile(error)) {
        manager.load([
          { id: 1, name: 'USB Keyboard', department: 'Electronics', quantity: 12, unitPrice: 8500, reorderLevel: 5 },
          { id: 2, name: 'Notebook', department: 'Stationery', quantity: 4, unitPrice: 1500, reorderLevel: 8 },
          { id: 3, name: 'Rice 5kg', department: 'Groceries', quantity: 7, unitPrice: 11000, reorderLevel: 3 }
        ]);
        await this.save(manager);
      } else {
        throw error;
      }
    }
  }

  /** Persist the current inventory asynchronously to a local JSON file. */
  async save(manager: InventoryManager): Promise<void> {
    await mkdir(dirname(this.filePath), { recursive: true });
    await writeFile(this.filePath, JSON.stringify(manager.list(), null, 2) + '\n', 'utf8');
  }
}

/** Narrow unknown file-system errors to the ENOENT missing-file case. */
function isMissingFile(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error && error.code === 'ENOENT';
}

/** Validate untrusted JSON before constructing typed Product instances. */
function isProductData(value: unknown): value is ProductData {
  if (typeof value !== 'object' || value === null) return false;
  const p = value as Record<string, unknown>;
  return typeof p.id === 'number' && typeof p.name === 'string' &&
    allowedDepartments.includes(p.department as Department) &&
    typeof p.quantity === 'number' && typeof p.unitPrice === 'number' &&
    typeof p.reorderLevel === 'number';
}
