import { useContext } from 'react';
import { CartContext } from '../context/cartContextObject';

/**
 * Hook to access NOVA MART cart items, totals, and mutation actions.
 */
export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
