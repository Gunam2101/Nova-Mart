import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import {
  addProductToCart,
  calculateCartSummary,
  removeProductFromCart,
  updateCartItemQuantity,
} from '../services/cartService';
import type { CartItem, Product } from '../types';
import { CartContext } from './cartContextObject';

const CART_STORAGE_KEY = 'novamart_cart_v1';

function loadSavedCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(
      (entry): entry is CartItem =>
        Boolean(entry) &&
        typeof entry === 'object' &&
        'product' in entry &&
        'quantity' in entry &&
        typeof entry.quantity === 'number' &&
        entry.quantity >= 1 &&
        Boolean(entry.product) &&
        typeof entry.product.id === 'string' &&
        typeof entry.product.price === 'number',
    );
  } catch {
    return [];
  }
}

/**
 * Provides persistent shopping cart state and quantity operations across the application.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(loadSavedCart);

  useEffect(() => {
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage write errors in restricted browsing modes
    }
  }, [items]);

  const addToCart = useCallback((product: Product, quantity = 1) => {
    setItems((prev) => addProductToCart(prev, product, quantity));
  }, []);

  const updateQuantity = useCallback((productId: string, quantity: number) => {
    setItems((prev) => updateCartItemQuantity(prev, productId, quantity));
  }, []);

  const removeFromCart = useCallback((productId: string) => {
    setItems((prev) => removeProductFromCart(prev, productId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const summary = useMemo(() => calculateCartSummary(items), [items]);

  const value = useMemo(
    () => ({
      items,
      itemCount: summary.itemCount,
      subtotal: summary.subtotal,
      shippingFee: summary.shippingFee,
      total: summary.total,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
    }),
    [items, summary, addToCart, updateQuantity, removeFromCart, clearCart],
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
