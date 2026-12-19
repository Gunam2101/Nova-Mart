import { render } from '@testing-library/react';
import type { ReactElement } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { ToastContainer } from '../components/ui/ToastContainer';
import { CartProvider } from '../context/CartContext';
import { ToastProvider } from '../context/ToastContext';
import type { CartItem } from '../types';

interface RenderWithProvidersOptions {
  initialEntries?: string[];
  preloadedCart?: CartItem[];
}

/**
 * Renders a component or route tree wrapped in CartProvider, ToastProvider, and MemoryRouter.
 */
export function renderWithProviders(
  ui: ReactElement,
  { initialEntries = ['/'], preloadedCart }: RenderWithProvidersOptions = {},
) {
  if (preloadedCart) {
    window.localStorage.setItem('novamart_cart_v1', JSON.stringify(preloadedCart));
  }

  return render(
    <ToastProvider>
      <CartProvider>
        <MemoryRouter initialEntries={initialEntries}>
          {ui}
          <ToastContainer />
        </MemoryRouter>
      </CartProvider>
    </ToastProvider>,
  );
}
