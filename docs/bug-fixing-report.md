# NOVA MART — Bug Fixing Report

This log documents actual defects encountered and resolved during the development and testing of NOVA MART.

---

### Bug 1: Vite Scaffolding Installed Vanilla Template Instead of React-TS
- **Phase:** Phase 3 (Frontend Foundation)
- **Symptom:** Running `npm create vite@latest client -- --template react-ts` generated a vanilla TypeScript project (`main.ts`, no `react` dependency).
- **Root Cause:** `npm create` consumed `--template` as an npm CLI warning and passed `react-ts` as a plain positional argument to `create-vite`.
- **Fix:** Re-scaffolded cleanly using `npx --yes create-vite@latest client --template react-ts`.
- **Verification:** Inspected `client/package.json` (`react`, `react-dom`, `@vitejs/plugin-react`) and verified `npm run build` succeeded.

---

### Bug 2: Toast Assertion Failure in Standalone `ProductCard` Component Test
- **Phase:** Phase 5 (Frontend Testing)
- **Symptom:** Test `"adds product to cart and triggers toast notification when Add button is clicked"` failed because `"Added to cart"` could not be found in the DOM.
- **Root Cause:** `renderWithProviders` in `client/src/tests/testHelpers.tsx` wrapped components in `<ToastProvider>`, `<CartProvider>`, and `<MemoryRouter>`, but omitted `<ToastContainer />` (which is normally mounted inside `Layout.tsx`). As a result, `showToast()` updated React state without rendering any DOM toast element.
- **Fix:** Mounted `<ToastContainer />` inside `renderWithProviders` in [`client/src/tests/testHelpers.tsx`](../client/src/tests/testHelpers.tsx).
- **Verification:** Re-ran `npm run test` — all 26 Phase 5 tests passed (now 28 tests in Phase 8+).

---

### Bug 3: Security Audit Vulnerabilities in Initial `vitest@3.1.2` Dev Dependencies
- **Phase:** Phase 6 (Express Backend Setup)
- **Symptom:** `npm audit` inside `server/` reported 3 vulnerabilities (`1 moderate`, `2 critical`) inside `@vitest/mocker` and `tinypool`.
- **Root Cause:** Initial `server/package.json` installed `vitest@^3.1.2`, which depended on older vulnerable versions of `@vitest/mocker` and `tinypool`.
- **Fix:** Upgraded `vitest` to `^5.1.2` (matching `client/`).
- **Verification:** `npm audit --omit=dev` confirmed `0` runtime vulnerabilities (`npm audit` reported 0 critical/high issues; only 4 dev-only moderate alerts inside `drizzle-kit`'s bundled `esbuild` CLI tool).

---

### Bug 4: `oxlint` React Compiler Warnings (`set-state-in-effect` and `purity`)
- **Phase:** Phases 8 & 10 (Frontend-Backend Integration & Polish)
- **Symptom:** `oxlint` reported `react(set-state-in-effect)` warnings in `HomePage.tsx`, `ProductsPage.tsx`, `ProductDetailPage.tsx`, and `OrderConfirmationPage.tsx` (calling `setLoading(true)` inside `useEffect`), plus `react(purity)` in `CheckoutPage.tsx` (`Date.now()` / `Math.random()` inside `useRef` during render).
- **Root Cause:** Synchronous `setState` inside `useEffect` triggers extra cascading renders, and calling impure functions during render breaks React Compiler purity rules.
- **Fix:**
  - Replaced synchronous `setLoading(true)` in effects with derived `requestKey` comparison (`const loading = state.key !== requestKey`).
  - Moved `idempotencyKeyRef` generation inside the `handleSubmit` event handler in [`CheckoutPage.tsx`](../client/src/pages/CheckoutPage.tsx).
- **Verification:** Ran `npm run lint` (`oxlint`) — **0 warnings and 0 errors** across 42 files.

---

### Bug 5: PowerShell `npm run dev -- --port 5173` Caused Vite 404 During E2E Setup
- **Phase:** Phase 11 (Full System Testing)
- **Symptom:** Opening `http://localhost:5173/` during the first browser verification pass returned HTTP `404 Not Found` with an empty HTML body.
- **Root Cause:** Passing `-- --port 5173` through `npm run dev` on this npm/PowerShell configuration stripped `--port` and executed `vite 5173`, telling Vite to look for a project root folder named `client/5173/` instead of `client/`.
- **Fix:** Started the dev server with `npm run dev` directly (using Vite's default port `5173`) and updated all documentation to use `npm run dev`.
- **Verification:** Re-ran full browser verification — `http://localhost:5173/` returned HTTP `200`, loaded all 12 SQLite products, and completed checkout end-to-end (`NM-2026-85273D`).

---

### Bug 6: Search-as-You-Type Fired Redundant API Calls & Long Email Risk on Mobile
- **Phase:** Phase 11 (Performance & Responsive Review)
- **Symptom:** Typing a search keyword in `ProductsPage` triggered an HTTP `GET /api/products` request on every single keystroke; long customer email strings in `OrderConfirmationPage` risked overflowing narrow 375px viewports.
- **Root Cause:** `ProductsPage` wrote directly to `searchParams` inside `onChange`, and `OrderConfirmationPage` lacked `break-all` on the customer email line.
- **Fix:** Added a 200ms debounced local `searchInput` state in [`ProductsPage.tsx`](../client/src/pages/ProductsPage.tsx) and `break-words` / `break-all` classes in [`OrderConfirmationPage.tsx`](../client/src/pages/OrderConfirmationPage.tsx).
- **Verification:** Verified `npm run test` (28/28 passed), `npm run lint` (0 warnings), `npm run build` (succeeded), and zero horizontal overflow on 375px mobile viewports.
