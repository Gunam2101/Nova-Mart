import { sql } from 'drizzle-orm';
import { check, integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';

/**
 * Products catalog table stored in SQLite.
 */
export const products = sqliteTable(
  'products',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    description: text('description').notNull(),
    price: real('price').notNull(),
    image: text('image').notNull(),
    category: text('category').notNull(),
    rating: real('rating').notNull().default(4.5),
    stock: integer('stock').notNull().default(0),
    featured: integer('featured', { mode: 'boolean' }).notNull().default(false),
    trending: integer('trending', { mode: 'boolean' }).notNull().default(false),
    newArrival: integer('new_arrival', { mode: 'boolean' }).notNull().default(false),
    createdAt: text('created_at')
      .notNull()
      .default(sql`(CURRENT_TIMESTAMP)`),
    updatedAt: text('updated_at')
      .notNull()
      .default(sql`(CURRENT_TIMESTAMP)`),
  },
  (table) => [
    check('products_price_non_negative', sql`${table.price} >= 0`),
    check('products_stock_non_negative', sql`${table.stock} >= 0`),
    check('products_rating_range', sql`${table.rating} >= 0 AND ${table.rating} <= 5`),
    check(
      'products_category_valid',
      sql`${table.category} IN ('Electronics', 'Home & Living', 'Fashion', 'Accessories', 'Workspace')`,
    ),
  ],
);

/**
 * Customer orders table stored in SQLite.
 */
export const orders = sqliteTable(
  'orders',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    orderId: text('order_id').notNull().unique(),
    idempotencyKey: text('idempotency_key').unique(),
    customerName: text('customer_name').notNull(),
    customerEmail: text('customer_email').notNull(),
    customerPhone: text('customer_phone').notNull(),
    deliveryAddress: text('delivery_address').notNull(),
    city: text('city').notNull(),
    state: text('state').notNull(),
    pincode: text('pincode').notNull(),
    subtotal: real('subtotal').notNull(),
    shippingFee: real('shipping_fee').notNull(),
    total: real('total').notNull(),
    status: text('status').notNull().default('CONFIRMED'),
    paymentMethod: text('payment_method').notNull().default('MOCK_PAYMENT'),
    createdAt: text('created_at')
      .notNull()
      .default(sql`(CURRENT_TIMESTAMP)`),
    updatedAt: text('updated_at')
      .notNull()
      .default(sql`(CURRENT_TIMESTAMP)`),
  },
  (table) => [
    check('orders_subtotal_non_negative', sql`${table.subtotal} >= 0`),
    check('orders_shipping_non_negative', sql`${table.shippingFee} >= 0`),
    check('orders_total_non_negative', sql`${table.total} >= 0`),
    check(
      'orders_status_valid',
      sql`${table.status} IN ('CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED')`,
    ),
  ],
);

/**
 * Relational line items linked to orders and products via foreign keys.
 */
export const orderItems = sqliteTable(
  'order_items',
  {
    id: integer('id').primaryKey({ autoIncrement: true }),
    orderId: text('order_id')
      .notNull()
      .references(() => orders.orderId, { onDelete: 'cascade' }),
    productId: text('product_id')
      .notNull()
      .references(() => products.id, { onDelete: 'restrict' }),
    productName: text('product_name').notNull(),
    productImage: text('product_image').notNull(),
    unitPrice: real('unit_price').notNull(),
    quantity: integer('quantity').notNull(),
    lineTotal: real('line_total').notNull(),
  },
  (table) => [
    check('order_items_unit_price_non_negative', sql`${table.unitPrice} >= 0`),
    check('order_items_quantity_positive', sql`${table.quantity} >= 1`),
    check('order_items_line_total_non_negative', sql`${table.lineTotal} >= 0`),
  ],
);

export type ProductRow = typeof products.$inferSelect;
export type NewProductRow = typeof products.$inferInsert;
export type OrderRow = typeof orders.$inferSelect;
export type NewOrderRow = typeof orders.$inferInsert;
export type OrderItemRow = typeof orderItems.$inferSelect;
export type NewOrderItemRow = typeof orderItems.$inferInsert;
