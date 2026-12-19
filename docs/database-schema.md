# NOVA MART — Database Schema Documentation

**Database Engine:** SQLite (`better-sqlite3`)  
**ORM & Migrations:** Drizzle ORM + Drizzle Kit (`server/drizzle/`)  
**Database File:** `server/data/novamart.db` (excluded from Git)  
**Foreign Keys:** Enforced on every connection via `PRAGMA foreign_keys = ON`

---

## Entity Relationship Diagram

```text
┌─────────────────────────┐          ┌─────────────────────────┐          ┌─────────────────────────┐
│         orders          │          │       order_items       │          │        products         │
├─────────────────────────┤          ├─────────────────────────┤          ├─────────────────────────┤
│ id (PK, INTEGER)        │          │ id (PK, INTEGER)        │          │ id (PK, TEXT)           │
│ order_id (UNIQUE, TEXT) │◄────1:N──│ order_id (FK, TEXT)     │   N:1───►│ name (TEXT)             │
│ idempotency_key (UNIQUE)│          │ product_id (FK, TEXT)   │          │ description (TEXT)      │
│ customer_name (TEXT)    │          │ product_name (TEXT)     │          │ price (REAL >= 0)       │
│ customer_email (TEXT)   │          │ product_image (TEXT)    │          │ image (TEXT)            │
│ customer_phone (TEXT)   │          │ unit_price (REAL >= 0)  │          │ category (TEXT ENUM)    │
│ delivery_address (TEXT) │          │ quantity (INT >= 1)     │          │ rating (REAL 0..5)      │
│ city (TEXT)             │          │ line_total (REAL >= 0)  │          │ stock (INT >= 0)        │
│ state (TEXT)            │          └─────────────────────────┘          │ featured (INT BOOL)     │
│ pincode (TEXT)          │                                               │ trending (INT BOOL)     │
│ subtotal (REAL >= 0)    │                                               │ new_arrival (INT BOOL)  │
│ shipping_fee (REAL >= 0)│                                               │ created_at (TEXT)       │
│ total (REAL >= 0)       │                                               │ updated_at (TEXT)       │
│ status (TEXT ENUM)      │                                               └─────────────────────────┘
│ payment_method (TEXT)   │
│ created_at (TEXT)       │
│ updated_at (TEXT)       │
└─────────────────────────┘
```

---

## Table Definitions (`server/src/models/schema.ts`)

### 1. `products`
Stores the NOVA MART product catalog in INR (`₹`).

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `TEXT` | `PRIMARY KEY NOT NULL` | Stable slug ID (e.g., `nm-elec-01`) |
| `name` | `TEXT` | `NOT NULL` | Display title |
| `description` | `TEXT` | `NOT NULL` | Full product description |
| `price` | `REAL` | `NOT NULL`, `CHECK (price >= 0)` | Unit price in INR |
| `image` | `TEXT` | `NOT NULL` | Product image URL |
| `category` | `TEXT` | `NOT NULL`, `CHECK IN ('Electronics', 'Home & Living', 'Fashion', 'Accessories', 'Workspace')` | Department category |
| `rating` | `REAL` | `NOT NULL DEFAULT 4.5`, `CHECK (0..5)` | Average rating |
| `stock` | `INTEGER` | `NOT NULL DEFAULT 0`, `CHECK (stock >= 0)` | Available inventory |
| `featured` | `INTEGER` | `NOT NULL DEFAULT false` | Boolean flag (`0`/`1`) |
| `trending` | `INTEGER` | `NOT NULL DEFAULT false` | Boolean flag (`0`/`1`) |
| `new_arrival` | `INTEGER` | `NOT NULL DEFAULT false` | Boolean flag (`0`/`1`) |
| `created_at` | `TEXT` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | ISO timestamp |
| `updated_at` | `TEXT` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Updated on stock change |

### 2. `orders`
Stores placed customer orders and server-calculated totals.

| Column | Type | Constraints | Notes |
| --- | --- | --- | --- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` | Internal row ID |
| `order_id` | `TEXT` | `NOT NULL UNIQUE` | Public order reference (`NM-YYYY-XXXXXX`) |
| `idempotency_key` | `TEXT` | `UNIQUE` (nullable) | Prevents duplicate order submissions |
| `customer_name` | `TEXT` | `NOT NULL` | Customer full name |
| `customer_email` | `TEXT` | `NOT NULL` | Validated email |
| `customer_phone` | `TEXT` | `NOT NULL` | Indian 10-digit mobile |
| `delivery_address` | `TEXT` | `NOT NULL` | Street/house address |
| `city` | `TEXT` | `NOT NULL` | City/town |
| `state` | `TEXT` | `NOT NULL` | Indian state/UT |
| `pincode` | `TEXT` | `NOT NULL` | 6-digit Indian PIN code |
| `subtotal` | `REAL` | `NOT NULL`, `CHECK (subtotal >= 0)` | Server-computed sum of line totals |
| `shipping_fee` | `REAL` | `NOT NULL`, `CHECK (shipping_fee >= 0)` | `79` if subtotal `< 999`, else `0` |
| `total` | `REAL` | `NOT NULL`, `CHECK (total >= 0)` | `subtotal + shipping_fee` |
| `status` | `TEXT` | `NOT NULL DEFAULT 'CONFIRMED'`, `CHECK IN ('CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED')` | Order lifecycle status |
| `payment_method` | `TEXT` | `NOT NULL DEFAULT 'MOCK_PAYMENT'` | Mock payment only |
| `created_at` | `TEXT` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Creation timestamp |
| `updated_at` | `TEXT` | `NOT NULL DEFAULT CURRENT_TIMESTAMP` | Update timestamp |

### 3. `order_items`
Stores line-item snapshots purchased inside each order.

| Column | Type | Constraints |
| --- | --- | --- |
| `id` | `INTEGER` | `PRIMARY KEY AUTOINCREMENT` |
| `order_id` | `TEXT` | `NOT NULL`, `FOREIGN KEY -> orders(order_id) ON DELETE CASCADE` |
| `product_id` | `TEXT` | `NOT NULL`, `FOREIGN KEY -> products(id) ON DELETE RESTRICT` |
| `product_name` | `TEXT` | `NOT NULL` |
| `product_image` | `TEXT` | `NOT NULL` |
| `unit_price` | `REAL` | `NOT NULL`, `CHECK (unit_price >= 0)` |
| `quantity` | `INTEGER` | `NOT NULL`, `CHECK (quantity >= 1)` |
| `line_total` | `REAL` | `NOT NULL`, `CHECK (line_total >= 0)` |

---

## Migration History

1. `server/drizzle/0000_orange_menace.sql` — Initial creation of `products`, `orders`, and `order_items` with foreign keys and `CHECK` constraints.
2. `server/drizzle/0001_magenta_nomad.sql` — Added `idempotency_key` column and unique index (`orders_idempotency_key_unique`) on `orders` for duplicate submission protection.
