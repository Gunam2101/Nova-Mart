# NOVA MART — Automated & System Testing Report

## 1. Executive Summary

| Suite | Tooling | Test Files | Total Tests | Passed | Failed |
| --- | --- | --- | --- | --- | --- |
| **Frontend Unit & Integration** | Vitest + React Testing Library + `jsdom` | 4 | 28 | 28 | 0 |
| **Backend API & SQLite DB** | Vitest + Supertest + Temp SQLite DB | 2 | 19 | 19 | 0 |
| **Total Automated Suite** | — | **6** | **47** | **47** | **0** |

---

## 2. Frontend Test Coverage (`client/`)

Executed via `npm run test:coverage`:

| Scope | Statements | Branches | Functions | Lines |
| --- | --- | --- | --- | --- |
| **All client files (`src/`)** | **61.18%** | **61.11%** | **60.27%** | **61.91%** |
| `src/utils/validation.ts` | 100.00% | 100.00% | 100.00% | 100.00% |
| `src/utils/currency.ts` | 100.00% | 50.00% | 100.00% | 100.00% |
| `src/pages/CartPage.tsx` | 100.00% | 100.00% | 100.00% | 100.00% |
| `src/components/products/QuantitySelector.tsx` | 100.00% | 100.00% | 100.00% | 100.00% |
| `src/context/CartContext.tsx` | 93.54% | 92.85% | 100.00% | 92.59% |
| `src/services/cartService.ts` | 93.02% | 85.18% | 100.00% | 92.68% |
| `src/pages/ProductsPage.tsx` | 92.50% | 88.37% | 87.50% | 92.30% |
| `src/pages/CheckoutPage.tsx` | 92.06% | 90.00% | 94.44% | 93.33% |
| `src/components/products/ProductCard.tsx` | 90.00% | 92.85% | 100.00% | 90.00% |

**Frontend Scenarios Covered:**
- Cart deduplication, stock-cap enforcement, minimum quantity `>= 1`, removal, ₹79 vs. Free shipping threshold at `₹999`, decimal rounding (`cartService.test.ts` — 11 tests).
- Indian mobile (`+91` / 10-digit), 6-digit PIN code, email, state, and empty field validation (`validation.test.ts` — 6 tests).
- `ProductCard`, `QuantitySelector`, `ProductsPage` loading skeletons, search/category filters, and API error retry (`ProductComponents.test.tsx` — 6 tests).
- `CartPage`, empty-cart checkout blocking, `CheckoutPage` inline validation, cart preservation on API failure, and `OrderConfirmationPage` retrieval via `GET /api/orders/:id` (`CartAndCheckout.test.tsx` — 5 tests).

---

## 3. Backend Test Coverage (`server/`)

Executed via `npm run test:coverage` using an isolated temporary SQLite database in `os.tmpdir()` (`novamart-api-test-<pid>.db`) so `server/data/novamart.db` is never modified:

| Scope | Statements | Branches | Functions | Lines |
| --- | --- | --- | --- | --- |
| **All server files (`src/`)** | **85.44%** | **70.13%** | **92.10%** | **85.30%** |
| `src/app.ts` | 100.00% | 100.00% | 100.00% | 100.00% |
| `src/routes/*` | 100.00% | 100.00% | 100.00% | 100.00% |
| `src/services/productService.ts` | 100.00% | 93.75% | 100.00% | 100.00% |
| `src/services/orderService.ts` | 92.72% | 86.66% | 100.00% | 92.72% |
| `src/controllers/*` | 91.30% | 69.44% | 100.00% | 91.30% |

**Backend Scenarios Covered:**
- Health endpoint DB connectivity check + Helmet security headers (`healthAndProducts.test.ts` — 8 tests).
- Product list, single product, search, category filter, ascending/descending price sort, invalid query params (`400`), unknown ID (`404`), malformed ID (`400`).
- Order creation (`201`), ₹79 vs. Free shipping calculation, server-side price enforcement against tampered client totals, empty/invalid customer validation (`400`), zero/negative quantities (`400`), out-of-stock (`400`), insufficient stock (`400`), atomic transaction rollback verification, `Idempotency-Key` duplicate protection (`409`), relational `order_items` persistence, `GET /api/orders/:id` (`200` & `404`), invalid JSON (`400`), `PRAGMA foreign_keys = ON`, and idempotent seeding (`ordersAndDb.test.ts` — 11 tests).

---

## 4. Live End-to-End Browser Verification (Phase 11)

Verified live against Express (`http://localhost:5000`) + SQLite (`server/data/novamart.db`) + Vite (`http://localhost:5173`):
- Complete purchase journey from Homepage -> `/products` filtering/sorting/search -> `/products/nm-acc-02` (stock `34`) -> `/cart` shipping threshold toggle (`₹899 + ₹79 = ₹978` vs. `₹1,798 Free`) -> `/checkout` empty validation -> valid submission -> `/order-confirmation/NM-2026-85273D`.
- Page reload on `/order-confirmation/NM-2026-85273D` successfully re-fetched the order from SQLite via `GET /api/orders/:id`.
- Stock for `nm-acc-02` verified updated from `34` to `32` in the UI after checkout.
- Zero console errors, zero HTTP 500 errors, and zero horizontal overflow at Desktop (`1280×800`), Tablet (`768×1024`), and Mobile (`375×812`).

---

## 5. Lint & Build Status

- `server`: `npm run lint` (`eslint .`) passed with 0 errors/warnings; `npm run build` (`tsc`) passed.
- `client`: `npm run lint` (`oxlint`) passed with 0 warnings/errors across 42 files; `npm run build` (`tsc -b && vite build`) succeeded.
