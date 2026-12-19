import {
  ArrowLeft,
  CheckCircle2,
  PackageX,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
} from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ProductCard } from '../components/products/ProductCard';
import { ProductImage } from '../components/products/ProductImage';
import { QuantitySelector } from '../components/products/QuantitySelector';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { Skeleton } from '../components/ui/Skeleton';
import { useCart } from '../hooks/useCart';
import { useToast } from '../hooks/useToast';
import { ApiError, fetchProductById, fetchProducts } from '../services/api';
import type { Product } from '../types';
import { formatINR } from '../utils/currency';

/**
 * Product detail page loading live product details and related items from the backend API.
 */
export function ProductDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${id ?? ''}|${reloadKey}`;
  const [detailState, setDetailState] = useState<{
    key: string;
    product: Product | null;
    relatedProducts: Product[];
    notFound: boolean;
    errorMessage: string | null;
  }>({
    key: '',
    product: null,
    relatedProducts: [],
    notFound: false,
    errorMessage: null,
  });

  const retryLoad = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [id]);

  useEffect(() => {
    if (!id) {
      return;
    }

    let active = true;

    fetchProductById(id)
      .then(async (loaded) => {
        if (!active) {
          return;
        }
        let related: Product[] = [];
        try {
          const categoryItems = await fetchProducts({ category: loaded.category });
          related = categoryItems.filter((item) => item.id !== loaded.id).slice(0, 4);
        } catch {
          // Related products are non-critical
        }
        if (active) {
          setDetailState({
            key: requestKey,
            product: loaded,
            relatedProducts: related,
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
          setDetailState({
            key: requestKey,
            product: null,
            relatedProducts: [],
            notFound: true,
            errorMessage: null,
          });
        } else {
          setDetailState({
            key: requestKey,
            product: null,
            relatedProducts: [],
            notFound: false,
            errorMessage:
              err instanceof ApiError
                ? err.message
                : 'Unable to load product details right now.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [id, requestKey]);

  const loading = Boolean(id) && detailState.key !== requestKey;
  const notFound = !id || (!loading && detailState.notFound);
  const errorMessage = loading ? null : detailState.errorMessage;
  const product = detailState.product;
  const relatedProducts = detailState.relatedProducts;

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Skeleton className="mb-8 h-4 w-52" />
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <Skeleton className="aspect-square w-full rounded-2xl" />
          </div>
          <div className="space-y-4 lg:col-span-6">
            <Skeleton className="h-6 w-36" />
            <Skeleton className="h-10 w-3/4" />
            <Skeleton className="h-8 w-32" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (errorMessage) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <ErrorState
          title="Unable to load product"
          message={errorMessage}
          onRetry={retryLoad}
        />
      </div>
    );
  }

  if (notFound || !product) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
        <EmptyState
          icon={<PackageX className="h-6 w-6" />}
          title="Product not found"
          description="This item may have been removed or the product link is invalid."
          action={
            <Link to="/products">
              <Button variant="primary">
                <ArrowLeft className="h-4 w-4" />
                Browse All Products
              </Button>
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <ProductDetailContent
      key={product.id}
      product={product}
      relatedProducts={relatedProducts}
    />
  );
}

function ProductDetailContent({
  product,
  relatedProducts,
}: {
  product: Product;
  relatedProducts: Product[];
}) {
  const { addToCart } = useCart();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(1);

  const isOutOfStock = product.stock <= 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  const handleAddToCart = () => {
    if (isOutOfStock) {
      return;
    }
    addToCart(product, quantity);
    showToast('Added to cart', {
      description: `${quantity} × ${product.name}`,
      variant: 'success',
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-sm text-zinc-500">
        <Link to="/" className="hover:text-zinc-900">
          Home
        </Link>
        <span>/</span>
        <Link to="/products" className="hover:text-zinc-900">
          Products
        </Link>
        <span>/</span>
        <Link
          to={`/products?category=${encodeURIComponent(product.category)}`}
          className="hover:text-zinc-900"
        >
          {product.category}
        </Link>
      </nav>

      {/* Main Product Layout */}
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
            <div className="aspect-square bg-zinc-100">
              <ProductImage
                src={product.image}
                alt={product.name}
                className="h-full w-full object-cover"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-col lg:col-span-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <Badge tone="accent">{product.category}</Badge>
            {isOutOfStock ? (
              <Badge tone="danger">Out of Stock</Badge>
            ) : isLowStock ? (
              <Badge tone="warning">Low Stock · Only {product.stock} left</Badge>
            ) : (
              <Badge tone="success">In Stock ({product.stock} available)</Badge>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-bold tracking-tight text-zinc-900 sm:text-4xl">
            {product.name}
          </h1>

          <div className="mt-3 flex items-center gap-3 text-sm text-zinc-600">
            <span className="inline-flex items-center gap-1 font-semibold text-zinc-900">
              <Star className="h-4 w-4 fill-amber-500 text-amber-500" />
              {product.rating.toFixed(1)}
            </span>
            <span>·</span>
            <span>Verified NOVA MART Quality</span>
          </div>

          <div className="mt-6 border-y border-zinc-200 py-5">
            <p className="tabular-nums text-3xl font-bold text-zinc-900">
              {formatINR(product.price)}
            </p>
            <p className="mt-1 text-xs text-zinc-500">
              Inclusive of all taxes (GST). Free delivery on orders above {formatINR(999)}.
            </p>
          </div>

          <p className="mt-6 text-base leading-relaxed text-zinc-700">
            {product.description}
          </p>

          {/* Quantity & Add to Cart */}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <div>
              <span className="mb-1.5 block text-xs font-medium text-zinc-600">
                Quantity
              </span>
              <QuantitySelector
                quantity={quantity}
                max={product.stock > 0 ? product.stock : 1}
                disabled={isOutOfStock}
                onChange={setQuantity}
                productName={product.name}
              />
            </div>

            <div className="flex-1 pt-5 sm:min-w-[220px]">
              <Button
                size="lg"
                variant="primary"
                fullWidth
                disabled={isOutOfStock}
                onClick={handleAddToCart}
              >
                <ShoppingBag className="h-4 w-4" />
                {isOutOfStock
                  ? 'Out of Stock'
                  : `Add to Cart · ${formatINR(product.price * quantity)}`}
              </Button>
            </div>
          </div>

          {/* Fulfillment Highlights */}
          <div className="mt-8 grid grid-cols-1 gap-3 rounded-2xl border border-zinc-200 bg-white p-5 sm:grid-cols-2">
            <div className="flex items-start gap-3">
              <Truck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
              <div className="text-xs">
                <p className="font-semibold text-zinc-900">Pan-India Dispatch</p>
                <p className="mt-0.5 text-zinc-600">Estimated 2–5 business days</p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
              <div className="text-xs">
                <p className="font-semibold text-zinc-900">7-Day Replacement</p>
                <p className="mt-0.5 text-zinc-600">Hassle-free support guarantee</p>
              </div>
            </div>
            <div className="flex items-start gap-3 sm:col-span-2">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
              <p className="text-xs text-zinc-600">
                Adding the same product multiple times automatically updates its quantity in your cart.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 ? (
        <section className="mt-16 border-t border-zinc-200 pt-12">
          <h2 className="text-2xl font-bold text-zinc-900">More in {product.category}</h2>
          <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {relatedProducts.map((related) => (
              <ProductCard key={related.id} product={related} />
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}
