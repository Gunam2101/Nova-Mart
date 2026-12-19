import { Menu, Search, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';

const NAV_CATEGORIES = [
  { label: 'All Products', to: '/products' },
  { label: 'Electronics', to: '/products?category=Electronics' },
  { label: 'Home & Living', to: '/products?category=Home+%26+Living' },
  { label: 'Fashion', to: '/products?category=Fashion' },
  { label: 'Workspace', to: '/products?category=Workspace' },
];

interface NavbarProps {
  cartCount?: number;
}

/**
 * Primary responsive navigation bar for NOVA MART with search, categories, and cart badge.
 */
export function Navbar({ cartCount = 0 }: NavbarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSearchSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    if (trimmed) {
      navigate(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      navigate('/products');
    }
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
      {/* Subtle top announcement bar */}
      <div className="border-b border-zinc-100 bg-zinc-900 px-4 py-1.5 text-center text-xs font-medium tracking-wide text-zinc-100">
        Free Pan-India Shipping on Orders Above ₹999 · 7-Day Easy Returns
      </div>

      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand Logo */}
        <Link
          to="/"
          className="flex shrink-0 items-center gap-2.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-teal-700"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold tracking-wider text-white">
            NM
          </span>
          <span className="font-display text-lg font-bold tracking-tight text-zinc-900">
            NOVA MART
          </span>
        </Link>

        {/* Desktop Category Links */}
        <nav aria-label="Primary categories" className="hidden items-center gap-6 lg:flex">
          {NAV_CATEGORIES.map((item) => (
            <NavLink
              key={item.label}
              to={item.to}
              className="text-sm font-medium text-zinc-600 transition-colors hover:text-zinc-900"
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop Search + Cart */}
        <div className="flex items-center gap-3">
          <form onSubmit={handleSearchSubmit} className="relative hidden md:block">
            <label htmlFor="desktop-product-search" className="sr-only">
              Search products
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400"
            />
            <input
              id="desktop-product-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search essentials..."
              className="h-10 w-56 rounded-lg border border-zinc-200 bg-stone-50 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-700 focus:bg-white focus:outline-none lg:w-64"
            />
          </form>

          <Link
            to="/cart"
            aria-label={`Shopping cart with ${cartCount} items`}
            className="relative inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-3.5 text-sm font-medium text-zinc-900 transition-colors hover:border-zinc-300 hover:bg-zinc-50 focus-visible:outline-2 focus-visible:outline-teal-700"
          >
            <ShoppingBag className="h-4 w-4 text-zinc-700" />
            <span className="hidden sm:inline">Cart</span>
            <span className="tabular-nums inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-zinc-900 px-1.5 text-[11px] font-semibold text-white">
              {cartCount}
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((open) => !open)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-200 text-zinc-700 hover:bg-zinc-50 lg:hidden"
          >
            {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen ? (
        <div className="border-t border-zinc-200 bg-white px-4 py-4 lg:hidden">
          <form onSubmit={handleSearchSubmit} className="relative mb-4 md:hidden">
            <label htmlFor="mobile-product-search" className="sr-only">
              Search products
            </label>
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-zinc-400"
            />
            <input
              id="mobile-product-search"
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Search NOVA MART..."
              className="h-10 w-full rounded-lg border border-zinc-200 bg-stone-50 pr-3 pl-9 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-teal-700 focus:bg-white focus:outline-none"
            />
          </form>
          <nav aria-label="Mobile categories" className="flex flex-col gap-1">
            {NAV_CATEGORIES.map((item) => (
              <Link
                key={item.label}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-700 hover:bg-zinc-100 hover:text-zinc-900"
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      ) : null}
    </header>
  );
}
