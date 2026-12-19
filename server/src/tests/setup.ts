import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { eq } from 'drizzle-orm';
import { afterAll, beforeAll, beforeEach } from 'vitest';

const TEST_DB_PATH = path.join(os.tmpdir(), `novamart-api-test-${process.pid}.db`);
process.env.SQLITE_DB_PATH = TEST_DB_PATH;

beforeAll(async () => {
  const { runMigrations } = await import('../db/migrate.js');
  const { seedProducts } = await import('../db/seed.js');
  runMigrations();
  seedProducts();
});

beforeEach(async () => {
  const { db } = await import('../config/database.js');
  const { orders, products } = await import('../models/schema.js');
  const { MOCK_PRODUCTS } = await import('../services/mockProducts.js');

  // Delete orders first (ON DELETE CASCADE removes order_items)
  db.delete(orders).run();

  // Restore deterministic stock levels for every product
  for (const item of MOCK_PRODUCTS) {
    db.update(products)
      .set({ stock: item.stock, price: item.price })
      .where(eq(products.id, item.id))
      .run();
  }
});

afterAll(async () => {
  const { closeDatabase } = await import('../config/database.js');
  closeDatabase();

  for (const suffix of ['', '-wal', '-shm']) {
    const file = `${TEST_DB_PATH}${suffix}`;
    if (fs.existsSync(file)) {
      fs.unlinkSync(file);
    }
  }
});
