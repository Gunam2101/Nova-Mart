import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { closeDatabase } from '../config/database.js';
import { runMigrations } from './migrate.js';
import { seedProducts } from './seed.js';

const __filename = fileURLToPath(import.meta.url);

/**
 * Initializes the SQLite database by running schema migrations and seeding products safely.
 */
export function initializeDatabase(): void {
  runMigrations();
  const result = seedProducts();
  console.log(
    `Database initialized: ${result.insertedCount} new products inserted (${result.totalCount} total).`,
  );
}

const isExecutedDirectly =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === __filename;

if (isExecutedDirectly) {
  try {
    initializeDatabase();
  } catch (error) {
    console.error(
      'Database initialization failed:',
      error instanceof Error ? error.message : error,
    );
    process.exitCode = 1;
  } finally {
    closeDatabase();
  }
}
