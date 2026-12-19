import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { migrate } from 'drizzle-orm/better-sqlite3/migrator';
import { closeDatabase, db, verifyDatabaseConnection } from '../config/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const MIGRATIONS_FOLDER = path.resolve(__dirname, '..', '..', 'drizzle');

/**
 * Applies pending Drizzle SQL migrations to the SQLite database.
 */
export function runMigrations(): void {
  verifyDatabaseConnection();
  migrate(db, { migrationsFolder: MIGRATIONS_FOLDER });
}

const isExecutedDirectly =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === __filename;

if (isExecutedDirectly) {
  try {
    runMigrations();
    console.log('SQLite migrations applied successfully.');
  } catch (error) {
    console.error('Migration failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    closeDatabase();
  }
}
