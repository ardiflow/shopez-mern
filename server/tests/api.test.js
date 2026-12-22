import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import app from '../app.js';
import { connectToMongo, disconnectFromMongo } from '../config/db.js';
import { ensureSeedData } from '../utils/seedData.js';
import { Product } from '../models/Schema.js';
import { computeSellingPrice, computeCartTotals } from '../utils/pricing.js';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'shopez_automated_test_secret_key_2026_verified';
process.env.ALLOW_DEMO_ADMIN_SIGNUP = 'false';

let customerToken = '';
let secondCustomerToken = '';
let adminToken = '';
let goldBangleProduct = null;
let placedOrderId = '';
let placedGroupId = '';

beforeAll(async () => {
  await connectToMongo();
  await ensureSeedData({ force: true });
  goldBangleProduct = await Product.findOne({ subCategory: 'Bracelets' });
}, 60000);

afterAll(async () => {
  await disconnectFromMongo();
});

describe('1. Pricing & Financial Integrity Unit Tests', () => {
  it('computes selling price accurately from MRP and discount %', () => {
    expect(computeSellingPrice(16000000, 15)).toBe(13600000);
    expect(computeSellingPrice(800000, 35)).toBe(520000);
    expect(computeSellingPrice(600000, 30)).toBe(420000);
  });

  it('applies free shipping threshold (>= Rp 200.000) and coupon caps accurately', () => {
    const lowCart = computeCartTotals([{ price: 100000, discount: 10, quantity: 1 }]);
    expect(lowCart.subtotalAfterMrpDiscount).toBe(90000);
    expect(lowCart.deliveryCharges).toBe(15000);
    expect(lowCart.finalPrice).toBe(105000);

    const highCart = computeCartTotals(
      [{ price: 600000, discount: 30, quantity: 1 }],
      {
        code: 'SHOPEZ20',
        discountPercent: 20,
        maxDiscount: 300000,
        minOrderAmount: 200000,
        isActive: true,
        expiresAt: new Date('2029-01-01'),
      }
    );
    expect(highCart.subtotalAfterMrpDiscount).toBe(420000);
    expect(highCart.couponDiscount).toBe(84000);
    expect(highCart.deliveryCharges).toBe(0);
    expect(highCart.finalPrice).toBe(336000);
  });
});

describe('2. Public Storefront & Catalog Endpoints', () => {
  it('returns healthy status and connected database diagnostics', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.database.connected).toBe(true);
  });

  it('fetches storefront banner, categories, and active coupons', async () => {
    const res = await request(app).get('/api/products/store-config');
    expect(res.status).toBe(200);
    expect(res.body.config.categories).toContain('Accessories');
    expect(res.body.coupons.length).toBeGreaterThanOrEqual(2);
  });

  it('filters catalog by subcategory (Sarah Bracelet Scenario) and price budget', async () => {
    const res = await request(app).get(
      '/api/products?subCategory=Bracelets&maxPrice=450000&sort=price_asc'
    );
    expect(res.status).toBe(200);
    expect(res.body.products.length).toBeGreaterThan(0);
    res.body.products.forEach((p) => {
      expect(p.subCategory).toBe('Bracelets');
      expect(p.sellingPrice).toBeLessThanOrEqual(450000);
    });
  });

  it('returns personalized Recommended for You items and single PDP details', async () => {
    const recRes = await request(app).get('/api/products/recommended');
    expect(recRes.status).toBe(200);
    expect(recRes.body.products.length).toBeGreaterThan(0);

    const pdpRes = await request(app).get(`/api/products/${goldBangleProduct._id}`);
    expect(pdpRes.status).toBe(200);
    expect(pdpRes.body.product.title).toContain('Aurelia');
    expect(Array.isArray(pdpRes.body.reviews)).toBe(true);
  });

  it('rejects invalid MongoDB ObjectId on product detail endpoint (Negative)', async () => {
    const res = await request(app).get('/api/products/invalid-object-id');
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });
});

describe('3. Authentication, Security Hardening & RBAC', () => {
  it('registers a customer account and never leaks password hash', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'Test Customer',
      email: 'testcustomer@shopez.com',
      password: 'Password@123',
      usertype: 'admin', // Should be locked to customer when ALLOW_DEMO_ADMIN_SIGNUP=false
    });
    expect(res.status).toBe(201);
    expect(res.body.token).toBeTruthy();
    expect(res.body.user.usertype).toBe('customer');
    expect(res.body.user.password).toBeUndefined();
    customerToken = res.body.token;
  });

  it('registers a second customer for cross-user data isolation tests', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'Other Shopper',
      email: 'other@shopez.com',
      password: 'Password@123',
    });
    expect(res.status).toBe(201);
    secondCustomerToken = res.body.token;
  });

  it('blocks duplicate email registration with 409 Conflict (Negative)', async () => {
    const res = await request(app).post('/api/auth/register').send({
      username: 'Duplicate',
      email: 'testcustomer@shopez.com',
      password: 'Password@123',
    });
    expect(res.status).toBe(409);
  });

  it('blocks invalid credentials and sanitizes NoSQL injection payloads (Negative)', async () => {
    const wrongPwd = await request(app).post('/api/auth/login').send({
      email: 'testcustomer@shopez.com',
      password: 'WrongPassword',
    });
    expect(wrongPwd.status).toBe(401);

    const nosqlAttempt = await request(app)
      .post('/api/auth/login')
      .send({
        email: { $gt: '' },
        password: 'Password@123',
      });
    expect(nosqlAttempt.status).toBe(400);
  });

  it('authenticates seeded administrator and blocks customer from admin routes', async () => {
    const adminLogin = await request(app).post('/api/auth/login').send({
      email: 'admin@shopez.com',
      password: 'Admin@123',
    });
    expect(adminLogin.status).toBe(200);
    expect(adminLogin.body.user.usertype).toBe('admin');
    adminToken = adminLogin.body.token;

    const unauthAdmin = await request(app).get('/api/admin/analytics');
    expect(unauthAdmin.status).toBe(401);

    const forbiddenAdmin = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${customerToken}`);
    expect(forbiddenAdmin.status).toBe(403);
  });
});

describe('4. Cart, Coupon, Checkout, Idempotency & Inventory Consistency', () => {
  it('rejects adding quantity exceeding available stock (Negative)', async () => {
    const res = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        productId: String(goldBangleProduct._id),
        size: 'M (2.4)',
        quantity: 19, // Stock is 18
      });
    expect(res.status).toBe(400);
  });

  it('adds valid product variant to cart and validates promo coupon SHOPEZ20', async () => {
    const addRes = await request(app)
      .post('/api/cart')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        productId: String(goldBangleProduct._id),
        size: 'M (2.4)',
        quantity: 1,
      });
    expect(addRes.status).toBe(200);
    expect(addRes.body.items.length).toBe(1);

    const couponRes = await request(app)
      .post('/api/cart/validate-coupon')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({ code: 'SHOPEZ20' });
    expect(couponRes.status).toBe(200);
    expect(couponRes.body.summary.couponDiscount).toBeGreaterThan(0);
  });

  it('aborts checkout cleanly on sandbox payment decline without touching stock (Negative)', async () => {
    const beforeDoc = await Product.findById(goldBangleProduct._id);
    const failRes = await request(app)
      .post('/api/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        name: 'Emily Carter',
        email: 'testcustomer@shopez.com',
        mobile: '+91 9845012345',
        address: '18 Rosewood Villa, Banjara Hills',
        city: 'Hyderabad',
        pincode: '500034',
        paymentMethod: 'card',
        paymentSimulation: { simulateFailure: true },
      });
    expect(failRes.status).toBe(402);

    const afterDoc = await Product.findById(goldBangleProduct._id);
    expect(afterDoc.stock).toBe(beforeDoc.stock);
  });

  it('completes cart checkout, decrements stock atomically, and prevents duplicate idempotency replay', async () => {
    const beforeDoc = await Product.findById(goldBangleProduct._id);
    const idemKey = 'TEST-IDEM-KEY-2026-001';

    const orderRes = await request(app)
      .post('/api/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        name: 'Emily Carter',
        email: 'testcustomer@shopez.com',
        mobile: '+91 9845012345',
        address: '18 Rosewood Villa, Banjara Hills',
        city: 'Hyderabad',
        pincode: '500034',
        paymentMethod: 'upi',
        couponCode: 'GIFT15',
        isGift: true,
        specialInstructions: 'Happy Birthday Emily!',
        idempotencyKey: idemKey,
      });

    expect(orderRes.status).toBe(201);
    expect(orderRes.body.paymentStatus).toBe('paid');
    expect(orderRes.body.transactionId).toMatch(/^TXN-SEZ-/);
    placedGroupId = orderRes.body.checkoutGroupId;
    placedOrderId = orderRes.body.orders[0]._id;

    const afterFirst = await Product.findById(goldBangleProduct._id);
    expect(afterFirst.stock).toBe(beforeDoc.stock - 1);

    // Replay same idempotencyKey -> must return 200 without second stock deduction
    const replayRes = await request(app)
      .post('/api/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        name: 'Emily Carter',
        email: 'testcustomer@shopez.com',
        mobile: '+91 9845012345',
        address: '18 Rosewood Villa, Banjara Hills',
        pincode: '500034',
        paymentMethod: 'upi',
        idempotencyKey: idemKey,
      });

    expect(replayRes.status).toBe(200);
    expect(replayRes.body.duplicatePrevented).toBe(true);

    const afterReplay = await Product.findById(goldBangleProduct._id);
    expect(afterReplay.stock).toBe(beforeDoc.stock - 1);
  });

  it('keeps COD orders as cod_pending (never falsely marked paid)', async () => {
    const codRes = await request(app)
      .post('/api/orders/checkout')
      .set('Authorization', `Bearer ${customerToken}`)
      .send({
        name: 'Test Customer',
        email: 'testcustomer@shopez.com',
        mobile: '+91 9811223344',
        address: '22 MG Road',
        pincode: '560001',
        paymentMethod: 'cod',
        directItem: {
          productId: String(goldBangleProduct._id),
          size: 'S (2.2)',
          quantity: 1,
        },
      });
    expect(codRes.status).toBe(201);
    expect(codRes.body.paymentStatus).toBe('cod_pending');
  });

  it('enforces order data ownership isolation between customers (Negative)', async () => {
    const forbiddenView = await request(app)
      .get(`/api/orders/${placedGroupId}`)
      .set('Authorization', `Bearer ${secondCustomerToken}`);
    expect(forbiddenView.status).toBe(403);

    const forbiddenCancel = await request(app)
      .put(`/api/orders/${placedOrderId}/cancel`)
      .set('Authorization', `Bearer ${secondCustomerToken}`);
    expect(forbiddenCancel.status).toBe(403);
  });
});

describe('5. Admin Analytics, Product CRUD & Order Fulfillment', () => {
  it('returns live MongoDB analytics metrics and sales trends', async () => {
    const res = await request(app)
      .get('/api/admin/analytics')
      .set('Authorization', `Bearer ${adminToken}`);
    expect(res.status).toBe(200);
    expect(res.body.metrics.totalProducts).toBeGreaterThanOrEqual(15);
    expect(res.body.metrics.totalRevenue).toBeGreaterThan(0);
    expect(res.body.salesTrend.length).toBe(7);
  });

  it('creates, updates, and deletes a new product via admin endpoints', async () => {
    const createRes = await request(app)
      .post('/api/admin/products')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        title: 'Zenith Titanium Smart Ring',
        description: 'Ultra-light titanium health tracking ring with 7-day battery endurance.',
        mainImg: 'https://images.unsplash.com/photo-1611591437281-460bfbe1220a?w=800',
        category: 'Electronics',
        subCategory: 'Wearables',
        gender: 'Unisex',
        sizes: ['Size 8', 'Size 10'],
        price: 9999,
        discount: 20,
        stock: 12,
      });
    expect(createRes.status).toBe(201);
    const createdId = createRes.body.product._id;

    const updateRes = await request(app)
      .put(`/api/admin/products/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ discount: 25, stock: 15 });
    expect(updateRes.status).toBe(200);
    expect(updateRes.body.product.sellingPrice).toBe(7499);

    const delRes = await request(app)
      .delete(`/api/admin/products/${createdId}`)
      .set('Authorization', `Bearer ${adminToken}`);
    expect(delRes.status).toBe(200);
  });

  it('updates order status and restores stock upon cancellation', async () => {
    const transitRes = await request(app)
      .put(`/api/admin/orders/${placedOrderId}/status`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({ orderStatus: 'In-transit' });
    expect(transitRes.status).toBe(200);
    expect(transitRes.body.order.orderStatus).toBe('In-transit');

    const beforeCancelProduct = await Product.findById(goldBangleProduct._id);
    const cancelRes = await request(app)
      .put(`/api/orders/${placedOrderId}/cancel`)
      .set('Authorization', `Bearer ${customerToken}`);
    expect(cancelRes.status).toBe(200);
    expect(cancelRes.body.order.orderStatus).toBe('cancelled');
    expect(cancelRes.body.order.paymentStatus).toBe('refunded');

    const afterCancelProduct = await Product.findById(goldBangleProduct._id);
    expect(afterCancelProduct.stock).toBe(beforeCancelProduct.stock + 1);
  });
});
