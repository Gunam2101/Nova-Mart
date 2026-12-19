import { ArrowRight, ShoppingBag, Trash2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { ProductImage } from '../components/products/ProductImage';
import { QuantitySelector } from '../components/products/QuantitySelector';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { FREE_SHIPPING_THRESHOLD_INR } from '../services/cartService';
import { formatINR } from '../utils/currency';

/**
 * Shopping Cart page supporting quantity adjustments, item removal, and live INR totals.
 */
export function CartPage() {
  const { items, itemCount, subtotal, shippingFee, total, updateQuantity, removeFromCart } =
    useCart();
  const { showToast } = useToast();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <EmptyState
          icon={<ShoppingBag className="h-6 w-6" />}
          title="Your cart is empty"
          description="Looks like you have not added any items yet. Explore our catalog to find everyday essentials."
          action={
            <Link to="/products">
              <Button variant="primary" size="lg">
                Browse Products
                <ArrowRight className="h-4 w-4" />
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  const remainingForFreeShipping = Math.max(0, FREE_SHIPPING_THRESHOLD_INR - subtotal);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-zinc-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          Shopping Cart
        </h1>
        <p className="text-sm text-zinc-600">
          {itemCount} {itemCount === 1 ? 'item' : 'items'} in your bag
        </p>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Cart Items List */}
        <div className="space-y-4 lg:col-span-8">
          {items.map(({ product, quantity }) => (
            <div
              key={product.id}
              className="flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center sm:p-5"
            >
              <Link
                to={`/products/${product.id}`}
                className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-zinc-100"
              >
                <ProductImage
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </Link>

              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium tracking-wide text-zinc-500 uppercase">
                  {product.category}
                </p>
                <Link
                  to={`/products/${product.id}`}
                  className="mt-0.5 block text-base font-semibold text-zinc-900 hover:text-teal-700"
                >
                  {product.name}
                </Link>
                <p className="tabular-nums mt-1 text-sm text-zinc-600">
                  Unit price: {formatINR(product.price)}
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 sm:justify-end">
                <QuantitySelector
                  size="sm"
                  quantity={quantity}
                  max={product.stock}
                  onChange={(nextQty) => updateQuantity(product.id, nextQty)}
                  productName={product.name}
                />

                <div className="w-24 text-right">
                  <p className="tabular-nums text-base font-bold text-zinc-900">
                    {formatINR(product.price * quantity)}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    removeFromCart(product.id);
                    showToast('Removed from cart', {
                      description: product.name,
                      variant: 'info',
                    });
                  }}
                  aria-label={`Remove ${product.name} from cart`}
                  className="rounded-lg p-2 text-zinc-400 transition-colors hover:bg-rose-50 hover:text-rose-600 focus-visible:outline-2 focus-visible:outline-teal-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Order Summary */}
        <aside className="lg:col-span-4">
          <div className="rounded-2xl border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-zinc-900">Order Summary</h2>

            {remainingForFreeShipping > 0 ? (
              <div className="mt-4 rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                Add <span className="font-semibold">{formatINR(remainingForFreeShipping)}</span> more to unlock free pan-India shipping.
              </div>
            ) : (
              <div className="mt-4 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs text-emerald-800">
                You qualify for <span className="font-semibold">Free Pan-India Shipping</span>.
              </div>
            )}

            <dl className="mt-6 space-y-3 border-b border-zinc-200 pb-5 text-sm">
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
            </dl>

            <div className="mt-5 flex items-center justify-between">
              <span className="text-base font-semibold text-zinc-900">Total</span>
              <span className="tabular-nums text-xl font-bold text-zinc-900">
                {formatINR(total)}
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">Inclusive of all GST taxes.</p>

            <div className="mt-6 space-y-3">
              <Link to="/checkout" className="block">
                <Button variant="primary" size="lg" fullWidth>
                  Proceed to Checkout
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/products" className="block">
                <Button variant="outline" size="md" fullWidth>
                  Continue Shopping
                </Button>
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
