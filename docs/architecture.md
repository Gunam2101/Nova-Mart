# NOVA MART — System Architecture

## 1. High-Level 3-Tier Design

NOVA MART follows a clean separation between **Presentation (Client)**, **Application/Business Logic (Server)**, and **Persistence (SQLite)**:

```text
[ Browser: React 19 + TypeScript + Tailwind CSS ]
        │
        │  REST API over HTTP (JSON)
        ▼
[ Express 5 Server (Node.js + TypeScript) ]
   ├── Security Middleware   (Helmet headers, CORS origin check, 100kb JSON limit)
   ├── Validation Middleware (express-validator rules -> validateRequest)
   ├── Routes                (/api/health, /api/products, /api/orders)
   ├── Controllers           (HTTP req/res parsing and status codes)
   ├── Services              (Trusted price lookup, stock checks, SQLite transactions)
   └── Error Middleware      (404 handler + centralized errorHandler without stack leaks)
        │
        │  Drizzle ORM + better-sqlite3 (PRAGMA foreign_keys = ON)
        ▼
[ SQLite File: server/data/novamart.db ]
```

---

## 2. Frontend Architecture (`client/src/`)

- **`components/ui/`**: Reusable design-system primitives (`Button`, `Badge`, `Skeleton`, `EmptyState`, `ErrorState`, `ToastContainer`).
- **`components/layout/`**: Persistent application shell (`Navbar` with live cart count & search bar, `Footer`, `Layout`).
- **`components/products/`**: Domain-focused UI blocks (`ProductCard`, `ProductImage` with offline SVG fallback, `QuantitySelector`).
- **`context/` & `hooks/`**: `CartContext` (`useCart`) persists cart items in `localStorage` and computes live subtotal/shipping estimates via pure helpers; `ToastContext` (`useToast`) provides global feedback notifications.
- **`services/`**:
  - `api.ts`: Centralized `fetch` wrapper reading `VITE_API_BASE_URL` (defaulting to `/api` for Vite proxy), translating network failures and HTTP errors into typed `ApiError` objects.
  - `cartService.ts`: Pure, unit-tested cart deduplication, quantity clamping, and INR currency rounding.
- **`pages/`**: Route-level views (`HomePage`, `ProductsPage`, `ProductDetailPage`, `CartPage`, `CheckoutPage`, `OrderConfirmationPage`, `NotFoundPage`).

---

## 3. Backend Architecture (`server/src/`)

- **`app.ts` vs `server.ts`**: `app.ts` configures Express without opening a TCP port so Supertest can test endpoints directly; `server.ts` applies migrations and calls `app.listen()`.
- **`config/env.ts`**: Loads `.env` via `dotenv`, validates `PORT`, resolves `SQLITE_DB_PATH`, and parses `CLIENT_ORIGIN`.
- **`config/database.ts`**: Initializes `better-sqlite3`, creates `server/data/` if missing, enables `PRAGMA foreign_keys = ON` and `WAL` mode, and exports Drizzle `db`.
- **`routes/` -> `controllers/` -> `services/`**:
  - Controllers never run SQL directly and never trust client-submitted prices or totals.
  - `orderService.ts` wraps order creation inside `db.transaction(...)` so stock deduction, `orders` insertion, and `order_items` insertion either all succeed or all roll back together.
- **`middleware/errorHandler.ts`**: Maps `AppError`, malformed JSON (`400`), oversized payloads (`413`), and SQLite errors (`503`) to consistent JSON responses without exposing stack traces or file paths.
