# NOVA MART — AI Usage Log

This log records how AI coding assistance was used responsibly during the incremental 12-phase development of NOVA MART, along with manual verification performed by the student/engineer.

| Phase | Area | AI Assistance Used | Human Verification & Review |
| --- | --- | --- | --- |
| **1–2** | Requirements & Architecture | Structured 3-tier folder layout and data flow | Reviewed workspace state and approved NOVA MART scope (`INR ₹`, India market) |
| **3** | Frontend Foundation | Tailwind CSS v4 setup, UI primitives, layout shell | Verified `oxlint`, `tsc -b && vite build`, and local `npm run dev` rendering |
| **4** | Customer UI Flows | Catalog, Product Detail, Cart, Indian Checkout, Order Confirmation | Tested empty cart, validation errors, quantity limits, and mock confirmation |
| **5** | Frontend Testing | Vitest + React Testing Library unit & integration tests | Executed `npm run test:coverage` (26 -> 28 passing tests), fixed `ToastContainer` test helper |
| **6** | Express Backend | Express 5 + TypeScript layers, Helmet, CORS, `express-validator` | Tested live endpoints via `curl.exe`, verified 400/404 responses and `npm audit` |
| **7** | SQLite + Drizzle ORM | Pivoted from MongoDB to `better-sqlite3` + Drizzle ORM schema, migrations, seed | Verified `db:init`, idempotent `db:seed` (0 duplicates), `PRAGMA foreign_keys = ON` |
| **8** | Order APIs & Integration | Atomic order transaction (`POST /api/orders`), `GET /api/orders/:id`, `api.ts` | Verified price-tampering protection, stock deduction, transaction rollback, and UI retry |
| **9** | Security & Hardening | `Idempotency-Key` (`409`), `413` payload & `503` SQLite error handling, strict types | Generated migration `0001_magenta_nomad.sql`, verified `eslint` and `tsc` |
| **10** | Backend API Testing | Supertest + isolated temp SQLite DB test suite (19 tests, 85.44% stmt coverage) | Verified zero mutation to `server/data/novamart.db` and `vitest --coverage` results |
| **11** | Full System E2E & Polish | Live browser E2E walkthrough, search debounce, mobile overflow check | Verified full checkout (`NM-2026-85273D`), reload persistence, stock update, and viewports |
| **12** | Documentation & Viva | README, technical docs, bug report, demo script, and 32 viva Q&As | Verified all docs match implemented files, schemas, and observed test outputs |
