import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { ProductCard } from '../components/products/ProductCard';
import { QuantitySelector } from '../components/products/QuantitySelector';
import { useCart } from '../hooks/useCart';
import { ProductsPage } from '../pages/ProductsPage';
import * as api from '../services/api';
import { MOCK_PRODUCTS } from '../services/mockProducts';
import type { Product } from '../types';
import { renderWithProviders } from './testHelpers';

function CartCountSpy() {
  const { itemCount } = useCart();
  return <span data-testid="cart-count">{itemCount}</span>;
}

describe('ProductCard and QuantitySelector', () => {
  const inStockProduct: Product = {
    ...MOCK_PRODUCTS[0],
    stock: 6,
  };

  const outOfStockProduct: Product = {
    ...MOCK_PRODUCTS[0],
    id: 'oos-item',
    name: 'Volt 65W GaN Fast Charger',
    stock: 0,
  };

  it('displays product details including name, category, rating, and INR price', () => {
    renderWithProviders(<ProductCard product={inStockProduct} />);

    expect(screen.getByText(inStockProduct.name)).toBeInTheDocument();
    expect(screen.getByText(inStockProduct.category)).toBeInTheDocument();
    expect(screen.getByText(inStockProduct.rating.toFixed(1))).toBeInTheDocument();
    expect(screen.getByText('₹4,999')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: `Add ${inStockProduct.name} to cart` })).toBeEnabled();
  });

  it('adds product to cart and triggers toast notification when Add button is clicked', async () => {
    const user = userEvent.setup();
    renderWithProviders(
      <>
        <CartCountSpy />
        <ProductCard product={inStockProduct} />
      </>,
    );

    const addButton = screen.getByRole('button', {
      name: `Add ${inStockProduct.name} to cart`,
    });
    await user.click(addButton);

    expect(screen.getByTestId('cart-count')).toHaveTextContent('1');
    expect(screen.getByText('Added to cart')).toBeInTheDocument();

    // Clicking again increments quantity instead of keeping at 1
    await user.click(addButton);
    expect(screen.getByTestId('cart-count')).toHaveTextContent('2');
  });

  it('disables adding an out-of-stock product to the cart', () => {
    renderWithProviders(<ProductCard product={outOfStockProduct} />);

    expect(screen.getByText('Out of Stock')).toBeInTheDocument();
    const soldOutBtn = screen.getByRole('button', {
      name: `Add ${outOfStockProduct.name} to cart`,
    });
    expect(soldOutBtn).toBeDisabled();
    expect(soldOutBtn).toHaveTextContent('Sold Out');
  });

  it('QuantitySelector respects minimum limit of 1 and maximum stock limit', async () => {
    const user = userEvent.setup();
    const onChangeSpy = vi.fn();

    function ControlledSelector() {
      const [qty, setQty] = useState(1);
      return (
        <QuantitySelector
          quantity={qty}
          max={3}
          productName="Desk Lamp"
          onChange={(next) => {
            setQty(next);
            onChangeSpy(next);
          }}
        />
      );
    }

    renderWithProviders(<ControlledSelector />);

    const decreaseBtn = screen.getByRole('button', { name: 'Decrease quantity of Desk Lamp' });
    const increaseBtn = screen.getByRole('button', { name: 'Increase quantity of Desk Lamp' });

    expect(decreaseBtn).toBeDisabled();
    expect(increaseBtn).toBeEnabled();

    await user.click(increaseBtn);
    await user.click(increaseBtn);
    expect(onChangeSpy).toHaveBeenLastCalledWith(3);

    expect(increaseBtn).toBeDisabled();
    expect(decreaseBtn).toBeEnabled();

    await user.click(decreaseBtn);
    expect(onChangeSpy).toHaveBeenLastCalledWith(2);
  });
});

describe('ProductsPage API integration, loading, and error states', () => {
  it('displays loading skeletons, filters products via API, and shows no-results state', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'fetchProducts').mockImplementation(async (params = {}) => {
      const search = params.search?.toLowerCase() ?? '';
      return MOCK_PRODUCTS.filter((p) => {
        const matchesCat =
          !params.category || params.category === 'All' || p.category === params.category;
        const matchesSearch = !search || p.name.toLowerCase().includes(search);
        return matchesCat && matchesSearch;
      });
    });

    renderWithProviders(<ProductsPage />);

    // Loading state shows skeletons initially
    expect(screen.getByLabelText('Loading products')).toBeInTheDocument();

    // Renders catalog products once resolved
    expect(await screen.findByText('Aether Studio Wireless Headphones')).toBeInTheDocument();

    // Filter by Workspace category
    await user.click(screen.getByRole('button', { name: 'Workspace' }));
    expect(await screen.findByText('Kanso Aluminium Laptop Stand')).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.queryByText('Aether Studio Wireless Headphones')).not.toBeInTheDocument();
    });

    // Search with no matches
    const searchInput = screen.getByLabelText('Search products by name');
    await user.type(searchInput, 'NonExistentItemXYZ');
    expect(await screen.findByText('No matching products found')).toBeInTheDocument();

    // Reset filters brings catalog back
    await user.click(screen.getByRole('button', { name: 'Reset Filters' }));
    expect(await screen.findByText('Aether Studio Wireless Headphones')).toBeInTheDocument();
  });

  it('displays error state and retries when backend API is unavailable', async () => {
    const user = userEvent.setup();
    const fetchSpy = vi
      .spyOn(api, 'fetchProducts')
      .mockRejectedValueOnce(
        new api.ApiError('Unable to connect to the NOVA MART server.', {
          status: 0,
          code: 'NETWORK_ERROR',
          isNetworkError: true,
        }),
      )
      .mockResolvedValueOnce(MOCK_PRODUCTS);

    renderWithProviders(<ProductsPage />);

    expect(await screen.findByText('Unable to load catalog')).toBeInTheDocument();
    expect(screen.getByText('Unable to connect to the NOVA MART server.')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Try Again' }));
    expect(await screen.findByText('Aether Studio Wireless Headphones')).toBeInTheDocument();
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
