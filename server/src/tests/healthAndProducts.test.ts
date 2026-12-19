import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../app.js';

describe('Health and Product APIs', () => {
  it('GET /api/health returns 200 with connected database status and security headers', async () => {
    const res = await request(app).get('/api/health');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.message).toBe('NOVA MART API is running smoothly.');
    expect(res.body.data.status).toBe('ok');
    expect(res.body.data.database).toBe('connected');
    expect(res.headers['x-powered-by']).toBeUndefined();
    expect(res.headers['x-content-type-options']).toBe('nosniff');
  });

  it('GET /api/products retrieves all 12 seeded products', async () => {
    const res = await request(app).get('/api/products');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.count).toBe(12);
    expect(res.body.data.products).toHaveLength(12);
  });

  it('GET /api/products/:id retrieves a single product by ID', async () => {
    const res = await request(app).get('/api/products/nm-elec-01');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.product.id).toBe('nm-elec-01');
    expect(res.body.data.product.name).toBe('Aether Studio Wireless Headphones');
    expect(res.body.data.product.price).toBe(4999);
  });

  it('GET /api/products supports search, category filtering, and price sorting', async () => {
    const searchRes = await request(app).get('/api/products?search=kettle');
    expect(searchRes.status).toBe(200);
    expect(searchRes.body.data.count).toBe(1);
    expect(searchRes.body.data.products[0].id).toBe('nm-home-01');

    const ascRes = await request(app).get(
      '/api/products?category=Workspace&sort=price_asc',
    );
    expect(ascRes.status).toBe(200);
    expect(ascRes.body.data.count).toBe(3);
    const ascPrices = ascRes.body.data.products.map((p: { price: number }) => p.price);
    expect(ascPrices).toEqual([949, 1699, 2199]);

    const descRes = await request(app).get(
      '/api/products?category=Workspace&sort=price_desc',
    );
    expect(descRes.status).toBe(200);
    const descPrices = descRes.body.data.products.map((p: { price: number }) => p.price);
    expect(descPrices).toEqual([2199, 1699, 949]);
  });

  it('GET /api/products returns empty list when no products match search', async () => {
    const res = await request(app).get('/api/products?search=NonExistentProductXYZ');

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data.count).toBe(0);
    expect(res.body.data.products).toEqual([]);
  });

  it('GET /api/products rejects invalid category and invalid sorting option with 400', async () => {
    const badCat = await request(app).get('/api/products?category=Furniture');
    expect(badCat.status).toBe(400);
    expect(badCat.body.success).toBe(false);
    expect(badCat.body.error.code).toBe('VALIDATION_ERROR');

    const badSort = await request(app).get('/api/products?sort=random');
    expect(badSort.status).toBe(400);
    expect(badSort.body.success).toBe(false);
    expect(badSort.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('GET /api/products/:id returns 404 for unknown ID and 400 for malformed ID', async () => {
    const missing = await request(app).get('/api/products/nm-unknown-999');
    expect(missing.status).toBe(404);
    expect(missing.body.error.code).toBe('PRODUCT_NOT_FOUND');

    const malformed = await request(app).get('/api/products/bad!id');
    expect(malformed.status).toBe(400);
    expect(malformed.body.error.code).toBe('VALIDATION_ERROR');
  });

  it('returns 404 ROUTE_NOT_FOUND for undefined endpoints', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.error.code).toBe('ROUTE_NOT_FOUND');
  });
});
