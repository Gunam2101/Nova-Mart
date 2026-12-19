# NOVA MART — Project Setup Guide

Follow these steps to clone, configure, initialize, and run NOVA MART on a fresh machine.

---

## 1. Prerequisites

- **Node.js** v20+ (verified on v26.5.0)
- **npm** v10+ (verified on 11.11.1)
- **Git**

---

## 2. Clone & Install Dependencies

```bash
git clone <your-github-repo-url>
cd student-ecommerce

# Install backend dependencies (includes compiling/loading better-sqlite3)
cd server
npm install

# Install frontend dependencies
cd ../client
npm install
```

---

## 3. Configure Environment Variables

Both `server/` and `client/` include `.env.example` templates. Local `.env` files are excluded from Git by `.gitignore`.

```bash
# Backend (optional — defaults to PORT=5000, SQLITE_DB_PATH=./data/novamart.db)
cp server/.env.example server/.env

# Frontend (optional — defaults to /api via Vite proxy)
cp client/.env.example client/.env
```

---

## 4. Initialize SQLite Database & Seed Products

```bash
cd server
npm run db:init
```

Expected output:
- Applies SQL migrations from `server/drizzle/` to `server/data/novamart.db`.
- Seeds 12 NOVA MART products (`Seed complete: 12 inserted, 12 total products in SQLite.`).
- Running `npm run db:seed` again skips duplicates safely (`0 inserted, 12 total products`).

---

## 5. Run Development Servers

Start the backend and frontend in separate terminals:

```bash
# Terminal 1 — Express API (http://localhost:5000)
cd server
npm run dev

# Terminal 2 — React + Vite UI (http://localhost:5173)
cd client
npm run dev
```

Verify API health:
```bash
curl http://localhost:5000/api/health
```

---

## 6. Production Build & Verification

```bash
# Backend
cd server
npm run lint
npm run build
npm run test

# Frontend
cd ../client
npm run lint
npm run build
npm run test
```
