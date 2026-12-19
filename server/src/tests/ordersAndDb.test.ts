import { eq } from 'drizzle-orm';
import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../app.js';
import { db, sqlite } from '../config/database.js';
import { seedProducts } from '../db/seed.js';
import { orderItems, orders, products } from '../models/schema.js';

const validCustomer = {
  name: 'Siddharth Verma',
  email: 'siddharth.verma@example.in',
  phone: '9876543210',
  address: '101 Brigade Road, Shanthala Nagar',
  city: 'Bengaluru',
  state: 'Karnataka',
  pincode: '560001',
};

describe('Order APIs and SQLite Database Integrity', () => {
  it('creates an order below ₹999 with ₹79 shipping, reduces stock, and persists relational rows', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({
        customer: validCustomer,
        items: [{ productId: 'nm-acc-02', quantity: 1 }], // ₹899, initial stock 34
      });

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);

    const order = res.body.data.order;
    expect(order.orderId).toMatch(/^NM-\d{4}-[A-F0-9]{6}$/);
    expect(order.subtotal).toBe(899);
    expect(order.shippingFee).toBe(79);
    expect(order.total).toBe(978);
    expect(order.status).toBe('CONFIRMED');

    // Verify product stock reduced in SQLite
    const updatedProduct = db
      .select()
      .from(products)
      .where(eq(products.id, 'nm-acc-02'))
      .get();
    expect(updatedProduct?.stock).toBe(33);

    // Verify order & order_items relationship in SQLite
    const storedOrder = db
      .select()
      .from(orders)
      .where(eq(orders.orderId, order.orderId))
      .get();
    const storedItems = db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, order.orderId))
      .all();

    expect(storedOrder?.total).toBe(978);
    expect(storedItems).toHaveLength(1);
    expect(storedItems[0].productId).toBe('nm-acc-02');
    expect(storedItems[0].quantity).toBe(1);
  });

  it('applies free shipping at ₹999 or above and supports +91 phone prefix', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({
        customer: { ...validCustomer, phone: '+91 9876543210' },
        items: [{ productId: 'nm-home-01', quantity: 1 }], // ₹2,499
      });

    expect(res.status).toBe(201);
    expect(res.body.data.order.subtotal).toBe(2499);
    expect(res.body.data.order.shippingFee).toBe(0);
    expect(res.body.data.order.total).toBe(2499);
  });

  it('ignores manipulated frontend prices and totals', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({
        customer: validCustomer,
        subtotal: 1,
        shippingFee: 0,
        total: 1,
        items: [{ productId: 'nm-home-01', quantity: 2, unitPrice: 1, price: 1 }],
      });

    expect(res.status).toBe(201);
    const order = res.body.data.order;
    expect(order.items[0].unitPrice).toBe(2499);
    expect(order.items[0].lineTotal).toBe(4998);
    expect(order.subtotal).toBe(4998);
    expect(order.total).toBe(4998);
  });

  it('rejects empty customer details, invalid email, invalid phone, and invalid PIN code', async () => {
    const emptyCustomerRes = await request(app)
      .post('/api/orders')
      .send({ customer: {}, items: [{ productId: 'nm-elec-01', quantity: 1 }] });
    expect(emptyCustomerRes.status).toBe(400);
    expect(emptyCustomerRes.body.error.code).toBe('VALIDATION_ERROR');

    const badFieldsRes = await request(app)
      .post('/api/orders')
      .send({
        customer: {
          ...validCustomer,
          email: 'invalid-email',
          phone: '12345',
          pincode: '012345',
        },
        items: [{ productId: 'nm-elec-01', quantity: 1 }],
      });
    expect(badFieldsRes.status).toBe(400);
    const fields = badFieldsRes.body.error.details.map((d: { field: string }) => d.field);
    expect(fields).toContain('customer.email');
    expect(fields).toContain('customer.phone');
    expect(fields).toContain('customer.pincode');
  });

  it('rejects invalid product IDs, zero quantity, negative quantity, and duplicate items', async () => {
    const badProduct = await request(app)
      .post('/api/orders')
      .send({
        customer: validCustomer,
        items: [{ productId: 'nm-unknown-product', quantity: 1 }],
      });
    expect(badProduct.status).toBe(400);
    expect(badProduct.body.error.code).toBe('INVALID_PRODUCT_ID');

    const zeroQty = await request(app)
      .post('/api/orders')
      .send({
        customer: validCustomer,
        items: [{ productId: 'nm-elec-01', quantity: 0 }],
      });
    expect(zeroQty.status).toBe(400);
    expect(zeroQty.body.error.code).toBe('VALIDATION_ERROR');

    const negQty = await request(app)
      .post('/api/orders')
      .send({
        customer: validCustomer,
        items: [{ productId: 'nm-elec-01', quantity: -3 }],
      });
    expect(negQty.status).toBe(400);
    expect(negQty.body.error.code).toBe('VALIDATION_ERROR');

    const dupItems = await request(app)
      .post('/api/orders')
      .send({
        customer: validCustomer,
        items: [
          { productId: 'nm-elec-01', quantity: 1 },
          { productId: 'nm-elec-01', quantity: 2 },
        ],
      });
    expect(dupItems.status).toBe(400);
    expect(dupItems.body.error.code).toBe('DUPLICATE_ORDER_ITEM');
  });

  it('rejects out-of-stock products and quantities exceeding available stock', async () => {
    const oosRes = await request(app)
      .post('/api/orders')
      .send({
        customer: validCustomer,
        items: [{ productId: 'nm-elec-03', quantity: 1 }], // stock = 0
      });
    expect(oosRes.status).toBe(400);
    expect(oosRes.body.error.code).toBe('OUT_OF_STOCK');

    const exceedRes = await request(app)
      .post('/api/orders')
      .send({
        customer: validCustomer,
        items: [{ productId: 'nm-fash-02', quantity: 10 }], // stock = 4
      });
    expect(exceedRes.status).toBe(400);
    expect(exceedRes.body.error.code).toBe('INSUFFICIENT_STOCK');
  });

  it('rolls back entire SQLite transaction if a later item fails stock check', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({
        customer: validCustomer,
        items: [
          { productId: 'nm-work-01', quantity: 3 }, // valid, stock 25
          { productId: 'nm-fash-02', quantity: 50 }, // fails, stock 4
        ],
      });

    expect(res.status).toBe(400);
    expect(res.body.error.code).toBe('INSUFFICIENT_STOCK');

    // nm-work-01 stock must remain untouched at 25
    const stand = db.select().from(products).where(eq(products.id, 'nm-work-01')).get();
    expect(stand?.stock).toBe(25);

    // Zero orders or order_items committed
    expect(db.select().from(orders).all()).toHaveLength(0);
    expect(db.select().from(orderItems).all()).toHaveLength(0);
  });

  it('prevents duplicate order submissions using Idempotency-Key header', async () => {
    const key = 'checkout-req-12345678';
    const payload = {
      customer: validCustomer,
      items: [{ productId: 'nm-work-01', quantity: 2 }],
    };

    const first = await request(app)
      .post('/api/orders')
      .set('Idempotency-Key', key)
      .send(payload);
    expect(first.status).toBe(201);

    const second = await request(app)
      .post('/api/orders')
      .set('Idempotency-Key', key)
      .send(payload);
    expect(second.status).toBe(409);
    expect(second.body.error.code).toBe('DUPLICATE_ORDER');

    // Stock should only be reduced once (25 -> 23)
    const stand = db.select().from(products).where(eq(products.id, 'nm-work-01')).get();
    expect(stand?.stock).toBe(23);
  });

  it('retrieves a created order via GET /api/orders/:id and returns 404 for unknown orders', async () => {
    const createRes = await request(app)
      .post('/api/orders')
      .send({
        customer: validCustomer,
        items: [{ productId: 'nm-elec-01', quantity: 1 }],
      });
    const orderId = createRes.body.data.order.orderId as string;

    const getRes = await request(app).get(`/api/orders/${orderId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.body.data.order.orderId).toBe(orderId);
    expect(getRes.body.data.order.customer.name).toBe(validCustomer.name);
    expect(getRes.body.data.order.items).toHaveLength(1);

    const missingRes = await request(app).get('/api/orders/NM-2026-ABCDEF');
    expect(missingRes.status).toBe(404);
    expect(missingRes.body.error.code).toBe('ORDER_NOT_FOUND');
  });

  it('handles invalid JSON payloads gracefully without leaking stack traces', async () => {
    const res = await request(app)
      .post('/api/orders')
      .set('Content-Type', 'application/json')
      .send('{"customer": "broken-json"');

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('INVALID_JSON');
    expect(JSON.stringify(res.body)).not.toContain('SyntaxError');
  });

  it('enforces SQLite foreign keys and prevents duplicate product seeding', () => {
    const fkPragma = sqlite.pragma('foreign_keys', { simple: true });
    expect(fkPragma).toBe(1);

    const reseedResult = seedProducts();
    expect(reseedResult.insertedCount).toBe(0);
    expect(reseedResult.totalCount).toBe(12);
  });
});
