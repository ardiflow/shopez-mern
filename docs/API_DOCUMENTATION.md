# REST API DOCUMENTATION — ShopEZ

**Base URL:** `http://localhost:8000/api`  
**Authentication:** Bearer JWT (`Authorization: Bearer <token>`) or `httpOnly` cookie (`shopez_token`).

---

## 1. System & Store Configuration

### `GET /api/health`
- **Auth:** Public
- **Response (`200`):**
```json
{
  "success": true,
  "service": "ShopEZ MERN REST API",
  "database": { "connected": true, "mode": "mongodb", "dbName": "shopez" }
}
```

### `GET /api/products/store-config`
- **Auth:** Public
- **Description:** Returns active homepage hero banners, category list (`Admin` collection), category item counts, and active coupons.

---

## 2. Authentication & Profile (`/api/auth`)

| Method | Endpoint | Auth | Request Body | Success / Error Codes |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/api/auth/register` | Public | `{ username, email, password, usertype? }` | `201 Created` / `400`, `409 Duplicate Email` |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200 OK` (`{ token, user }`) / `401 Invalid Credentials` |
| `POST` | `/api/auth/logout` | Public | — | `200 OK` |
| `GET` | `/api/auth/me` | `protect` | — | `200 OK` (`{ user, stats }`) / `401` |
| `PUT` | `/api/auth/profile` | `protect` | `{ username?, mobile? }` | `200 OK` |
| `PUT` | `/api/auth/password` | `protect` | `{ currentPassword, newPassword }` | `200 OK` / `400 Wrong Current Password` |
| `POST` | `/api/auth/addresses` | `protect` | `{ label, fullName, mobile, address, city?, state?, pincode, isDefault? }` | `201 Created` |
| `DELETE` | `/api/auth/addresses/:addressId` | `protect` | — | `200 OK` / `404` |

---

## 3. Products & Reviews (`/api/products`)

### `GET /api/products`
- **Auth:** Public
- **Query Params:** `search`, `category` (comma-separated), `subCategory`, `gender` (`Men,Women,Unisex`), `minPrice`, `maxPrice`, `minRating`, `inStock=true`, `featured` (`trending` | `recommended` | `new`), `sort` (`popular` | `price_asc` | `price_desc` | `discount` | `rating` | `newest`), `page`, `limit`.
- **Response (`200`):** `{ success: true, products: [...], pagination: { total, page, pages, limit }, facets: { categories, subCategories, brands, priceBounds } }`.

### `GET /api/products/suggestions?q=<keyword>`
- **Auth:** Public — Live debounced search autocomplete (top 6 products + matched categories).

### `GET /api/products/recommended`
- **Auth:** Optional JWT — Returns personalized `"Recommended for You"` products.

### `GET /api/products/:id`
- **Auth:** Public — Returns single product with `sellingPrice`, `reviews`, and `relatedProducts`. (`400` invalid ObjectId, `404` missing/archived).

### `POST /api/products/:id/reviews`
- **Auth:** `protect` — Body: `{ rating: 1..5, title?, comment }`. Automatically verifies purchase status and recalculates product average rating.

---

## 4. Cart & Coupons (`/api/cart`)

| Method | Endpoint | Auth | Body / Params | Description |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/api/cart?coupon=CODE` | `protect` | Optional `coupon` query | Returns hydrated cart items + `summary` (`totalMrp`, `discountOnMrp`, `couponDiscount`, `deliveryCharges`, `finalPrice`). |
| `POST` | `/api/cart` | `protect` | `{ productId, size, quantity }` | Validates variant & live stock; adds or increments item. |
| `PUT` | `/api/cart/:itemId` | `protect` | `{ quantity }` | Updates item quantity after ownership & stock check. |
| `DELETE` | `/api/cart/:itemId` | `protect` | — | Removes single cart item. |
| `POST` | `/api/cart/validate-coupon` | `protect` | `{ code, subtotal? }` | Validates promo code (`SHOPEZ20`, `GIFT15`, `WELCOME10`). |

---

## 5. Orders & Sandbox Checkout (`/api/orders`)

### `POST /api/orders/checkout`
- **Auth:** `protect`
- **Body:**
```json
{
  "name": "Emily Carter",
  "email": "sarah@shopez.com",
  "mobile": "+62 813-9876-5432",
  "address": "Jl. R.E. Martadinata (Riau) No. 18, Citarum",
  "city": "Bandung",
  "pincode": "40115",
  "paymentMethod": "upi",
  "couponCode": "GIFT15",
  "isGift": true,
  "specialInstructions": "Selamat Ulang Tahun Emily!",
  "idempotencyKey": "IDEMP-1734789000-abc12",
  "directItem": { "productId": "<optional_for_shop_now>", "size": "M (2.4)", "quantity": 1 }
}
```
- **Responses:** `201 Created` (new order), `200 OK` (`duplicatePrevented: true` on idempotency replay), `400` (out of stock / invalid variant / expired coupon), `402` (sandbox declined payment).

### `GET /api/orders/my-orders`
- **Auth:** `protect` — Lists authenticated user's order history.

### `GET /api/orders/:id`
- **Auth:** `protect` (Owner or Admin) — Fetches receipt by `checkoutGroupId` (`ORD-...`) or MongoDB `_id`.

### `PUT /api/orders/:id/cancel`
- **Auth:** `protect` (Owner or Admin) — Cancels active order, marks paid transactions `refunded`, and atomically restores `Product.stock`.

---

## 6. Wishlist (`/api/wishlist`)
- `GET /api/wishlist` (`protect`) — Lists saved products.
- `POST /api/wishlist/toggle` (`protect`, `{ productId }`) — Adds or removes item from user's wishlist.

---

## 7. Admin Dashboard (`/api/admin` — `protect` + `adminOnly`)
- `GET /api/admin/analytics` — Live MongoDB KPIs, 7-day `salesTrend`, `categoryDistribution`, `lowStockProducts`, `recentOrders`.
- `PUT /api/admin/store-config` — Updates `Admin` `banner`, `announcement`, `categories`, `banners`.
- `GET /api/admin/products` | `POST /api/admin/products` | `PUT /api/admin/products/:id` | `DELETE /api/admin/products/:id` (auto-archives products that have order history).
- `GET /api/admin/orders` | `PUT /api/admin/orders/:id/status` (`{ orderStatus }`).
- `GET /api/admin/users` — Lists users with aggregated order counts and total spend.
- `GET /api/admin/coupons` | `POST /api/admin/coupons` | `PUT /api/admin/coupons/:id/toggle`.
