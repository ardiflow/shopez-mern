# SECURITY, ACCESSIBILITY & QUALITY ASSURANCE — ShopEZ

## 1. Application Security Controls (`Section 18`)

| Control Area | Implementation in ShopEZ | Location |
| :--- | :--- | :--- |
| **Password Hashing** | `bcryptjs` (10 salt rounds) via Mongoose `pre('save')` hook; `password` marked `select: false` so hashes never serialize. | `server/models/Schema.js` |
| **Authentication** | Signed JWT (`HS256`, configurable expiry) delivered via `httpOnly`, `sameSite: 'lax'` cookie and `Bearer` header support. | `server/middleware/authMiddleware.js` |
| **Role-Based Access Control** | `protect` + `adminOnly` guards on all `/api/admin/*` routes; strict `userId` ownership checks on `/api/cart`, `/api/orders`, and `/api/wishlist`. | `server/middleware/authMiddleware.js`, controllers |
| **Public Admin Signup Guard** | Controlled by `ALLOW_DEMO_ADMIN_SIGNUP` (disabled automatically when `NODE_ENV=production` or `false`). | `server/controllers/authController.js` |
| **NoSQL Injection & XSS Defense** | Recursive `sanitizeRequest` middleware strips `$`-prefixed keys, dotted operator keys, `__proto__`/`constructor`, and `<script>` tags across `body`, `query`, and `params`. | `server/middleware/securityMiddleware.js` |
| **Input Validation** | Strict `zod` schemas on every write endpoint (`register`, `login`, `product`, `cart`, `checkout`, `review`, `coupon`). | `server/validators/schemas.js` |
| **HTTP Headers & Rate Limiting** | `helmet` security headers, origin-whitelisted `cors`, `apiRateLimiter` (`400 req / 15 min`), and `authRateLimiter` (`25 req / 15 min`). | `server/app.js`, `securityMiddleware.js` |
| **Transaction & Price Integrity** | Server recalculates all MRP discounts, coupon caps, and shipping fees from live MongoDB documents; `idempotencyKey` prevents duplicate order creation; atomic `$inc` updates prevent negative inventory. | `server/controllers/orderController.js`, `utils/pricing.js` |
| **Secret Hygiene** | `.env` excluded via `.gitignore`; `.env.example` contains safe placeholders only; production error responses suppress internal stack traces. | `.gitignore`, `server/.env.example`, `errorMiddleware.js` |

---

## 2. Accessibility & Responsive Standards (`Sections 17 & 20`)

- **WCAG 2.2 AA Contrast:** Slate-900 (`#0F172A`) text on pure white (`#FFFFFF`) achieves `16.5:1` contrast; Royal Blue (`#2563EB`) buttons with white text achieve `4.6:1+` (`6.1:1` on hover `#1D4ED8`).
- **Keyboard & Screen Reader Navigation:** Skip-to-content link (`#main-content`), semantic landmarks (`header`, `nav`, `main`, `aside`, `footer`), visible `2px` `focus-visible` outline rings, Escape-closable modals and drawers (`role="dialog"`, `aria-modal="true"`), explicit `<label htmlFor>` associations, and `aria-live="polite"` toast notifications.
- **Reduced Motion:** Global `@media (prefers-reduced-motion: reduce)` rule disables non-essential motion durations and hover translations.
- **Mobile-First Viewports:** Responsive grids, zero horizontal overflow (`overflow-x: clip`), touch-friendly controls, mobile search bar, and slide-over filter & cart drawers tested across `360px`–`1920px`.
