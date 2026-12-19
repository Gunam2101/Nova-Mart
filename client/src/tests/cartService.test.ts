import { describe, expect, it } from 'vitest';
import {
  addProductToCart,
  calculateCartSummary,
  FREE_SHIPPING_THRESHOLD_INR,
  removeProductFromCart,
  STANDARD_SHIPPING_FEE_INR,
  updateCartItemQuantity,
} from '../services/cartService';
import type { CartItem, Product } from '../types';

const makeProduct = (overrides: Partial<Product> = {}): Product => ({
  id: 'prod-1',
  name: 'Test Wireless Headphones',
  description: 'Studio sound headphones',
  price: 1200,
  image: 'https://example.com/headphones.jpg',
  category: 'Electronics',
  rating: 4.7,
  stock: 5,
  createdAt: '2026-12-01T00:00:00Z',
  ...overrides,
});

describe('cartService', () => {
  it('adds a new product to an empty cart', () => {
    const product = makeProduct();
    const result = addProductToCart([], product, 1);

    expect(result).toHaveLength(1);
    expect(result[0].product.id).toBe('prod-1');
    expect(result[0].quantity).toBe(1);
  });

  it('increments quantity instead of duplicating when adding the same product again', () => {
    const product = makeProduct({ stock: 10 });
    const firstAdd = addProductToCart([], product, 2);
    const secondAdd = addProductToCart(firstAdd, product, 3);

    expect(secondAdd).toHaveLength(1);
    expect(secondAdd[0].quantity).toBe(5);
  });

  it('prevents quantity from exceeding available stock on add and update', () => {
    const product = makeProduct({ stock: 3 });

    const addedTooMany = addProductToCart([], product, 8);
    expect(addedTooMany[0].quantity).toBe(3);

    const addedMore = addProductToCart(addedTooMany, product, 2);
    expect(addedMore[0].quantity).toBe(3);

    const updatedTooHigh = updateCartItemQuantity(addedTooMany, product.id, 99);
    expect(updatedTooHigh[0].quantity).toBe(3);
  });

  it('ignores adding an out-of-stock product', () => {
    const outOfStock = makeProduct({ id: 'oos-1', stock: 0 });
    const result = addProductToCart([], outOfStock, 1);
    expect(result).toEqual([]);
  });

  it('updates item quantity within valid bounds', () => {
    const product = makeProduct({ stock: 10 });
    const initial = addProductToCart([], product, 1);
    const updated = updateCartItemQuantity(initial, product.id, 4);

    expect(updated[0].quantity).toBe(4);
  });

  it('prevents quantity from dropping below 1 for zero, negative, or NaN inputs', () => {
    const product = makeProduct({ stock: 10 });
    const initial = addProductToCart([], product, 3);

    expect(updateCartItemQuantity(initial, product.id, 0)[0].quantity).toBe(1);
    expect(updateCartItemQuantity(initial, product.id, -5)[0].quantity).toBe(1);
    expect(updateCartItemQuantity(initial, product.id, Number.NaN)[0].quantity).toBe(1);
  });

  it('removes an item from the cart without affecting other items', () => {
    const p1 = makeProduct({ id: 'p1', price: 500 });
    const p2 = makeProduct({ id: 'p2', price: 800 });
    const cart: CartItem[] = [
      { product: p1, quantity: 1 },
      { product: p2, quantity: 2 },
    ];

    const updated = removeProductFromCart(cart, 'p1');
    expect(updated).toHaveLength(1);
    expect(updated[0].product.id).toBe('p2');
  });

  it('returns zeroed totals for an empty cart', () => {
    expect(calculateCartSummary([])).toEqual({
      itemCount: 0,
      subtotal: 0,
      shippingFee: 0,
      total: 0,
    });
  });

  it('charges ₹79 shipping when subtotal is below ₹999', () => {
    const budgetItem = makeProduct({ id: 'flask', price: 899, stock: 5 });
    const summary = calculateCartSummary([{ product: budgetItem, quantity: 1 }]);

    expect(summary.itemCount).toBe(1);
    expect(summary.subtotal).toBe(899);
    expect(summary.shippingFee).toBe(STANDARD_SHIPPING_FEE_INR);
    expect(summary.total).toBe(899 + STANDARD_SHIPPING_FEE_INR);
  });

  it('grants free shipping when subtotal is exactly ₹999 or higher', () => {
    const exactThreshold = makeProduct({ id: 'exact', price: FREE_SHIPPING_THRESHOLD_INR });
    const exactSummary = calculateCartSummary([{ product: exactThreshold, quantity: 1 }]);
    expect(exactSummary.shippingFee).toBe(0);
    expect(exactSummary.total).toBe(FREE_SHIPPING_THRESHOLD_INR);

    const p1 = makeProduct({ id: 'p1', price: 600 });
    const p2 = makeProduct({ id: 'p2', price: 450 });
    const multiSummary = calculateCartSummary([
      { product: p1, quantity: 2 },
      { product: p2, quantity: 1 },
    ]);
    expect(multiSummary.itemCount).toBe(3);
    expect(multiSummary.subtotal).toBe(1650);
    expect(multiSummary.shippingFee).toBe(0);
    expect(multiSummary.total).toBe(1650);
  });

  it('rounds decimal currency calculations cleanly', () => {
    const decimalProduct = makeProduct({ id: 'dec', price: 199.99, stock: 10 });
    const summary = calculateCartSummary([{ product: decimalProduct, quantity: 3 }]);

    expect(summary.subtotal).toBe(599.97);
    expect(summary.shippingFee).toBe(STANDARD_SHIPPING_FEE_INR);
    expect(summary.total).toBe(678.97);
  });
});
