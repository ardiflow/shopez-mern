# DATABASE ARCHITECTURE & ERD — ShopEZ

ShopEZ uses **MongoDB** with **Mongoose ODM** (`server/models/Schema.js`). The schema preserves 100% compatibility with the 5 core collections specified in the official **ShopEZ PDF** (`users`, `admin`, `products`, `orders`, `cart`) while extending them with production constraints, indexes, atomic stock integrity, and supporting collections (`reviews`, `wishlists`, `coupons`).

---

## Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ CART : "owns (userId)"
    USERS ||--o{ ORDERS : "places (userId)"
    USERS ||--o{ REVIEWS : "authors (userId)"
    USERS ||--o{ WISHLISTS : "saves (userId)"
    USERS ||--o{ ADDRESSES : "embeds"
    PRODUCTS ||--o{ CART : "referenced by (productId)"
    PRODUCTS ||--o{ ORDERS : "purchased in (productId)"
    PRODUCTS ||--o{ REVIEWS : "rated in (productId)"
    PRODUCTS ||--o{ WISHLISTS : "bookmarked in (productId)"
    COUPONS ||--o{ ORDERS : "applied via (couponCode)"
    ADMIN {
        ObjectId _id
        string banner
        array banners
        array categories
        string announcement
    }
    USERS {
        ObjectId _id
        string username
        string email UK
        string password
        string usertype
        string mobile
        array addresses
    }
    PRODUCTS {
        ObjectId _id
        string title
        string description
        string mainImg
        array carousel
        array sizes
        string category
        string subCategory
        string brand
        string gender
        number price
        number discount
        number stock
        number rating
        number numReviews
        boolean isArchived
    }
    CART {
        ObjectId _id
        string userId
        ObjectId productId
        string title
        string mainImg
        string size
        number quantity
        number price
        number discount
    }
    ORDERS {
        ObjectId _id
        string userId
        ObjectId productId
        string checkoutGroupId
        string idempotencyKey
        string name
        string email
        string mobile
        string address
        string pincode
        string size
        number quantity
        number price
        number discount
        number finalUnitPrice
        number totalAmount
        string paymentMethod
        string paymentStatus
        string transactionId
        string orderDate
        string deliveryDate
        string orderStatus
    }
```

---

## Collection Constraints, Indexes & Ownership Rules

| Collection | Key Indexes & Unique Constraints | Ownership & Integrity Rules |
| :--- | :--- | :--- |
| **`users`** | `email` (Unique), `usertype` | Passwords hashed with `bcryptjs` (`select: false`). Customers only read/modify their own document. |
| **`admin`** | Single configuration document | Publicly readable for banner/categories; writable exclusively by `usertype: 'admin'`. |
| **`products`** | Text index on `title, description, category, subCategory, brand`; B-tree indexes on `category`, `gender`, `price`, `discount`, `isTrending`, `isRecommended`, `isArchived` | Decremented atomically during checkout via `findOneAndUpdate({ _id, stock: { $gte: qty } }, { $inc: { stock: -qty } })`. Products with historical orders are soft-archived (`isArchived: true`) instead of hard-deleted. |
| **`cart`** | Compound Unique `{ userId: 1, productId: 1, size: 1 }` | Scoped strictly to `req.user._id`; hydrated against live `Product` price, discount, and stock on every read/checkout. |
| **`orders`** | `userId`, `checkoutGroupId`, `idempotencyKey`, `orderStatus` | Authoritative server-calculated totals; duplicate submissions blocked via `idempotencyKey`; cancelling an order atomically restores `Product.stock`. |
| **`reviews`** | Compound Unique `{ productId: 1, userId: 1 }` | One review per user per product; flags `isVerifiedPurchase` from `orders` history and `isDemoData` on seeded demo reviews. |
| **`wishlists`** | Compound Unique `{ userId: 1, productId: 1 }` | Scoped strictly to `req.user._id`. |
| **`coupons`** | `code` (Unique, Uppercase) | Validated server-side against `isActive`, `expiresAt`, `minOrderAmount`, and `maxDiscount`. |
