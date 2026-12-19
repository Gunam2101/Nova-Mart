import { Search, SearchX, SlidersHorizontal, X } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ProductCard } from '../components/products/ProductCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/EmptyState';
import { ErrorState } from '../components/ui/ErrorState';
import { ProductCardSkeleton } from '../components/ui/Skeleton';
import { ApiError, fetchProducts } from '../services/api';
import { PRODUCT_CATEGORIES } from '../services/catalogConstants';
import type { Product } from '../types';

type SortOption = 'featured' | 'price_asc' | 'price_desc';

/**
 * Product listing page querying the Express + SQLite API with URL-synced search, category, and sorting.
 */
export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get('search') ?? '';
  const selectedCategory = searchParams.get('category') ?? 'All';
  const sortBy = (searchParams.get('sort') as SortOption | null) ?? 'featured';

  // Local input state debounced to avoid firing an API call on every single keystroke
  const [searchInput, setSearchInput] = useState(searchQuery);
  const [prevUrlSearch, setPrevUrlSearch] = useState(searchQuery);
  if (searchQuery !== prevUrlSearch) {
    setPrevUrlSearch(searchQuery);
    setSearchInput(searchQuery);
  }

  useEffect(() => {
    if (searchInput === searchQuery) {
      return;
    }
    const timer = window.setTimeout(() => {
      const next = new URLSearchParams(searchParams);
      if (!searchInput.trim()) {
        next.delete('search');
      } else {
        next.set('search', searchInput);
      }
      setSearchParams(next, { replace: true });
    }, 200);

    return () => window.clearTimeout(timer);
  }, [searchInput, searchQuery, searchParams, setSearchParams]);

  const [reloadKey, setReloadKey] = useState(0);
  const requestKey = `${searchQuery}|${selectedCategory}|${sortBy}|${reloadKey}`;
  const [catalogState, setCatalogState] = useState<{
    key: string;
    products: Product[];
    errorMessage: string | null;
  }>({
    key: '',
    products: [],
    errorMessage: null,
  });

  const retryFetch = useCallback(() => {
    setReloadKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let active = true;

    fetchProducts({
      search: searchQuery,
      category: selectedCategory,
      sort: sortBy,
    })
      .then((data) => {
        if (active) {
          setCatalogState({ key: requestKey, products: data, errorMessage: null });
        }
      })
      .catch((err) => {
        if (active) {
          setCatalogState({
            key: requestKey,
            products: [],
            errorMessage:
              err instanceof ApiError
                ? err.message
                : 'Failed to load products from the server.',
          });
        }
      });

    return () => {
      active = false;
    };
  }, [searchQuery, selectedCategory, sortBy, requestKey]);

  const loading = catalogState.key !== requestKey;
  const products = catalogState.products;
  const errorMessage = loading ? null : catalogState.errorMessage;

  const updateParam = (key: string, value: string) => {
    const next = new URLSearchParams(searchParams);
    if (!value || value === 'All' || (key === 'sort' && value === 'featured')) {
      next.delete(key);
    } else {
      next.set(key, value);
    }
    setSearchParams(next, { replace: true });
  };

  const resetFilters = () => {
    setSearchInput('');
    setSearchParams({}, { replace: true });
  };

  const hasActiveFilters =
    Boolean(searchInput.trim()) || selectedCategory !== 'All' || sortBy !== 'featured';

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="border-b border-zinc-200 pb-6">
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          All Products
        </h1>
        <p className="mt-1.5 text-sm text-zinc-600">
          Browse NOVA MART&apos;s curated collection across electronics, homeware, fashion, and workspace essentials.
        </p>
      </div>

      {/* Filter & Search Bar */}
      <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-zinc-200 bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 md:max-w-md">
            <label htmlFor="catalog-search" className="sr-only">
              Search products by name
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-zinc-400"
            />
            <input
              id="catalog-search"
              type="text"
              value={searchInput}
              onChange={(event) => setSearchInput(event.target.value)}
              placeholder="Search products by name..."
              className="h-10 w-full rounded-lg border border-zinc-200 bg-stone-50 pr-9 pl-10 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-700 focus:bg-white focus:outline-none"
            />
            {searchInput ? (
              <button
                type="button"
                onClick={() => {
                  setSearchInput('');
                  updateParam('search', '');
                }}
                aria-label="Clear search query"
                className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded p-1 text-zinc-400 hover:bg-zinc-200 hover:text-zinc-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            ) : null}
          </div>

          {/* Sort Select */}
          <div className="flex items-center gap-2.5">
            <SlidersHorizontal aria-hidden="true" className="h-4 w-4 text-zinc-500" />
            <label htmlFor="catalog-sort" className="text-sm font-medium text-zinc-700">
              Sort by:
            </label>
            <select
              id="catalog-sort"
              value={sortBy}
              onChange={(event) => updateParam('sort', event.target.value)}
              className="h-10 rounded-lg border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-900 focus:border-teal-700 focus:outline-none"
            >
              <option value="featured">Featured</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Pills */}
        <div
          role="group"
          aria-label="Filter by category"
          className="flex flex-wrap items-center gap-2 pt-1"
        >
          {(['All', ...PRODUCT_CATEGORIES] as const).map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => updateParam('category', category)}
                aria-pressed={isActive}
                className={`rounded-full border px-3.5 py-1.5 text-xs font-medium transition-colors ${
                  isActive
                    ? 'border-zinc-900 bg-zinc-900 text-white'
                    : 'border-zinc-200 bg-stone-50 text-zinc-700 hover:border-zinc-300 hover:bg-zinc-100'
                }`}
              >
                {category}
              </button>
            );
          })}

          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="ml-auto text-xs font-medium text-teal-700 hover:text-teal-800 hover:underline"
            >
              Clear all filters
            </button>
          ) : null}
        </div>
      </div>

      {/* Results Summary */}
      {!loading && !errorMessage ? (
        <div className="mt-6 flex items-center justify-between text-sm text-zinc-600">
          <p>
            Showing <span className="font-semibold text-zinc-900">{products.length}</span>{' '}
            {products.length === 1 ? 'product' : 'products'}
            {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
          </p>
        </div>
      ) : null}

      {/* Loading, Error, Empty, or Product Grid */}
      {loading ? (
        <div
          aria-label="Loading products"
          className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4"
        >
          {Array.from({ length: 8 }).map((_, index) => (
            <ProductCardSkeleton key={index} />
          ))}
        </div>
      ) : errorMessage ? (
        <div className="mt-6">
          <ErrorState
            title="Unable to load catalog"
            message={errorMessage}
            onRetry={retryFetch}
          />
        </div>
      ) : products.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            icon={<SearchX className="h-6 w-6" />}
            title="No matching products found"
            description="Try adjusting your search keywords or switching back to all categories."
            action={
              <Button variant="primary" onClick={resetFilters}>
                Reset Filters
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
