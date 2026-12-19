import crypto from 'node:crypto';
import { and, asc, eq, gte, sql } from 'drizzle-orm';
import { db } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import type {
  CreateOrderInput,
  OrderItemSummary,
  OrderStatus,
  OrderSummary,
} from '../models/order.types.js';
import { orderItems, orders, products } from '../models/schema.js';

export const FREE_SHIPPING_THRESHOLD_INR = 999;
export const STANDARD_SHIPPING_FEE_INR = 79;

function roundCurrency(amount: number): number {
  if (!Number.isFinite(amount)) {
    return 0;
  }
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

function generateOrderId(): string {
  const year = new Date().getFullYear();
  const token = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `NM-${year}-${token}`;
}

/**
 * Creates an order and its line items inside a single SQLite transaction.
 * Prices, stock availability, shipping, and totals are always computed from trusted DB rows.
 */
export function createOrder(input: CreateOrderInput): OrderSummary {
  if (!Array.isArray(input.items) || input.items.length === 0) {
    throw new AppError('Cannot place an order with an empty cart.', 400, 'EMPTY_CART');
  }

  // Reject duplicate product IDs in the same order payload to keep items consistent
  const seenIds = new Set<string>();
  for (const item of input.items) {
    if (seenIds.has(item.productId)) {
      throw new AppError(
        `Duplicate product ID '${item.productId}' in order items. Combine quantities into a single entry.`,
        400,
        'DUPLICATE_ORDER_ITEM',
      );
    }
    seenIds.add(item.productId);
  }

  const trimmedCustomer = {
    name: input.customer.name.trim(),
    email: input.customer.email.trim(),
    phone: input.customer.phone.trim(),
    address: input.customer.address.trim(),
    city: input.customer.city.trim(),
    state: input.customer.state.trim(),
    pincode: input.customer.pincode.trim(),
  };

  return db.transaction((tx) => {
    if (input.idempotencyKey) {
      const existingOrder = tx
        .select({ orderId: orders.orderId })
        .from(orders)
        .where(eq(orders.idempotencyKey, input.idempotencyKey))
        .get();

      if (existingOrder) {
        throw new AppError(
          `Duplicate order submission detected. Order '${existingOrder.orderId}' has already been created.`,
          409,
          'DUPLICATE_ORDER',
        );
      }
    }

    const nowIso = new Date().toISOString();
    const resolvedItems: OrderItemSummary[] = [];
    let rawSubtotal = 0;

    for (const requested of input.items) {
      if (!Number.isInteger(requested.quantity) || requested.quantity < 1) {
        throw new AppError(
          `Invalid quantity for product '${requested.productId}'.`,
          400,
          'INVALID_QUANTITY',
        );
      }

      const productRow = tx
        .select()
        .from(products)
        .where(eq(products.id, requested.productId))
        .get();

      if (!productRow) {
        throw new AppError(
          `Product '${requested.productId}' was not found.`,
          400,
          'INVALID_PRODUCT_ID',
        );
      }

      if (productRow.stock <= 0) {
        throw new AppError(
          `'${productRow.name}' is currently out of stock.`,
          400,
          'OUT_OF_STOCK',
        );
      }

      if (requested.quantity > productRow.stock) {
        throw new AppError(
          `Insufficient stock for '${productRow.name}'. Requested ${requested.quantity}, available ${productRow.stock}.`,
          400,
          'INSUFFICIENT_STOCK',
        );
      }

      const updateResult = tx
        .update(products)
        .set({
          stock: sql`${products.stock} - ${requested.quantity}`,
          updatedAt: nowIso,
        })
        .where(and(eq(products.id, productRow.id), gte(products.stock, requested.quantity)))
        .run();

      if (updateResult.changes !== 1) {
        throw new AppError(
          `Unable to reserve stock for '${productRow.name}'. Please retry.`,
          409,
          'STOCK_CONFLICT',
        );
      }

      const unitPrice = productRow.price;
      const lineTotal = roundCurrency(unitPrice * requested.quantity);
      rawSubtotal += lineTotal;

      resolvedItems.push({
        productId: productRow.id,
        name: productRow.name,
        image: productRow.image,
        unitPrice,
        quantity: requested.quantity,
        lineTotal,
      });
    }

    const subtotal = roundCurrency(rawSubtotal);
    const shippingFee =
      subtotal >= FREE_SHIPPING_THRESHOLD_INR ? 0 : STANDARD_SHIPPING_FEE_INR;
    const total = roundCurrency(subtotal + shippingFee);
    const orderId = generateOrderId();

    tx.insert(orders)
      .values({
        orderId,
        idempotencyKey: input.idempotencyKey ?? null,
        customerName: trimmedCustomer.name,
        customerEmail: trimmedCustomer.email,
        customerPhone: trimmedCustomer.phone,
        deliveryAddress: trimmedCustomer.address,
        city: trimmedCustomer.city,
        state: trimmedCustomer.state,
        pincode: trimmedCustomer.pincode,
        subtotal,
        shippingFee,
        total,
        status: 'CONFIRMED',
        paymentMethod: 'MOCK_PAYMENT',
        createdAt: nowIso,
        updatedAt: nowIso,
      })
      .run();

    tx.insert(orderItems)
      .values(
        resolvedItems.map((item) => ({
          orderId,
          productId: item.productId,
          productName: item.name,
          productImage: item.image,
          unitPrice: item.unitPrice,
          quantity: item.quantity,
          lineTotal: item.lineTotal,
        })),
      )
      .run();

    return {
      orderId,
      customer: trimmedCustomer,
      items: resolvedItems,
      subtotal,
      shippingFee,
      total,
      status: 'CONFIRMED',
      paymentMethod: 'MOCK_PAYMENT',
      createdAt: nowIso,
    };
  });
}

/**
 * Retrieves an order and all its purchased items by unique orderId, or throws 404 when absent.
 */
export function getOrderById(orderId: string): OrderSummary {
  const orderRow = db.select().from(orders).where(eq(orders.orderId, orderId)).get();

  if (!orderRow) {
    throw new AppError(`Order '${orderId}' was not found.`, 404, 'ORDER_NOT_FOUND');
  }

  const itemRows = db
    .select()
    .from(orderItems)
    .where(eq(orderItems.orderId, orderId))
    .orderBy(asc(orderItems.id))
    .all();

  return {
    orderId: orderRow.orderId,
    customer: {
      name: orderRow.customerName,
      email: orderRow.customerEmail,
      phone: orderRow.customerPhone,
      address: orderRow.deliveryAddress,
      city: orderRow.city,
      state: orderRow.state,
      pincode: orderRow.pincode,
    },
    items: itemRows.map((item) => ({
      productId: item.productId,
      name: item.productName,
      image: item.productImage,
      unitPrice: item.unitPrice,
      quantity: item.quantity,
      lineTotal: item.lineTotal,
    })),
    subtotal: orderRow.subtotal,
    shippingFee: orderRow.shippingFee,
    total: orderRow.total,
    status: orderRow.status as OrderStatus,
    paymentMethod: 'MOCK_PAYMENT',
    createdAt: orderRow.createdAt,
  };
}
