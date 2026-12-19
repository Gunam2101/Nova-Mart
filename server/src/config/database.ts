import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';
import * as schema from '../models/schema.js';
import { env } from './env.js';

function ensureDatabaseDirectory(dbPath: string): void {
  if (dbPath === ':memory:') {
    return;
  }
  const dir = path.dirname(dbPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

function createSqliteConnection(dbPath: string): Database.Database {
  try {
    ensureDatabaseDirectory(dbPath);
    const connection = new Database(dbPath);
    // Enforce relational foreign key constraints on every SQLite connection
    connection.pragma('foreign_keys = ON');
    if (dbPath !== ':memory:') {
      connection.pragma('journal_mode = WAL');
    }
    return connection;
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown database error';
    throw new Error(`Failed to initialize SQLite database: ${message}`);
  }
}

export const sqlite = createSqliteConnection(env.sqliteDbPath);
export const db = drizzle(sqlite, { schema });

/**
 * Verifies database connectivity and ensures foreign keys are enabled.
 */
export function verifyDatabaseConnection(): void {
  sqlite.pragma('foreign_keys = ON');
  const fkStatus = sqlite.pragma('foreign_keys', { simple: true });
  if (fkStatus !== 1) {
    throw new Error('Failed to enable SQLite foreign key support.');
  }
  sqlite.prepare('SELECT 1').get();
}

/**
 * Closes the SQLite connection cleanly during graceful shutdown.
 */
export function closeDatabase(): void {
  if (sqlite.open) {
    sqlite.close();
  }
}
