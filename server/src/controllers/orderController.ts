import type { Request, Response } from 'express';
import type { CreateOrderInput } from '../models/order.types.js';
import { createOrder, getOrderById } from '../services/orderService.js';

/**
 * Handles POST /api/orders. Extracts only customer details and item IDs/quantities,
 * ignoring any price/total fields sent by the client.
 */
export function createOrderController(req: Request, res: Response): void {
  const body = req.body as Partial<CreateOrderInput>;
  const rawIdempotencyKey = req.header('Idempotency-Key');
  const idempotencyKey =
    typeof rawIdempotencyKey === 'string' && rawIdempotencyKey.trim()
      ? rawIdempotencyKey.trim()
      : undefined;

  const order = createOrder({
    customer: {
      name: String(body.customer?.name ?? ''),
      email: String(body.customer?.email ?? ''),
      phone: String(body.customer?.phone ?? ''),
      address: String(body.customer?.address ?? ''),
      city: String(body.customer?.city ?? ''),
      state: String(body.customer?.state ?? ''),
      pincode: String(body.customer?.pincode ?? ''),
    },
    items: Array.isArray(body.items)
      ? body.items.map((item) => ({
          productId: String(item.productId ?? ''),
          quantity: Number(item.quantity),
        }))
      : [],
    idempotencyKey,
  });

  res.status(201).json({
    success: true,
    message: 'Order created successfully.',
    data: {
      order,
    },
  });
}

/**
 * Handles GET /api/orders/:id and returns the stored order summary.
 */
export function getOrderByIdController(req: Request, res: Response): void {
  const orderId = String(req.params.id ?? '');
  const order = getOrderById(orderId);

  res.status(200).json({
    success: true,
    message: 'Order retrieved successfully.',
    data: {
      order,
    },
  });
}
