# NOVA MART — API Documentation

**Base URL (Development):** `http://localhost:5000/api`  
**Content-Type:** `application/json`

All responses follow a consistent envelope:
- **Success:** `{ "success": true, "message": "...", "data": { ... } }`
- **Error:** `{ "success": false, "error": { "message": "...", "code": "...", "details": [...] } }`

---

## 1. Health Check
### `GET /api/health`
Verifies Express server availability and SQLite database connectivity.

- **Success (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "NOVA MART API is running smoothly.",
    "data": {
      "status": "ok",
      "database": "connected",
      "service": "novamart-api",
      "timestamp": "2026-12-19T03:50:00.000Z"
    }
  }
  ```
- **Database Unavailable (`503 Service Unavailable`):** `code: "DATABASE_UNAVAILABLE"`

---

## 2. List Products
### `GET /api/products`
Retrieves products from SQLite with optional search, category filtering, and price sorting.

- **Query Parameters:**
  - `search` *(optional string, max 100 chars)* — Matches product name or category.
  - `category` *(optional)* — One of `All`, `Electronics`, `Home & Living`, `Fashion`, `Accessories`, `Workspace`.
  - `sort` *(optional)* — One of `featured`, `price_asc`, `price_desc`.
- **Success (`200 OK`):**
  ```json
  {
    "success": true,
    "message": "Products retrieved successfully.",
    "data": {
      "count": 1,
      "products": [
        {
          "id": "nm-home-01",
          "name": "Terra Stoneware Pour-Over Kettle",
          "description": "Matte-finished 800 ml stainless steel gooseneck kettle...",
          "price": 2499,
          "image": "https://images.unsplash.com/...",
          "category": "Home & Living",
          "rating": 4.6,
          "stock": 12,
          "featured": true,
          "trending": true,
          "newArrival": false,
          "createdAt": "2026-11-18T11:15:00Z",
          "updatedAt": "2026-11-18T11:15:00Z"
        }
      ]
    }
  }
  ```
- **Invalid Query (`400 Bad Request`):** `code: "VALIDATION_ERROR"` with `details[]`.

---

## 3. Get Single Product
### `GET /api/products/:id`
Retrieves one product by its slug ID.

- **Success (`200 OK`):** `{ "success": true, "message": "Product retrieved successfully.", "data": { "product": { ... } } }`
- **Invalid Format (`400 Bad Request`):** `code: "VALIDATION_ERROR"`
- **Not Found (`404 Not Found`):** `code: "PRODUCT_NOT_FOUND"`

---

## 4. Create Mock Order
### `POST /api/orders`
Validates Indian delivery details and items, looks up authoritative prices and stock in SQLite, deducts stock, and creates the order inside an atomic transaction. Client-sent prices or totals are ignored.

- **Optional Header:** `Idempotency-Key: <8-64 alphanumeric/_/- chars>` (prevents accidental duplicate submissions with `409 DUPLICATE_ORDER`).
- **Request Body:**
  ```json
  {
    "customer": {
      "name": "Priya Nair",
      "email": "priya.nair@example.in",
      "phone": "9876543210",
      "address": "24 Residency Road, Ashok Nagar",
      "city": "Bengaluru",
      "state": "Karnataka",
      "pincode": "560025"
    },
    "items": [
      { "productId": "nm-acc-02", "quantity": 1 }
    ]
  }
  ```
- **Success (`201 Created`):**
  ```json
  {
    "success": true,
    "message": "Order created successfully.",
    "data": {
      "order": {
        "orderId": "NM-2026-3D3257",
        "customer": { "...": "..." },
        "items": [
          {
            "productId": "nm-acc-02",
            "name": "Nomad Insulated Steel Flask 750ml",
            "image": "https://images.unsplash.com/...",
            "unitPrice": 899,
            "quantity": 1,
            "lineTotal": 899
          }
        ],
        "subtotal": 899,
        "shippingFee": 79,
        "total": 978,
        "status": "CONFIRMED",
        "paymentMethod": "MOCK_PAYMENT",
        "createdAt": "2026-12-19T03:50:26.819Z"
      }
    }
  }
  ```
- **Error Codes:**
  - `400 VALIDATION_ERROR`: Missing/invalid customer fields, invalid phone/PIN, or non-integer quantity.
  - `400 INVALID_JSON`: Malformed JSON body.
  - `400 INVALID_PRODUCT_ID`: Unknown product ID in `items`.
  - `400 DUPLICATE_ORDER_ITEM`: Same `productId` listed multiple times in `items`.
  - `400 OUT_OF_STOCK` / `INSUFFICIENT_STOCK`: Requested quantity unavailable.
  - `409 DUPLICATE_ORDER`: Reused `Idempotency-Key`.
  - `413 PAYLOAD_TOO_LARGE`: Body exceeds `100kb`.

---

## 5. Get Order by ID
### `GET /api/orders/:id`
Retrieves a persisted order and its purchased items from SQLite.

- **Success (`200 OK`):** `{ "success": true, "message": "Order retrieved successfully.", "data": { "order": { ... } } }`
- **Invalid Format (`400 Bad Request`):** `code: "VALIDATION_ERROR"`
- **Not Found (`404 Not Found`):** `code: "ORDER_NOT_FOUND"`
