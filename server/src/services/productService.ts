import { and, asc, desc, eq, or, sql, type SQL } from 'drizzle-orm';
import { db } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import type { Product, ProductCategory, ProductFilterQuery } from '../models/product.types.js';
import { products, type ProductRow } from '../models/schema.js';

function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, '\\$&');
}

function mapProductRow(row: ProductRow): Product {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    price: row.price,
    image: row.image,
    category: row.category as ProductCategory,
    rating: row.rating,
    stock: row.stock,
    featured: row.featured,
    trending: row.trending,
    newArrival: row.newArrival,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
  };
}

/**
 * Retrieves products from SQLite filtered by search keyword and category, with optional price sorting.
 */
export function listProducts(filters: ProductFilterQuery): Product[] {
  const conditions: SQL[] = [];

  if (filters.category) {
    conditions.push(eq(products.category, filters.category));
  }

  const trimmedSearch = filters.search?.trim();
  if (trimmedSearch) {
    const pattern = `%${escapeLikePattern(trimmedSearch)}%`;
    const searchCondition = or(
      sql`${products.name} LIKE ${pattern} ESCAPE '\\'`,
      sql`${products.category} LIKE ${pattern} ESCAPE '\\'`,
    );
    if (searchCondition) {
      conditions.push(searchCondition);
    }
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  const orderByClause =
    filters.sort === 'price_asc'
      ? asc(products.price)
      : filters.sort === 'price_desc'
        ? desc(products.price)
        : desc(products.featured);

  const rows = whereClause
    ? db.select().from(products).where(whereClause).orderBy(orderByClause, asc(products.id)).all()
    : db.select().from(products).orderBy(orderByClause, asc(products.id)).all();

  return rows.map(mapProductRow);
}

/**
 * Retrieves a single product from SQLite by ID or throws a 404 AppError when missing.
 */
export function getProductById(id: string): Product {
  const row = db.select().from(products).where(eq(products.id, id)).get();
  if (!row) {
    throw new AppError(`Product with ID '${id}' was not found.`, 404, 'PRODUCT_NOT_FOUND');
  }
  return mapProductRow(row);
}
