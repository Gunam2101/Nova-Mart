import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sql } from 'drizzle-orm';
import { closeDatabase, db, verifyDatabaseConnection } from '../config/database.js';
import { products } from '../models/schema.js';
import { MOCK_PRODUCTS } from '../services/mockProducts.js';

const __filename = fileURLToPath(import.meta.url);

export interface SeedResult {
  insertedCount: number;
  totalCount: number;
}

/**
 * Inserts the initial 12 NOVA MART products into SQLite without creating duplicates.
 */
export function seedProducts(): SeedResult {
  verifyDatabaseConnection();

  const rows = MOCK_PRODUCTS.map((item) => ({
    id: item.id,
    name: item.name,
    description: item.description,
    price: item.price,
    image: item.image,
    category: item.category,
    rating: item.rating,
    stock: item.stock,
    featured: Boolean(item.featured),
    trending: Boolean(item.trending),
    newArrival: Boolean(item.newArrival),
    createdAt: item.createdAt,
    updatedAt: item.createdAt,
  }));

  const insertResult = db
    .insert(products)
    .values(rows)
    .onConflictDoNothing({ target: products.id })
    .run();

  const countRow = db
    .select({ count: sql<number>`count(*)` })
    .from(products)
    .get();

  return {
    insertedCount: insertResult.changes,
    totalCount: Number(countRow?.count ?? 0),
  };
}

const isExecutedDirectly =
  process.argv[1] !== undefined && path.resolve(process.argv[1]) === __filename;

if (isExecutedDirectly) {
  try {
    const result = seedProducts();
    console.log(
      `Seed complete: ${result.insertedCount} inserted, ${result.totalCount} total products in SQLite.`,
    );
  } catch (error) {
    console.error('Seeding failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  } finally {
    closeDatabase();
  }
}
