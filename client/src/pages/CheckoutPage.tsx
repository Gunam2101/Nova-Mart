import { AlertCircle, ArrowLeft, Lock, ShieldCheck, ShoppingBag } from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ProductImage } from '../components/products/ProductImage';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { ApiError, createOrderApi } from '../services/api';
import type { CustomerDetails } from '../types';
import { formatINR } from '../utils/currency';
import {
  INDIAN_STATES,
  validateCheckoutForm,
  type CheckoutFormErrors,
} from '../utils/validation';

const INITIAL_FORM: CustomerDetails = {
  name: '',
  email: '',
  phone: '',
  address: '',
  city: '',
  state: '',
  pincode: '',
};

/**
 * Checkout page submitting orders to POST /api/orders with server-side price & stock verification.
 */
export function CheckoutPage() {
  const { items, subtotal, shippingFee, total, clearCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [formData, setFormData] = useState<CustomerDetails>(INITIAL_FORM);
  const [errors, setErrors] = useState<CheckoutFormErrors>({});
  const [touched, setTouched] = useState<Partial<Record<keyof CustomerDetails, boolean>>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const idempotencyKeyRef = useRef<string | null>(null);

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Cannot checkout with an empty cart"
          description="Add at least one item to your shopping cart before proceeding to delivery details."
          action={
            <Link to="/products">
              <Button variant="primary" size="lg">
                Browse Products
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const handleFieldChange = (
    event: ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = event.target;
    const fieldName = name as keyof CustomerDetails;
    const nextData = { ...formData, [fieldName]: value };
    setFormData(nextData);
    if (submitError) {
      setSubmitError(null);
    }

    if (touched[fieldName]) {
      const nextErrors = validateCheckoutForm(nextData);
      setErrors((prev) => ({ ...prev, [fieldName]: nextErrors[fieldName] }));
    }
  };

  const handleFieldBlur = (fieldName: keyof CustomerDetails) => {
    setTouched((prev) => ({ ...prev, [fieldName]: true }));
    const nextErrors = validateCheckoutForm(formData);
    setErrors((prev) => ({ ...prev, [fieldName]: nextErrors[fieldName] }));
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting || items.length === 0) {
      return;
    }

    const validationErrors = validateCheckoutForm(formData);
    setErrors(validationErrors);
    setTouched({
      name: true,
      email: true,
      phone: true,
      address: true,
      city: true,
      state: true,
      pincode: true,
    });

    if (Object.keys(validationErrors).length > 0) {
      showToast('Please check the highlighted fields', {
        description: 'Some required delivery details are missing or invalid.',
        variant: 'error',
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    if (!idempotencyKeyRef.current) {
      idempotencyKeyRef.current = `nm-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
    }

    try {
      const order = await createOrderApi(
        {
          customer: formData,
          items: items.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
        },
        idempotencyKeyRef.current,
      );

      clearCart();
      showToast('Order placed successfully', {
        description: `Order ID: ${order.orderId}`,
        variant: 'success',
      });
      navigate(`/order-confirmation/${order.orderId}`, { state: { order } });
    } catch (err) {
      const message =
        err instanceof ApiError
          ? err.message
          : 'Unable to place your order right now. Your cart items have been preserved.';
      setSubmitError(message);
      showToast('Order submission failed', {
        description: message,
        variant: 'error',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const inputClass = (field: keyof CustomerDetails) =>
    `mt-1.5 block w-full rounded-lg border px-3.5 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:outline-none ${
      errors[field]
        ? 'border-rose-500 bg-rose-50/40 focus:border-rose-600'
        : 'border-zinc-200 bg-white focus:border-teal-700'
    }`;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-zinc-600 hover:text-zinc-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Cart
      </Link>

      <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900">
        Checkout
      </h1>
      <p className="mt-1 text-sm text-zinc-600">
        Enter your Indian delivery details below to complete this simulated order.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Delivery & Contact Form */}
        <form
          onSubmit={handleSubmit}
          noValidate
          className="space-y-6 rounded-2xl border border-zinc-200 bg-white p-6 sm:p-8 lg:col-span-7"
        >
          <div>
            <h2 className="text-lg font-semibold text-zinc-900">
              Customer &amp; Delivery Details
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              All fields marked with * are required.
            </p>
          </div>

          {submitError ? (
            <div
              role="alert"
              className="flex items-start gap-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-900"
            >
              <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <p className="font-semibold">Unable to complete order</p>
                <p className="mt-0.5 text-xs leading-relaxed text-rose-800">{submitError}</p>
              </div>
            </div>
          ) : null}

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="checkout-name" className="block text-sm font-medium text-zinc-800">
                Full Name *
              </label>
              <input
                id="checkout-name"
                name="name"
                type="text"
                autoComplete="name"
                value={formData.name}
                onChange={handleFieldChange}
                onBlur={() => handleFieldBlur('name')}
                aria-invalid={Boolean(errors.name)}
                aria-describedby={errors.name ? 'checkout-name-error' : undefined}
                placeholder="e.g., Aarav Sharma"
                className={inputClass('name')}
              />
              {errors.name ? (
                <p id="checkout-name-error" role="alert" className="mt-1.5 text-xs text-rose-600">
                  {errors.name}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="checkout-email" className="block text-sm font-medium text-zinc-800">
                Email Address *
              </label>
              <input
                id="checkout-email"
                name="email"
                type="email"
                autoComplete="email"
                value={formData.email}
                onChange={handleFieldChange}
                onBlur={() => handleFieldBlur('email')}
                aria-invalid={Boolean(errors.email)}
                aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                placeholder="aarav@example.com"
                className={inputClass('email')}
              />
              {errors.email ? (
                <p id="checkout-email-error" role="alert" className="mt-1.5 text-xs text-rose-600">
                  {errors.email}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="checkout-phone" className="block text-sm font-medium text-zinc-800">
                Phone Number (India) *
              </label>
              <input
                id="checkout-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                value={formData.phone}
                onChange={handleFieldChange}
                onBlur={() => handleFieldBlur('phone')}
                aria-invalid={Boolean(errors.phone)}
                aria-describedby={errors.phone ? 'checkout-phone-error' : undefined}
                placeholder="9876543210"
                className={inputClass('phone')}
              />
              {errors.phone ? (
                <p id="checkout-phone-error" role="alert" className="mt-1.5 text-xs text-rose-600">
                  {errors.phone}
                </p>
              ) : null}
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="checkout-address" className="block text-sm font-medium text-zinc-800">
                Delivery Address *
              </label>
              <textarea
                id="checkout-address"
                name="address"
                rows={3}
                autoComplete="street-address"
                value={formData.address}
                onChange={handleFieldChange}
                onBlur={() => handleFieldBlur('address')}
                aria-invalid={Boolean(errors.address)}
                aria-describedby={errors.address ? 'checkout-address-error' : undefined}
                placeholder="Flat / House No., Building, Street, Locality"
                className={inputClass('address')}
              />
              {errors.address ? (
                <p id="checkout-address-error" role="alert" className="mt-1.5 text-xs text-rose-600">
                  {errors.address}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="checkout-city" className="block text-sm font-medium text-zinc-800">
                City *
              </label>
              <input
                id="checkout-city"
                name="city"
                type="text"
                autoComplete="address-level2"
                value={formData.city}
                onChange={handleFieldChange}
                onBlur={() => handleFieldBlur('city')}
                aria-invalid={Boolean(errors.city)}
                aria-describedby={errors.city ? 'checkout-city-error' : undefined}
                placeholder="Bengaluru"
                className={inputClass('city')}
              />
              {errors.city ? (
                <p id="checkout-city-error" role="alert" className="mt-1.5 text-xs text-rose-600">
                  {errors.city}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="checkout-state" className="block text-sm font-medium text-zinc-800">
                State *
              </label>
              <select
                id="checkout-state"
                name="state"
                value={formData.state}
                onChange={handleFieldChange}
                onBlur={() => handleFieldBlur('state')}
                aria-invalid={Boolean(errors.state)}
                aria-describedby={errors.state ? 'checkout-state-error' : undefined}
                className={inputClass('state')}
              >
                <option value="">Select state</option>
                {INDIAN_STATES.map((stateName) => (
                  <option key={stateName} value={stateName}>
                    {stateName}
                  </option>
                ))}
              </select>
              {errors.state ? (
                <p id="checkout-state-error" role="alert" className="mt-1.5 text-xs text-rose-600">
                  {errors.state}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="checkout-pincode" className="block text-sm font-medium text-zinc-800">
                Pincode *
              </label>
              <input
                id="checkout-pincode"
                name="pincode"
                type="text"
                inputMode="numeric"
                maxLength={6}
                autoComplete="postal-code"
                value={formData.pincode}
                onChange={handleFieldChange}
                onBlur={() => handleFieldBlur('pincode')}
                aria-invalid={Boolean(errors.pincode)}
                aria-describedby={errors.pincode ? 'checkout-pincode-error' : undefined}
                placeholder="560001"
                className={inputClass('pincode')}
              />
              {errors.pincode ? (
                <p id="checkout-pincode-error" role="alert" className="mt-1.5 text-xs text-rose-600">
                  {errors.pincode}
                </p>
              ) : null}
            </div>
          </div>

          {/* Mock Payment Notice */}
          <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4">
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-700" />
              <div className="text-xs leading-relaxed text-teal-950">
                <p className="font-semibold">Simulated Mock Payment &amp; Delivery</p>
                <p className="mt-0.5 text-teal-900">
                  Order totals are calculated securely from verified catalog prices on the server. Do not enter real card, bank, or UPI credentials.
                </p>
              </div>
            </div>
          </div>

          <Button
            type="submit"
            variant="primary"
            size="lg"
            fullWidth
            disabled={isSubmitting}
          >
            <Lock className="h-4 w-4" />
            {isSubmitting ? 'Placing Order...' : `Place Mock Order · ${formatINR(total)}`}
          </Button>
        </form>

        {/* Order Summary Sidebar */}
        <aside className="lg:col-span-5">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-zinc-900">Order Summary</h2>

            <ul className="mt-5 divide-y divide-zinc-100">
              {items.map(({ product, quantity }) => (
                <li key={product.id} className="flex items-center gap-3.5 py-3.5 first:pt-0">
                  <div className="h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                    <ProductImage
                      src={product.image}
                      alt={product.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-900">
                      {product.name}
                    </p>
                    <p className="text-xs text-zinc-500">
                      Qty: {quantity} × {formatINR(product.price)}
                    </p>
                  </div>
                  <p className="tabular-nums text-sm font-semibold text-zinc-900">
                    {formatINR(product.price * quantity)}
                  </p>
                </li>
              ))}
            </ul>

            <dl className="mt-4 space-y-2.5 border-t border-zinc-200 pt-4 text-sm">
              <div className="flex items-center justify-between">
                <dt className="text-zinc-600">Subtotal</dt>
                <dd className="tabular-nums font-medium text-zinc-900">
                  {formatINR(subtotal)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-zinc-600">Shipping</dt>
                <dd className="tabular-nums font-medium text-zinc-900">
                  {shippingFee === 0 ? 'Free' : formatINR(shippingFee)}
                </dd>
              </div>
              <div className="flex items-center justify-between border-t border-zinc-200 pt-3 text-base">
                <dt className="font-semibold text-zinc-900">Total Payable</dt>
                <dd className="tabular-nums text-lg font-bold text-zinc-900">
                  {formatINR(total)}
                </dd>
              </div>
            </dl>
          </div>
        </aside>
      </div>
    </div>
  );
}
