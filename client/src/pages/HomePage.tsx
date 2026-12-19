import {
  ArrowRight,
  Briefcase,
  Cpu,
  Home,
  ShieldCheck,
  Shirt,
  Sparkles,
  Truck,
  Watch,
} from 'lucide-react';
import { useCallback, useEffect, useState, type ComponentType } from 'react';
import { Link } from 'react-router-dom';
import { ProductCard } from '../components/products/ProductCard';
import { ProductImage } from '../components/products/ProductImage';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { ErrorState } from '../components/ui/ErrorState';
import { ProductCardSkeleton, Skeleton } from '../components/ui/Skeleton';
import { ApiError, fetchProducts } from '../services/api';
import { PRODUCT_CATEGORIES } from '../services/catalogConstants';
import type { Product, ProductCategory } from '../types';
import { formatINR } from '../utils/currency';

const CATEGORY_ICON_MAP: Record<ProductCategory, ComponentType<{ className?: string }>> = {
  Electronics: Cpu,
  'Home & Living': Home,
  Fashion: Shirt,
  Accessories: Watch,
  Workspace: Briefcase,
};

/**
 * NOVA MART Home Page loading live products from the backend SQLite catalog.
 */
export function HomePage() {
  const [reloadKey, setReloadKey] = useState(0);
  const currentKey = String(reloadKey);
  const [catalogState, setCatalogState] = useState<{
    key: string;
    products: Product[];
    errorMessage: string | null;
  }>({
    key: '',
    products: [],
    errorMessage: null,
  });

  const loadCatalog = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let active = true;

    fetchProducts()
      .then((data) => {
        if (active) {
          setCatalogState({ key: currentKey, products: data, errorMessage: null });
        }
      })
      .catch((err) => {
        if (active) {
          setCatalogState({
            key: currentKey,
            products: [],
            errorMessage:
              err instanceof ApiError
                ? err.message
                : 'Unable to load featured products right now.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [currentKey]);

  const loading = catalogState.key !== currentKey;
  const products = catalogState.products;
  const errorMessage = loading ? null : catalogState.errorMessage;

  const featuredProducts = products.filter((item) => item.featured).slice(0, 4);
  const trendingProducts = products.filter((item) => item.trending).slice(0, 4);
  const newArrivals = products.filter((item) => item.newArrival).slice(0, 4);
  const heroProduct = featuredProducts[0] ?? products[0];

  const renderProductGrid = (items: Product[]) => {
    if (loading) {
      return (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      );
    }

    if (errorMessage) {
      return (
        <div className="mt-6">
          <ErrorState
            title="Could not load products"
            message={errorMessage}
            onRetry={loadCatalog}
          />
        </div>
      );
    }

    return (
      <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>
    );
  };

  return (
    <div>
      {/* Hero Banner */}
      <section className="border-b border-zinc-200 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 md:py-16 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7">
            <Badge tone="accent">CURATED FOR INDIA · 2026 COLLECTION</Badge>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-zinc-900 sm:text-5xl">
              Everyday objects designed for calm, modern living.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-zinc-600 sm:text-lg">
              Discover dependable electronics, ergonomic workspace gear, and tactile homeware — priced transparently in INR with pan-India delivery.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/products">
                <Button size="lg" variant="primary">
                  Shop All Products
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/products?category=Workspace">
                <Button size="lg" variant="outline">
                  Explore Workspace
                </Button>
              </Link>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-6 border-t border-zinc-100 pt-6 text-xs font-medium text-zinc-600">
              <span className="inline-flex items-center gap-2">
                <Truck className="h-4 w-4 text-teal-700" />
                Free shipping above {formatINR(999)}
              </span>
              <span className="inline-flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-teal-700" />
                GST-inclusive transparent pricing
              </span>
            </div>
          </div>

          <div className="lg:col-span-5">
            {loading ? (
              <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-stone-50 p-4">
                <Skeleton className="aspect-[4/3] w-full rounded-xl" />
                <div className="mt-4 flex items-center justify-between">
                  <Skeleton className="h-5 w-44" />
                  <Skeleton className="h-5 w-20" />
                </div>
              </div>
            ) : heroProduct ? (
              <Link
                to={`/products/${heroProduct.id}`}
                className="group block overflow-hidden rounded-2xl border border-zinc-200 bg-stone-50"
              >
                <div className="aspect-[4/3] overflow-hidden bg-zinc-100">
                  <ProductImage
                    src={heroProduct.image}
                    alt={heroProduct.name}
                    className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>
                <div className="flex items-center justify-between gap-4 p-5">
                  <div>
                    <p className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                      Featured Highlight
                    </p>
                    <p className="mt-1 text-base font-semibold text-zinc-900">
                      {heroProduct.name}
                    </p>
                  </div>
                  <p className="tabular-nums shrink-0 text-base font-bold text-zinc-900">
                    {formatINR(heroProduct.price)}
                  </p>
                </div>
              </Link>
            ) : (
              <div className="rounded-2xl border border-zinc-200 bg-stone-50 p-8 text-center">
                <p className="text-sm font-medium text-zinc-700">
                  Browse our curated catalog once the store server is available.
                </p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Category Navigation Grid */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900">Shop by Category</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Browse curated essentials across five core departments.
            </p>
          </div>
          <Link
            to="/products"
            className="hidden text-sm font-medium text-teal-700 hover:text-teal-800 sm:inline-flex sm:items-center sm:gap-1"
          >
            View full catalog
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {PRODUCT_CATEGORIES.map((category) => {
            const Icon = CATEGORY_ICON_MAP[category];
            const count = products.filter((p) => p.category === category).length;
            return (
              <Link
                key={category}
                to={`/products?category=${encodeURIComponent(category)}`}
                className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-5 transition-colors hover:border-zinc-400"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-stone-100 text-zinc-800 transition-colors group-hover:bg-zinc-900 group-hover:text-white">
                  <Icon className="h-5 w-5" />
                </div>
                <div className="mt-4">
                  <p className="text-sm font-semibold text-zinc-900">{category}</p>
                  <p className="mt-0.5 text-xs text-zinc-500">
                    {loading ? 'Loading...' : `${count} products`}
                  </p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Featured Products */}
      <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold text-zinc-900">Featured Products</h2>
            <p className="mt-1 text-sm text-zinc-600">
              Hand-picked bestsellers loved by NOVA MART customers.
            </p>
          </div>
          <Link
            to="/products"
            className="text-sm font-medium text-teal-700 hover:text-teal-800"
          >
            See all
          </Link>
        </div>
        {renderProductGrid(featuredProducts)}
      </section>

      {/* Promotional Editorial Section */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-900 p-8 text-white">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold tracking-wider text-teal-300 uppercase">
                <Sparkles className="h-3.5 w-3.5" />
                Workstation Upgrade
              </span>
              <h3 className="mt-3 text-2xl font-bold tracking-tight">
                Build a distraction-free study &amp; work desk.
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-300">
                Pair ergonomic aluminium stands, tactile mechanical keyboards, and glare-free task lamps for long coding sessions.
              </p>
            </div>
            <div className="mt-6">
              <Link to="/products?category=Workspace">
                <Button variant="secondary" size="md">
                  Shop Workspace Gear
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-zinc-200 bg-white p-8">
            <div>
              <span className="text-xs font-semibold tracking-wider text-teal-700 uppercase">
                Delivery &amp; Returns
              </span>
              <h3 className="mt-3 text-2xl font-bold tracking-tight text-zinc-900">
                Free Pan-India Shipping on orders over {formatINR(999)}.
              </h3>
              <p className="mt-2 max-w-md text-sm leading-relaxed text-zinc-600">
                Orders under {formatINR(999)} ship for a flat {formatINR(79)} across all serviceable Indian pincodes. Simulated checkout only — zero real payment info collected.
              </p>
            </div>
            <div className="mt-6">
              <Link to="/products?sort=price_asc">
                <Button variant="outline" size="md">
                  Browse Everyday Value
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Trending Products */}
      {!errorMessage ? (
        <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-zinc-900">Trending Now</h2>
              <p className="mt-1 text-sm text-zinc-600">
                Most-viewed gear and home essentials this week.
              </p>
            </div>
            <Link
              to="/products"
              className="text-sm font-medium text-teal-700 hover:text-teal-800"
            >
              Explore catalog
            </Link>
          </div>
          {renderProductGrid(trendingProducts)}
        </section>
      ) : null}

      {/* New Arrivals */}
      {!errorMessage ? (
        <section className="mx-auto max-w-7xl px-4 pt-8 pb-16 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-zinc-900">New Arrivals</h2>
              <p className="mt-1 text-sm text-zinc-600">
                Fresh additions to the NOVA MART India catalog.
              </p>
            </div>
            <Link
              to="/products"
              className="text-sm font-medium text-teal-700 hover:text-teal-800"
            >
              View all
            </Link>
          </div>
          {renderProductGrid(newArrivals)}
        </section>
      ) : null}
    </div>
  );
}
