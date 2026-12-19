import type { CartItem, Product } from '../types';

export const FREE_SHIPPING_THRESHOLD_INR = 999;
export const STANDARD_SHIPPING_FEE_INR = 79;

/**
 * Rounds currency values safely to 2 decimal places to avoid floating-point drift.
 */
export function roundCurrency(amount: number): number {
  if (!Number.isFinite(amount)) {
    return 0;
  }
  return Math.round((amount + Number.EPSILON) * 100) / 100;
}

/**
 * Normalizes a requested quantity to a safe positive integer (>= 1).
 * Caps to product stock when stock > 0.
 */
export function normalizeQuantity(quantity: number, maxStock?: number): number {
  if (!Number.isFinite(quantity) || Number.isNaN(quantity)) {
    return 1;
  }
  const integerQty = Math.floor(quantity);
  const clampedMin = Math.max(1, integerQty);
  if (typeof maxStock === 'number' && maxStock > 0) {
    return Math.min(clampedMin, maxStock);
  }
  return clampedMin;
}

/**
 * Adds a product to the cart or increments its quantity if already present.
 * Prevents duplicate cart rows for the same product.
 */
export function addProductToCart(
  items: CartItem[],
  product: Product,
  quantityToAdd = 1,
): CartItem[] {
  if (product.stock <= 0) {
    return items;
  }

  const safeAddQty = normalizeQuantity(quantityToAdd, product.stock);
  const existingIndex = items.findIndex((item) => item.product.id === product.id);

  if (existingIndex === -1) {
    return [...items, { product, quantity: safeAddQty }];
  }

  return items.map((item, index) => {
    if (index !== existingIndex) {
      return item;
    }
    const nextQty = normalizeQuantity(item.quantity + safeAddQty, product.stock);
    return { ...item, product, quantity: nextQty };
  });
}

/**
 * Updates the quantity of an existing cart item, never allowing quantity below 1.
 */
export function updateCartItemQuantity(
  items: CartItem[],
  productId: string,
  nextQuantity: number,
): CartItem[] {
  return items.map((item) => {
    if (item.product.id !== productId) {
      return item;
    }
    return {
      ...item,
      quantity: normalizeQuantity(nextQuantity, item.product.stock),
    };
  });
}

/**
 * Removes a product completely from the cart.
 */
export function removeProductFromCart(items: CartItem[], productId: string): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}

/**
 * Computes cart item count, subtotal, shipping fee, and final total in INR.
 */
export function calculateCartSummary(items: CartItem[]): {
  itemCount: number;
  subtotal: number;
  shippingFee: number;
  total: number;
} {
  if (items.length === 0) {
    return {
      itemCount: 0,
      subtotal: 0,
      shippingFee: 0,
      total: 0,
    };
  }

  let itemCount = 0;
  let rawSubtotal = 0;

  for (const item of items) {
    const safeQty = normalizeQuantity(item.quantity);
    const safePrice = Number.isFinite(item.product.price) && item.product.price >= 0
      ? item.product.price
      : 0;
    itemCount += safeQty;
    rawSubtotal += safePrice * safeQty;
  }

  const subtotal = roundCurrency(rawSubtotal);
  const shippingFee = subtotal >= FREE_SHIPPING_THRESHOLD_INR ? 0 : STANDARD_SHIPPING_FEE_INR;
  const total = roundCurrency(subtotal + shippingFee);

  return {
    itemCount,
    subtotal,
    shippingFee,
    total,
  };
}
