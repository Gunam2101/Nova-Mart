import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OrderConfirmationPage } from '../pages/OrderConfirmationPage';
import * as api from '../services/api';
import { MOCK_PRODUCTS } from '../services/mockProducts';
import type { CartItem, Order } from '../types';
import { renderWithProviders } from './testHelpers';

function AppRoutesForTest() {
  return (
    <Routes>
      <Route path="/cart" element={<CartPage />} />
      <Route path="/checkout" element={<CheckoutPage />} />
      <Route path="/order-confirmation/:orderId" element={<OrderConfirmationPage />} />
      <Route path="/products" element={<div>Products Catalog</div>} />
    </Routes>
  );
}

describe('Cart, Checkout, and Order Confirmation integration', () => {
  const kettle = MOCK_PRODUCTS.find((p) => p.id === 'nm-home-01')!; // ₹2,499
  const flask = MOCK_PRODUCTS.find((p) => p.id === 'nm-acc-02')!; // ₹899

  it('displays cart items, updates quantity totals, and shows empty state after removal', async () => {
    const user = userEvent.setup();
    const initialCart: CartItem[] = [{ product: flask, quantity: 1 }];

    renderWithProviders(<AppRoutesForTest />, {
      initialEntries: ['/cart'],
      preloadedCart: initialCart,
    });

    expect(screen.getByText(flask.name)).toBeInTheDocument();
    expect(screen.getByText('₹79')).toBeInTheDocument();
    expect(screen.getByText('₹978')).toBeInTheDocument();

    const increaseBtn = screen.getByRole('button', {
      name: `Increase quantity of ${flask.name}`,
    });
    await user.click(increaseBtn);

    expect(screen.getByText('Free')).toBeInTheDocument();
    expect(screen.getAllByText('₹1,798').length).toBeGreaterThanOrEqual(1);

    const removeBtn = screen.getByRole('button', {
      name: `Remove ${flask.name} from cart`,
    });
    await user.click(removeBtn);

    expect(screen.getByText('Your cart is empty')).toBeInTheDocument();
  });

  it('prevents checkout when the cart is empty', () => {
    renderWithProviders(<AppRoutesForTest />, {
      initialEntries: ['/checkout'],
      preloadedCart: [],
    });

    expect(screen.getByText('Cannot checkout with an empty cart')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Place Mock Order/i })).not.toBeInTheDocument();
  });

  it('displays validation errors when submitting invalid or empty checkout fields', async () => {
    const user = userEvent.setup();
    renderWithProviders(<AppRoutesForTest />, {
      initialEntries: ['/checkout'],
      preloadedCart: [{ product: kettle, quantity: 1 }],
    });

    await user.click(screen.getByRole('button', { name: /Place Mock Order/i }));

    expect(
      screen.getByText('Please enter your full name (at least 2 characters).'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Please enter a valid email address (e.g., ananya@example.com).'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Enter a valid 10-digit Indian mobile number (starting with 6–9).'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Enter a valid 6-digit Indian pincode (e.g., 560001).'),
    ).toBeInTheDocument();
  });

  it('keeps cart intact and shows API error when order creation fails', async () => {
    const user = userEvent.setup();
    vi.spyOn(api, 'createOrderApi').mockRejectedValueOnce(
      new api.ApiError('Insufficient stock for Terra Stoneware Pour-Over Kettle.', {
        status: 400,
        code: 'INSUFFICIENT_STOCK',
      }),
    );

    renderWithProviders(<AppRoutesForTest />, {
      initialEntries: ['/checkout'],
      preloadedCart: [{ product: kettle, quantity: 2 }],
    });

    await user.type(screen.getByLabelText(/Full Name/i), 'Rohan Kulkarni');
    await user.type(screen.getByLabelText(/Email Address/i), 'rohan@example.in');
    await user.type(screen.getByLabelText(/Phone Number/i), '9876543210');
    await user.type(
      screen.getByLabelText(/Delivery Address/i),
      '14 MG Road, Camp Area, Near Metro Station',
    );
    await user.type(screen.getByLabelText(/City/i), 'Pune');
    await user.selectOptions(screen.getByLabelText(/State/i), 'Maharashtra');
    await user.type(screen.getByLabelText(/Pincode/i), '411001');

    await user.click(screen.getByRole('button', { name: /Place Mock Order/i }));

    expect(await screen.findByText('Unable to complete order')).toBeInTheDocument();
    expect(
      screen.getAllByText('Insufficient stock for Terra Stoneware Pour-Over Kettle.').length,
    ).toBeGreaterThanOrEqual(1);

    // Cart must remain preserved in localStorage
    const stored = JSON.parse(window.localStorage.getItem('novamart_cart_v1') ?? '[]') as CartItem[];
    expect(stored).toHaveLength(1);
    expect(stored[0].quantity).toBe(2);
  });

  it('submits order to backend API, loads confirmation via GET /api/orders/:id, and clears cart', async () => {
    const user = userEvent.setup();
    const backendOrder: Order = {
      orderId: 'NM-2026-A1B2C3',
      customer: {
        name: 'Rohan Kulkarni',
        email: 'rohan@example.in',
        phone: '9876543210',
        address: '14 MG Road, Camp Area, Near Metro Station',
        city: 'Pune',
        state: 'Maharashtra',
        pincode: '411001',
      },
      items: [
        {
          productId: kettle.id,
          name: kettle.name,
          image: kettle.image,
          unitPrice: kettle.price,
          quantity: 2,
          lineTotal: 4998,
        },
      ],
      subtotal: 4998,
      shippingFee: 0,
      total: 4998,
      status: 'CONFIRMED',
      paymentMethod: 'MOCK_PAYMENT',
      createdAt: '2026-12-19T04:00:00.000Z',
    };

    const createSpy = vi.spyOn(api, 'createOrderApi').mockResolvedValueOnce(backendOrder);
    const fetchOrderSpy = vi.spyOn(api, 'fetchOrderById').mockResolvedValueOnce(backendOrder);

    renderWithProviders(<AppRoutesForTest />, {
      initialEntries: ['/checkout'],
      preloadedCart: [{ product: kettle, quantity: 2 }],
    });

    await user.type(screen.getByLabelText(/Full Name/i), 'Rohan Kulkarni');
    await user.type(screen.getByLabelText(/Email Address/i), 'rohan@example.in');
    await user.type(screen.getByLabelText(/Phone Number/i), '9876543210');
    await user.type(
      screen.getByLabelText(/Delivery Address/i),
      '14 MG Road, Camp Area, Near Metro Station',
    );
    await user.type(screen.getByLabelText(/City/i), 'Pune');
    await user.selectOptions(screen.getByLabelText(/State/i), 'Maharashtra');
    await user.type(screen.getByLabelText(/Pincode/i), '411001');

    await user.click(screen.getByRole('button', { name: /Place Mock Order/i }));

    expect(createSpy).toHaveBeenCalledWith(
      {
        customer: backendOrder.customer,
        items: [{ productId: kettle.id, quantity: 2 }],
      },
      expect.any(String),
    );

    expect(await screen.findByText('Order Confirmed')).toBeInTheDocument();
    expect(fetchOrderSpy).toHaveBeenCalledWith('NM-2026-A1B2C3');
    expect(screen.getByText('Thank you, Rohan Kulkarni!')).toBeInTheDocument();
    expect(screen.getByText('NM-2026-A1B2C3')).toBeInTheDocument();
    expect(screen.getByText(kettle.name)).toBeInTheDocument();
    expect(screen.getAllByText('₹4,998').length).toBeGreaterThanOrEqual(1);

    // Cart in localStorage should now be cleared
    expect(window.localStorage.getItem('novamart_cart_v1')).toBe('[]');
  });
});
