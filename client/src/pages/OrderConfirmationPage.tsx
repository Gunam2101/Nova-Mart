import { ArrowRight, CheckCircle2, MapPin, PackageCheck, SearchX } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductImage } from '../components/products/ProductImage';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Skeleton';
import { ApiError, fetchOrderById } from '../services/api';
import type { Order } from '../types';
import { formatINR } from '../utils/currency';

/**
 * Order confirmation page loading the persisted order from GET /api/orders/:id.
 */
export function OrderConfirmationPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${orderId ?? ''}|${reloadKey}`;
  const [orderState, setOrderState] = useState<{
    key: string;
    order: Order | null;
    notFound: boolean;
    errorMessage: string | null;
  }>({
    key: '',
    order: null,
    notFound: false,
    errorMessage: null,
  });

  const retryLoad = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (!orderId) {
      return;
    }

    let active = true;

    fetchOrderById(orderId)
      .then((loadedOrder) => {
        if (active) {
          setOrderState({
            key: requestKey,
            order: loadedOrder,
            notFound: false,
            errorMessage: null,
          });
        }
      })
      .catch((err) => {
        if (!active) {
          return;
        }
        if (err instanceof ApiError && (err.status === 404 || err.status === 400)) {
          setOrderState({
            key: requestKey,
            order: null,
            notFound: true,
            errorMessage: null,
          });
        } else {
          setOrderState({
            key: requestKey,
            order: null,
            notFound: false,
            errorMessage:
              err instanceof ApiError
                ? err.message
                : 'Unable to load order confirmation details right now.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [orderId, requestKey]);

  const loading = Boolean(orderId) && orderState.key !== requestKey;
  const notFound = !orderId || (!loading && orderState.notFound);
  const errorMessage = loading ? null : orderState.errorMessage;
  const order = orderState.order;

  if (loading) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <div className="grid grid-cols-1 gap-6 md:grid-cols-12">
          <Skeleton className="h-52 rounded-2xl md:col-span-5" />
          <Skeleton className="h-52 rounded-2xl md:col-span-7" />
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <ErrorState
          title="Could not load order confirmation"
          message={errorMessage}
          onRetry={retryLoad}
        />
      </div>
    );
  }

  if (notFound || !order) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <EmptyState
          icon={<SearchX className="h-6 w-6" />}
          title="Order details not found"
          description="We could not locate an order with that ID. Please check the link or continue shopping."
          action={
            <Link to="/products">
              <Button variant="primary">Continue Shopping</Button>
            </Link>
          }
        />
      </div>
    );
  }

  const formattedDate = new Date(order.createdAt).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Success Header */}
      <div className="rounded-2xl border border-emerald-200 bg-white p-6 sm:p-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3.5">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
              <CheckCircle2 className="h-6 w-6" />
            </div>
            <div>
              <p className="text-xs font-semibold tracking-wider text-emerald-700 uppercase">
                Order Confirmed
              </p>
              <h1 className="mt-0.5 text-2xl font-bold text-zinc-900 sm:text-3xl">
                Thank you, {order.customer.name}!
              </h1>
              <p className="mt-1 text-sm text-zinc-600">
                Your simulated NOVA MART order has been recorded on {formattedDate}.
              </p>
            </div>
          </div>

          <Badge tone="success" className="self-start sm:self-center">
            {order.status}
          </Badge>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-4 rounded-xl border border-zinc-200 bg-stone-50 p-4 sm:grid-cols-3">
          <div>
            <p className="text-xs text-zinc-500">Order ID</p>
            <p className="mt-0.5 font-mono text-sm font-semibold text-zinc-900">
              {order.orderId}
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Payment Mode</p>
            <p className="mt-0.5 text-sm font-medium text-zinc-900">
              Mock Checkout (Simulated)
            </p>
          </div>
          <div>
            <p className="text-xs text-zinc-500">Order Total</p>
            <p className="tabular-nums mt-0.5 text-sm font-bold text-zinc-900">
              {formatINR(order.total)}
            </p>
          </div>
        </div>
      </div>

      {/* Delivery & Items Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12">
        <div className="rounded-2xl border border-zinc-200 bg-white p-6 md:col-span-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
            <MapPin className="h-4 w-4 text-teal-700" />
            Delivery Address
          </div>
          <div className="mt-4 space-y-1 text-sm break-words text-zinc-700">
            <p className="font-semibold text-zinc-900">{order.customer.name}</p>
            <p>{order.customer.address}</p>
            <p>
              {order.customer.city}, {order.customer.state} – {order.customer.pincode}
            </p>
            <p className="pt-2 text-xs text-zinc-500">Phone: {order.customer.phone}</p>
            <p className="text-xs break-all text-zinc-500">Email: {order.customer.email}</p>
          </div>
        </div>

        <div className="rounded-2xl border border-zinc-200 bg-white p-6 md:col-span-7">
          <div className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
            <PackageCheck className="h-4 w-4 text-teal-700" />
            Purchased Items ({order.items.length})
          </div>

          <ul className="mt-4 divide-y divide-zinc-100">
            {order.items.map((item) => (
              <li key={item.productId} className="flex items-center gap-3.5 py-3 first:pt-0">
                <div className="h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-zinc-100">
                  <ProductImage
                    src={item.image}
                    alt={item.name}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-zinc-900">
                    {item.name}
                  </p>
                  <p className="text-xs text-zinc-500">
                    {item.quantity} × {formatINR(item.unitPrice)}
                  </p>
                </div>
                <p className="tabular-nums text-sm font-semibold text-zinc-900">
                  {formatINR(item.lineTotal)}
                </p>
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 border-t border-zinc-200 pt-4 text-sm">
            <div className="flex justify-between">
              <dt className="text-zinc-600">Subtotal</dt>
              <dd className="tabular-nums text-zinc-900">{formatINR(order.subtotal)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-zinc-600">Shipping</dt>
              <dd className="tabular-nums text-zinc-900">
                {order.shippingFee === 0 ? 'Free' : formatINR(order.shippingFee)}
              </dd>
            </div>
            <div className="flex justify-between border-t border-zinc-200 pt-2.5 text-base font-bold text-zinc-900">
              <dt>Total Paid (Mock)</dt>
              <dd className="tabular-nums">{formatINR(order.total)}</dd>
            </div>
          </dl>
        </div>
      </div>

      <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
        <Link to="/products">
          <Button variant="primary" size="lg">
            Continue Shopping
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
        <Link to="/">
          <Button variant="outline" size="lg">
            Back to Home
          </Button>
        </Link>
      </div>
    </div>
  );
}
