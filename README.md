# NOVA MART — Modern Full-Stack E-Commerce MVP

**NOVA MART** is a modern, minimal, full-stack E-Commerce web application tailored for the Indian market (`INR ₹`), built with React, TypeScript, Tailwind CSS, Express.js, SQLite, and Drizzle ORM.

The application implements a complete customer shopping journey—from browsing curated products, searching, filtering, and managing a persistent cart to validated Indian checkout, server-side price verification, atomic SQLite stock updates, and order confirmation retrieval.

---

## Table of Contents

- [Problem Statement & Objectives](#problem-statement--objectives)
- [Key Features](#key-features)
- [Technology Stack](#technology-stack)
- [Architecture Overview](#architecture-overview)
- [Folder Structure](#folder-structure)
- [Database Schema](#database-schema)
- [API Endpoints](#api-endpoints)
- [Installation & Setup](#installation--setup)
- [Running the Application](#running-the-application)
- [Running Automated Tests](#running-automated-tests)
- [Screenshots](#screenshots)
- [Known Limitations & Future Enhancements](#known-limitations--future-enhancements)
- [Additional Documentation](#additional-documentation)

---

## Problem Statement & Objectives

Many student e-commerce prototypes trust client-submitted prices, lack input validation, or mix database queries directly into UI/route handlers. **NOVA MART** solves these issues with a clean, production-aligned architecture:

1. **Responsive Customer Experience**: Provide a clean, accessible storefront for desktop, tablet, and mobile devices.
2. **Server-Side Financial Integrity**: Never trust product prices, shipping fees, or totals submitted by the frontend—always compute them from SQLite product records.
3. **Atomic Persistence**: Store orders, relational line items, and stock decrements inside a single SQLite database transaction (`better-sqlite3` + Drizzle ORM).
4. **Automated Quality Assurance**: Verify business rules, UI interactions, API contracts, and transaction rollbacks with Vitest, React Testing Library, and Supertest.

---

## Key Features

- **Home Storefront**: Editorial hero banner, 5 category tiles, Featured Products, Trending Now, New Arrivals, and promotional shipping sections.
- **Search, Filter & Sort**: URL-synced product search (`?search=`), category filter pills, price sorting (Low to High / High to Low), debounced search input, and empty/no-results states.
- **Product Details**: Stock availability badges (`In Stock`, `Low Stock`, `Out of Stock`), quantity selector bounded by available stock, and related products.
- **Shopping Cart**: Automatic item deduplication (incrementing quantity instead of duplicating rows), minimum quantity `>= 1`, `localStorage` persistence, and automatic shipping calculation (`₹79` below `₹999`, free at `₹999+`).
- **Validated Indian Checkout**: Validates full name, email, 10-digit Indian mobile number (with or without `+91`), street address, city, Indian state/UT, and 6-digit PIN code; includes `Idempotency-Key` duplicate-submission protection and preserves the cart if an order fails.
- **Order Confirmation**: Generates a unique Order ID (`NM-YYYY-XXXXXX`) and loads order details directly from SQLite via `GET /api/orders/:id` (survives page refreshes).

---

## Technology Stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | React 19, TypeScript, Vite 8, Tailwind CSS v4, React Router v7, Lucide React |
| **Backend** | Node.js, Express 5, TypeScript, `tsx`, `helmet`, `cors`, `express-validator`, `dotenv` |
| **Database** | SQLite, `better-sqlite3`, Drizzle ORM, Drizzle Kit |
| **Testing** | Vitest, React Testing Library, `@testing-library/user-event`, `jsdom`, Supertest |
| **Code Quality** | `oxlint` (client), ESLint + `typescript-eslint` (server), TypeScript strict checks |

---

## Architecture Overview

```text
┌─────────────────────────────┐
│   React Frontend (Vite)     │
│  Pages · Components · Cart  │
└──────────────┬──────────────┘
               │ HTTP / JSON (/api proxy or VITE_API_BASE_URL)
               ▼
┌─────────────────────────────┐
│   Express REST API Server   │
│ Helmet · CORS · Validators  │
│ Routes -> Controllers ->    │
│ Services -> Error Handler   │
└──────────────┬──────────────┘
               │ Drizzle ORM (Type-Safe SQL + Transactions)
               ▼
┌─────────────────────────────┐
│  SQLite (data/novamart.db)  │
│ products · orders · items   │
└─────────────────────────────┘
```

---

## Folder Structure

```text
student-ecommerce/
├── client/                     # React + TypeScript + Vite frontend
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/         # Navbar, Footer, Layout
│   │   │   ├── products/       # ProductCard, ProductImage, QuantitySelector
│   │   │   └── ui/             # Button, Badge, Skeleton, EmptyState, ErrorState, Toast
│   │   ├── context/            # CartContext, ToastContext
│   │   ├── hooks/              # useCart, useToast
│   │   ├── pages/              # Home, Products, ProductDetail, Cart, Checkout, OrderConfirmation
│   │   ├── services/           # api.ts, cartService.ts, catalogConstants.ts
│   │   ├── tests/              # Vitest + React Testing Library test suites
│   │   ├── types/              # Shared TypeScript interfaces
│   │   └── utils/              # currency.ts (INR), validation.ts
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.ts
│   └── vitest.config.ts
├── server/                     # Node.js + Express + SQLite backend
│   ├── drizzle/                # Generated SQL migrations
│   ├── data/                   # Local SQLite database (gitignored)
│   ├── src/
│   │   ├── config/             # env.ts, database.ts (SQLite + PRAGMA foreign_keys = ON)
│   │   ├── controllers/        # healthController, productController, orderController
│   │   ├── db/                 # migrate.ts, seed.ts, init.ts
│   │   ├── middleware/         # validateRequest, notFound, errorHandler
│   │   ├── models/             # Drizzle schema.ts + TypeScript types
│   │   ├── routes/             # healthRoutes, productRoutes, orderRoutes
│   │   ├── services/           # productService, orderService, mockProducts
│   │   ├── tests/              # Vitest + Supertest API & DB tests
│   │   ├── app.ts              # Express app factory (imported by Supertest & server.ts)
│   │   └── server.ts           # HTTP server entrypoint
│   ├── .env.example
│   ├── drizzle.config.ts
│   ├── eslint.config.mjs
│   ├── package.json
│   └── vitest.config.ts
├── docs/                       # Detailed architecture, DB, API, QA, and viva docs
├── .env.example
├── .gitignore
└── README.md
```

---

## Database Schema

SQLite database stored locally at `server/data/novamart.db` with `PRAGMA foreign_keys = ON`:

- **`products`**: `id` (PK), `name`, `description`, `price`, `image`, `category` (CHECK constraint), `rating`, `stock` (`>= 0`), `featured`, `trending`, `new_arrival`, `created_at`, `updated_at`.
- **`orders`**: `id` (PK), `order_id` (UNIQUE), `idempotency_key` (UNIQUE), customer details (`customer_name`, `customer_email`, `customer_phone`, `delivery_address`, `city`, `state`, `pincode`), `subtotal`, `shipping_fee`, `total`, `status`, `payment_method`, `created_at`, `updated_at`.
- **`order_items`**: `id` (PK), `order_id` (FK -> `orders.order_id ON DELETE CASCADE`), `product_id` (FK -> `products.id ON DELETE RESTRICT`), `product_name`, `product_image`, `unit_price`, `quantity` (`>= 1`), `line_total`.

See [docs/database-schema.md](docs/database-schema.md) for complete constraints and ERD details.

---

## API Endpoints

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | Check API health and SQLite connectivity |
| `GET` | `/api/products` | List products with optional `search`, `category`, `sort` |
| `GET` | `/api/products/:id` | Get single product details by ID |
| `POST` | `/api/orders` | Validate customer + items, compute server totals, decrement stock, save order |
| `GET` | `/api/orders/:id` | Retrieve persisted order summary by `orderId` |

See [docs/api-documentation.md](docs/api-documentation.md) for full request/response examples and error codes.

---

## Installation & Setup

### Prerequisites
- Node.js (v20+ recommended; verified on v26.5.0)
- npm (verified on 11.11.1)
- Git

### 1. Install Dependencies

```bash
# Install backend dependencies
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

### 2. Environment Setup (Optional)

Both `client/` and `server/` work out of the box for local development using defaults (`PORT=5000`, `SQLITE_DB_PATH=./data/novamart.db`, and Vite's `/api` proxy). To customize:

```bash
# Backend environment (optional)
cp server/.env.example server/.env

# Frontend environment (optional)
cp client/.env.example client/.env
```

### 3. Initialize SQLite Database & Seed Products

```bash
cd server
npm run db:init
```

This applies Drizzle SQL migrations (`server/drizzle/`) to `server/data/novamart.db` and seeds the 12 NOVA MART products idempotently (safe to run multiple times without creating duplicates).

---

## Running the Application

Open two terminals:

**Terminal 1 — Backend Server (`http://localhost:5000`)**
```bash
cd server
npm run dev
```

**Terminal 2 — Frontend App (`http://localhost:5173`)**
```bash
cd client
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Running Automated Tests

**Backend Tests (Vitest + Supertest using an isolated temporary SQLite DB)**
```bash
cd server
npm run test            # Run 19 API & DB tests
npm run test:coverage   # Run tests with V8 coverage report
npm run lint            # Run ESLint
npm run build           # Compile TypeScript to dist/
```

**Frontend Tests (Vitest + React Testing Library)**
```bash
cd client
npm run test            # Run 28 unit & integration tests
npm run test:coverage   # Run tests with V8 coverage report
npm run lint            # Run oxlint
npm run build           # Run TypeScript check + Vite production build
```

---

## Screenshots

Screenshots can be captured locally while running `npm run dev` on both servers (`http://localhost:5173`):
- Homepage (`/`), Product Catalog (`/products`), Product Detail (`/products/nm-elec-01`), Shopping Cart (`/cart`), Checkout (`/checkout`), and Order Confirmation (`/order-confirmation/:orderId`).
- Responsive views verified at Desktop (`1280×800`), Tablet (`768×1024`), and Mobile (`375×812`).

---

## Known Limitations & Future Enhancements

**Current Limitations (MVP Scope)**
- Mock payment & simulated pan-India delivery only (no real payment gateway).
- Guest checkout only (no user authentication or account order history).
- No admin dashboard UI for adding/editing products (seeded via `src/db/seed.ts`).

**Future Enhancements**
- Customer authentication (JWT / session cookies) and personal order history page.
- Admin inventory management panel.
- Product image uploads and pagination for larger catalogs.
- Integration with a sandbox payment provider (e.g., Razorpay Test Mode).

---

## Additional Documentation

- [Architecture Documentation](docs/architecture.md)
- [Database Schema](docs/database-schema.md)
- [API Documentation](docs/api-documentation.md)
- [Project Setup Guide](docs/project-setup.md)
- [Testing Report](docs/testing-report.md)
- [Bug Fixing Report](docs/bug-fixing-report.md)
- [AI Usage Log](docs/ai-usage-log.md)
- [Demo Sequence & Technical Viva Guide](docs/demo-and-viva-guide.md)
