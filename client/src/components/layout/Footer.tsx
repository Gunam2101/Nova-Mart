import { ShieldCheck, Truck } from 'lucide-react';
import { Link } from 'react-router-dom';

const CURRENT_YEAR = new Date().getFullYear();

/**
 * Clean multi-column footer with India storefront navigation and mock-checkout notice.
 */
export function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-4">
          <div className="md:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-900 text-xs font-bold tracking-wider text-white">
                NM
              </span>
              <span className="font-display text-base font-bold tracking-tight text-zinc-900">
                NOVA MART
              </span>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-zinc-600">
              Curated everyday essentials, modern electronics, and homeware designed for Indian homes and workspaces.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-zinc-900 uppercase">
              Shop
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-600">
              <li>
                <Link to="/products" className="hover:text-zinc-900">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products?category=Electronics" className="hover:text-zinc-900">
                  Electronics
                </Link>
              </li>
              <li>
                <Link to="/products?category=Home+%26+Living" className="hover:text-zinc-900">
                  Home &amp; Living
                </Link>
              </li>
              <li>
                <Link to="/products?category=Workspace" className="hover:text-zinc-900">
                  Workspace
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-zinc-900 uppercase">
              Customer Care
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-zinc-600">
              <li>
                <Link to="/cart" className="hover:text-zinc-900">
                  Shopping Cart
                </Link>
              </li>
              <li>
                <Link to="/checkout" className="hover:text-zinc-900">
                  Checkout
                </Link>
              </li>
              <li>
                <span className="text-zinc-500">Support: care@novamart.in</span>
              </li>
              <li>
                <span className="text-zinc-500">Bengaluru · Mumbai · Delhi NCR</span>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold tracking-wider text-zinc-900 uppercase">
              Storefront Assurance
            </h3>
            <div className="mt-4 space-y-3 text-sm text-zinc-600">
              <div className="flex items-start gap-2.5">
                <Truck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>Simulated pan-India pincode delivery for MVP demonstration.</span>
              </div>
              <div className="flex items-start gap-2.5">
                <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-700" />
                <span>Mock checkout only — never enter real card or UPI details.</span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-start justify-between gap-4 border-t border-zinc-200 pt-6 text-xs text-zinc-500 sm:flex-row sm:items-center">
          <p>© {CURRENT_YEAR} NOVA MART India. All rights reserved.</p>
          <p>Prices shown in INR (₹), inclusive of GST.</p>
        </div>
      </div>
    </footer>
  );
}
