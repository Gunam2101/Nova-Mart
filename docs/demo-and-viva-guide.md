# NOVA MART — Final Demonstration Sequence & Technical Viva Guide

## Part 1: 11-Step Final Demonstration Sequence

Before starting the live demo, make sure both terminals are running:
- **Terminal 1 (`server/`):** `npm run dev` (Express API on `http://localhost:5000`)
- **Terminal 2 (`client/`):** `npm run dev` (React UI on `http://localhost:5173`)

Walk through these steps in order:

1. **Homepage (`/`):** Show the NOVA MART hero banner, 5 category tiles, Featured Products, Trending Now, New Arrivals, and INR (`₹`) pricing loaded from SQLite.
2. **Product Browsing (`/products`):** Click **Shop All Products** to show the 12 seeded products and stock badges (`In Stock`, `Only 4 left`, `Out of Stock`).
3. **Search, Filters & Sorting:** Filter by `Workspace`, sort by `Price: Low to High` (`₹949 -> ₹1,699 -> ₹2,199`), clear filters, and search `"kettle"` to show live API filtering. Also search `"xyz"` to show the empty state.
4. **Product Details (`/products/:id`):** Open *Nomad Insulated Steel Flask 750ml* (`₹899`, `34 available`), adjust quantity using the stepper, and click **Add to Cart** (pointing out the toast notification and navbar badge). Also show an out-of-stock item (*Volt 65W GaN Fast Charger*) with its disabled button.
5. **Cart Operations (`/cart`):** Decrease quantity to `1` (`₹899 + ₹79 shipping = ₹978`), then increase to `2` (`₹1,798`, **Free Shipping** unlocked automatically).
6. **Checkout Validation (`/checkout`):** Submit an empty form first to demonstrate field-level Indian validation messages (mobile number, 6-digit PIN code, email, state).
7. **Successful Order Creation:** Fill valid Indian delivery details and click **Place Mock Order** -> highlight the `POST /api/orders` call in Network DevTools (notice the browser sends only `productId` + `quantity`, never `price` or `total`).
8. **Order Confirmation (`/order-confirmation/NM-...`):** Show the generated `NM-YYYY-XXXXXX` Order ID, delivery address, purchased items, and refresh the page (`F5`) to prove the order reloads from SQLite.
9. **Backend API Demonstration:** In a separate terminal or Postman, run `curl http://localhost:5000/api/health` and `curl http://localhost:5000/api/orders/<ORDER_ID>` (plus `curl http://localhost:5000/api/orders/NM-2026-NONE00` to show `404`).
10. **SQLite Database Demonstration:** Revisit `/products/nm-acc-02` to confirm stock decreased in SQLite, and show `server/drizzle/0000_orange_menace.sql` + `server/src/models/schema.ts` explaining `products`, `orders`, and `order_items` foreign keys.
11. **Automated Test Demonstration:** Run `npm run test` inside `client/` (28 passing tests) and `server/` (19 passing tests).

---

## Part 2: 32 Technical Viva Questions & Simple Answers

### React & Frontend Architecture
**1. What is React, and why did you use it for NOVA MART?**  
React is a JavaScript/TypeScript library for building user interfaces out of small, reusable pieces called components (like `ProductCard`, `Button`, and `Navbar`). When state changes (such as adding an item to the cart), React efficiently updates only the changed parts of the screen.

**2. What is the difference between React State (`useState`) and React Context (`CartContext`)?**  
`useState` stores data local to one component (such as the quantity selector on a product page). React Context (`CartContext`) shares state across the entire app without passing props down manually through every level—so `ProductCard`, `Navbar`, `CartPage`, and `CheckoutPage` all read the same live cart.

**3. How did you prevent duplicate items when adding the same product to the cart twice?**  
In `cartService.ts`, `addProductToCart()` checks if `product.id` already exists in the cart array. If it exists, it increments the existing item's `quantity` (capped at available stock) instead of pushing a second row.

**4. Why did you add a 200ms debounce to the product search input?**  
Without debouncing, typing a 10-letter word fires 10 separate API requests to the backend. A 200ms timer waits until the user pauses briefly before updating the URL query parameter and calling `GET /api/products`, reducing unnecessary network and database load.

---

### TypeScript
**5. Why did you use TypeScript instead of plain JavaScript?**  
TypeScript checks data types at compile time before the code ever runs. For example, our `Product` and `Order` interfaces ensure the frontend and backend agree on exact field names (`orderId`, `unitPrice`, `shippingFee`), catching typos and missing fields immediately during `tsc` builds.

**6. What is the difference between an `interface` and a `type` in your project?**  
We use `interface` to describe object shapes like `Product` and `Order`, and `type` for union literals like `OrderStatus = 'CONFIRMED' | 'PROCESSING' | 'SHIPPED' | 'DELIVERED'` or `ProductCategory`.

---

### Node.js, Express & Architecture
**7. What is Node.js, and how does Express work on top of it?**  
Node.js is a runtime environment that lets us run JavaScript/TypeScript outside the browser on a server. Express is a minimal web framework built on Node.js that simplifies defining routes (`GET`, `POST`), parsing JSON bodies, and chaining middleware.

**8. Why did you separate `app.ts` and `server.ts`?**  
`app.ts` creates and configures the Express app (middleware, routes, error handlers) without calling `app.listen()`. `server.ts` runs migrations and starts listening on port `5000`. Separating them lets Supertest import `app` directly in automated tests without binding a real network port.

**9. Explain the responsibility of Routes, Controllers, and Services in your backend.**  
- **Routes** (`routes/*.ts`) define the URL path and attach input validation rules.  
- **Controllers** (`controllers/*.ts`) extract request data (`req.query`, `req.params`, `req.body`) and send HTTP responses with status codes.  
- **Services** (`services/*.ts`) hold business logic and SQLite queries (calculating totals, checking stock, running transactions). This separation keeps code organized and easy to test.

---

### REST APIs, HTTP Methods & Status Codes
**10. What is a REST API?**  
REST (Representational State Transfer) is a standard way for clients and servers to communicate over HTTP using resource-based URLs (`/api/products`, `/api/orders`), standard HTTP methods, and JSON payloads.

**11. Which HTTP methods did you use and why?**  
- `GET` for reading data without modifying server state (`/api/health`, `/api/products`, `/api/orders/:id`).  
- `POST` for creating a new resource on the server (`/api/orders`).

**12. Explain the HTTP status codes returned by NOVA MART.**  
- `200 OK`: Successful read (`GET /api/products`, `GET /api/orders/:id`).  
- `201 Created`: New order successfully created (`POST /api/orders`).  
- `400 Bad Request`: Validation error, invalid JSON, out-of-stock, or bad product ID.  
- `404 Not Found`: Unknown product ID, unknown order ID, or undefined route.  
- `409 Conflict`: Duplicate order submission detected via `Idempotency-Key`.  
- `413 Payload Too Large`: Request body exceeded `100kb`.  
- `503 Service Unavailable`: SQLite database connection/query failure.

---

### SQLite, Drizzle ORM & Relational Concepts
**13. Why did you choose SQLite with `better-sqlite3` for this project?**  
SQLite stores the entire database in a single local file (`server/data/novamart.db`) with zero external server setup, supports full ACID transactions and foreign keys, and `better-sqlite3` gives fast, synchronous, transaction-safe access in Node.js.

**14. What is Drizzle ORM, and why use it instead of raw SQL strings everywhere?**  
Drizzle ORM lets us define database tables (`schema.ts`) and queries in TypeScript. It automatically parameterizes queries to prevent SQL injection, catches column-name typos at compile time, and generates SQL migration files via `drizzle-kit`.

**15. What is a Primary Key?**  
A Primary Key uniquely identifies every row in a table and cannot be `NULL` or duplicated. For example, `products.id` (text slug) and `orders.id` (auto-increment integer) are Primary Keys.

**16. What is a Foreign Key, and how is it used in NOVA MART?**  
A Foreign Key links a column in one table to a unique/primary column in another table to enforce referential integrity. In `order_items`, `order_id` references `orders.order_id` (`ON DELETE CASCADE`) and `product_id` references `products.id` (`ON DELETE RESTRICT`).

**17. Explain the SQL relationships in your schema.**  
- `orders` to `order_items`: **One-to-Many (1:N)** — one order can contain multiple line items.  
- `products` to `order_items`: **One-to-Many (1:N)** — one product can appear in many orders over time. Together, `order_items` resolves the **Many-to-Many (M:N)** relationship between `orders` and `products`.

**18. Why is `PRAGMA foreign_keys = ON` important in SQLite?**  
By default, SQLite parses foreign key definitions without enforcing them unless `PRAGMA foreign_keys = ON` is executed on each database connection. Enabling it inside `database.ts` ensures SQLite blocks invalid `product_id` or `order_id` inserts at the database level.

**19. What is a database transaction, and where did you use it?**  
A transaction groups multiple SQL operations into one atomic unit ("all or nothing"). In `orderService.ts`, `db.transaction(...)` wraps stock validation, stock deduction (`UPDATE products`), `INSERT INTO orders`, and `INSERT INTO order_items`. If the second item lacks stock, SQLite rolls back the stock deduction from the first item so data never becomes inconsistent.

---

### Middleware, Security & Error Handling
**20. What is Express middleware?**  
Middleware is a function that runs in a pipeline between receiving an HTTP request and sending the final response—with access to `req`, `res`, and `next()`. Examples include `helmet()`, `cors()`, `express.json()`, `validateRequest`, and `errorHandler`.

**21. What is CORS, and why did you configure it with `CLIENT_ORIGIN`?**  
CORS (Cross-Origin Resource Sharing) is a browser security policy that blocks frontend JavaScript on one origin (`http://localhost:5173`) from reading API responses from another origin (`http://localhost:5000`) unless the server allows it. Using `CLIENT_ORIGIN` restricts access to our trusted frontend URL instead of allowing `*`.

**22. What does `helmet` middleware do?**  
Helmet sets protective HTTP response headers—such as `X-Content-Type-Options: nosniff` and `X-Frame-Options: SAMEORIGIN`—and hides the `X-Powered-By: Express` header to reduce common web attack surfaces.

**23. Why do you validate inputs on BOTH the frontend and backend?**  
Frontend validation gives instant, friendly feedback to users, but anyone can bypass the browser using `curl` or Postman. Backend validation with `express-validator` is the real security boundary that protects the database from malformed or malicious requests.

**24. How do you prevent price manipulation attacks during checkout?**  
The frontend sends only `{ productId, quantity }`, and `orderController.ts` ignores any `price`, `subtotal`, or `total` fields in `req.body`. `orderService.ts` looks up the authoritative price directly from the `products` table in SQLite and computes `lineTotal`, `subtotal`, `shippingFee`, and `total` on the server.

**25. How does `Idempotency-Key` prevent duplicate orders?**  
When `CheckoutPage` submits an order, it attaches a unique `Idempotency-Key` header stored in `orders.idempotency_key` (`UNIQUE`). If a double-click or retry sends the exact same request again, the backend detects the existing key and returns `409 DUPLICATE_ORDER` instead of charging stock twice.

**26. How does centralized error handling (`errorHandler.ts`) improve security?**  
Instead of writing repetitive `try/catch` formatting in every route or returning raw Node.js stack traces, all errors flow to `errorHandler.ts`. It logs internal errors on the server while sending clean, safe JSON (`message` + `code`) to the client without leaking file paths or SQL queries.

---

### Testing & QA (Vitest & Supertest)
**27. What is the difference between Unit Testing and Integration Testing?**  
- **Unit testing** tests one small function in isolation (e.g., `calculateCartSummary` in `cartService.test.ts` or `validateCheckoutForm` in `validation.test.ts`).  
- **Integration testing** tests how multiple pieces work together (e.g., `CartAndCheckout.test.tsx` rendering React routes + Context + validation + API calls, or Supertest testing HTTP routes + validation + Drizzle + SQLite together).

**28. What are Vitest and Supertest?**  
- **Vitest** is a fast TypeScript-native test runner compatible with Vite, used for both our frontend (`jsdom`) and backend (`node`) tests.  
- **Supertest** lets us send simulated HTTP requests (`GET`, `POST`) directly to our Express `app` in memory and assert status codes, headers, and JSON bodies.

**29. How did you keep automated backend tests from corrupting your development database?**  
In `server/src/tests/setup.ts`, `SQLITE_DB_PATH` is set to a temporary file inside the OS temp directory (`os.tmpdir()`) before the app loads. Each test resets tables deterministically, and `afterAll` deletes the temporary database, leaving `server/data/novamart.db` untouched.

---

### Environment Variables, Git & GitHub
**30. What are environment variables, and why should `.env` never be committed to Git?**  
Environment variables store machine-specific settings (ports, database paths, allowed origins, or API keys) outside source code. `.env` files are listed in `.gitignore` so sensitive local configurations or secrets are never exposed in public repositories, while `.env.example` documents what variables are required.

**31. Explain `git status`, `git add`, `git commit`, and `.gitignore`.**  
- `.gitignore` lists files/folders Git should skip (`node_modules/`, `.env`, `dist/`, `server/data/`).  
- `git status` shows modified/untracked files.  
- `git add` stages selected changes for a snapshot.  
- `git commit` records a permanent, labeled snapshot in repository history.

**32. How does the frontend communicate with the backend in development vs. production?**  
In development, `api.ts` uses `VITE_API_BASE_URL` (or `/api`, which Vite proxies to `http://localhost:5000`). In production, `VITE_API_BASE_URL` can point to the deployed backend domain while `CLIENT_ORIGIN` on the backend allows that deployed frontend origin.
