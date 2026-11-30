# StockWise — TypeScript Inventory Management CLI

## Overview

StockWise is a command-line inventory manager written in TypeScript for **BYU–Idaho CSE 310, Module #3 (Language — TypeScript)**. Its purpose is to practice typed application development while providing a practical way to manage stock, check low-stock products, and calculate inventory totals.

The program runs in the terminal. Users can add products, update quantities, search inventory, remove products, and see stock reports. Inventory is saved in `data/inventory.json` using asynchronous file operations.

**Software Demo Video:** [YouTube Video](https://youtu.be/xMVcR75vXiY)

## Development Environment

- Visual Studio Code
- Node.js 20 or later
- npm
- TypeScript 5.x (`tsc` compiler)
- Node.js built-in modules: `fs/promises`, `readline/promises`, and `path`
- No runtime third-party libraries

## Getting Started

```bash
npm install
npm test
npm run check
npm run build
npm run demo
npm start
```

`npm run demo` runs an automatic, narrated terminal demonstration. `npm start` opens the interactive menu. The program creates `data/inventory.json` with sample products the first time it runs. Subsequent runs load the saved data. Run commands from the project root.

## Features

- Add, list, search, and remove products
- Adjust stock quantities with validation
- Low-stock alerts
- Inventory value summary
- Recursive stock count across nested categories
- Persistent local JSON storage
- Clear error messages for invalid inputs

## CSE 310 TypeScript Requirements

| Requirement | Implementation |
|---|---|
| Display output in terminal | `console.log`, `console.table`, and interactive menu in `src/index.ts` |
| Recursion | `InventoryManager.recursiveUnits()` traverses nested `CategoryNode` trees |
| Classes | `Product`, `InventoryManager`, and `InventoryStorage` |
| Lists | Typed `Product[]`, `filter`, `map`, `find`, and `reduce` |
| Asynchronous functions | `InventoryStorage.load()` and `save()` with `async/await` and `fs/promises` |
| Additional requirement: exceptions | `throw new Error` in validation; `try/catch` in menu, storage, and demo |

## Project Structure

```text
stockwise-typescript/
  src/
    index.ts       # Terminal menu and demonstration
    models.ts      # Typed interfaces, union types, Product class
    inventory.ts   # Inventory management and recursive traversal
    storage.ts     # Async JSON persistence and validation
  tests/            # Jest unit tests
  data/             # Generated inventory data lives here
  jest.config.cjs   # Jest configuration
  README.md
  package.json
  tsconfig.json
  tsconfig.test.json
  .gitignore
```

## Unit Tests

Jest runs the TypeScript tests in `tests/` through `ts-jest` in Node.js. The tests use a separate TypeScript configuration so Jest types and test files stay outside the application build. They exercise product validation, inventory operations, stock adjustments, recursive totals, search, and low-stock filtering with in-memory fixtures. They never read or write `data/inventory.json`.

Run these commands from the project root.

```bash
npm test
npm run check
npm run build
```

## Manual Testing Checklist

1. Run `npm run check` and `npm run build` successfully.
2. Run `npm run demo` and see terminal output for all required concepts.
3. Run `npm start`, add a product, and confirm it appears in the list.
4. Adjust stock; enter an invalid negative adjustment and confirm the error is caught.
5. Exit and restart; confirm changes persist.
6. Run search, low-stock, recursion, and inventory-value reports.

## Useful Websites

- [TypeScript Documentation](https://www.typescriptlang.org/docs/)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/handbook/intro.html)
- [Node.js File System Promises](https://nodejs.org/api/fs.html#promises-api)
- [Node.js Readline Promises](https://nodejs.org/api/readline.html#promises-api)

## Future Work

- Add CSV export and import
- Add product sales and stock transaction history
- Add user accounts and cloud synchronization
