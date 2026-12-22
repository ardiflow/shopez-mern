import mongoose from 'mongoose';
import {
  User,
  Admin,
  Product,
  Orders,
  Coupon,
} from '../models/Schema.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import { computeSellingPrice } from '../utils/pricing.js';
import {
  productInputSchema,
  orderStatusUpdateSchema,
  adminConfigUpdateSchema,
  couponInputSchema,
} from '../validators/schemas.js';
import { INITIAL_ADMIN_CONFIG } from '../utils/seedData.js';

export const getDashboardAnalytics = asyncHandler(async (_req, res) => {
  const [
    totalUsers,
    totalCustomers,
    totalProducts,
    allOrders,
    lowStockDocs,
    categoryStats,
    recentOrders,
    adminConfig,
  ] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ usertype: 'customer' }),
    Product.countDocuments({ isArchived: { $ne: true } }),
    Orders.find().select('totalAmount orderStatus orderDate quantity createdAt title price finalUnitPrice'),
    Product.find({ isArchived: { $ne: true }, stock: { $lte: 5 } })
      .sort({ stock: 1 })
      .limit(8)
      .select('title mainImg category stock price discount'),
    Product.aggregate([
      { $match: { isArchived: { $ne: true } } },
      {
        $group: {
          _id: '$category',
          productCount: { $sum: 1 },
          totalStock: { $sum: '$stock' },
          totalUnitsSold: { $sum: '$soldCount' },
        },
      },
      { $sort: { totalUnitsSold: -1 } },
    ]),
    Orders.find().sort({ createdAt: -1 }).limit(8),
    Admin.findOne(),
  ]);

  let totalRevenue = 0;
  let activeOrdersCount = 0;
  let deliveredOrdersCount = 0;
  let cancelledOrdersCount = 0;

  const statusBreakdownMap = {
    'order placed': 0,
    processing: 0,
    'In-transit': 0,
    delivered: 0,
    cancelled: 0,
  };

  // Build 7-day real sales trend window
  const last7DaysMap = new Map();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const iso = d.toISOString().split('T')[0];
    const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    last7DaysMap.set(iso, { date: iso, label, revenue: 0, orders: 0 });
  }

  for (const order of allOrders) {
    statusBreakdownMap[order.orderStatus] = (statusBreakdownMap[order.orderStatus] || 0) + 1;

    if (order.orderStatus === 'cancelled') {
      cancelledOrdersCount += 1;
      continue;
    }

    const orderRev = Number(order.totalAmount) || 0;
    totalRevenue += orderRev;

    if (order.orderStatus === 'delivered') {
      deliveredOrdersCount += 1;
    } else {
      activeOrdersCount += 1;
    }

    const dayKey =
      order.orderDate ||
      (order.createdAt ? new Date(order.createdAt).toISOString().split('T')[0] : '');

    if (last7DaysMap.has(dayKey)) {
      const bucket = last7DaysMap.get(dayKey);
      bucket.revenue += orderRev;
      bucket.orders += 1;
    }
  }

  res.status(200).json({
    success: true,
    metrics: {
      totalRevenue,
      totalOrders: allOrders.length,
      activeOrders: activeOrdersCount,
      deliveredOrders: deliveredOrdersCount,
      cancelledOrders: cancelledOrdersCount,
      totalUsers,
      totalCustomers,
      totalProducts,
      lowStockCount: lowStockDocs.length,
    },
    salesTrend: Array.from(last7DaysMap.values()),
    categoryDistribution: categoryStats.map((c) => ({
      category: c._id,
      products: c.productCount,
      stock: c.totalStock,
      sold: c.totalUnitsSold,
    })),
    orderStatusBreakdown: Object.entries(statusBreakdownMap).map(([status, count]) => ({
      status,
      count,
    })),
    lowStockProducts: lowStockDocs.map((p) => ({
      ...p.toObject(),
      sellingPrice: computeSellingPrice(p.price, p.discount),
    })),
    recentOrders,
    storeConfig: adminConfig || INITIAL_ADMIN_CONFIG,
  });
});

export const updateStoreConfig = asyncHandler(async (req, res) => {
  const parsed = adminConfigUpdateSchema.parse(req.body);

  let adminConfig = await Admin.findOne();
  if (!adminConfig) {
    adminConfig = new Admin(INITIAL_ADMIN_CONFIG);
  }

  if (parsed.banner !== undefined) {
    adminConfig.banner = parsed.banner;
    if (adminConfig.banners && adminConfig.banners.length > 0 && parsed.banner.trim()) {
      adminConfig.banners[0].image = parsed.banner.trim();
    }
  }
  if (parsed.announcement !== undefined) {
    adminConfig.announcement = parsed.announcement;
  }
  if (parsed.categories !== undefined && parsed.categories.length > 0) {
    adminConfig.categories = Array.from(new Set(parsed.categories.map((c) => c.trim())));
  }
  if (parsed.banners !== undefined) {
    adminConfig.banners = parsed.banners;
    if (parsed.banners[0]?.image) {
      adminConfig.banner = parsed.banners[0].image;
    }
  }

  await adminConfig.save();

  res.status(200).json({
    success: true,
    message: 'Storefront banner and categories updated.',
    config: adminConfig,
  });
});

export const adminGetAllProducts = asyncHandler(async (req, res) => {
  const { search = '', category = '', gender = '', includeArchived = 'false' } = req.query;
  const filter = {};
  if (includeArchived !== 'true') {
    filter.isArchived = { $ne: true };
  }
  if (category) {
    filter.category = category;
  }
  if (gender) {
    filter.gender = gender;
  }
  if (search && String(search).trim()) {
    const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [{ title: regex }, { brand: regex }, { category: regex }, { subCategory: regex }];
  }

  const docs = await Product.find(filter).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    products: docs.map((d) => ({
      ...d.toObject(),
      sellingPrice: computeSellingPrice(d.price, d.discount),
    })),
  });
});

export const adminCreateProduct = asyncHandler(async (req, res) => {
  const parsed = productInputSchema.parse(req.body);
  const cleanCarousel = (parsed.carousel || []).map((u) => u.trim()).filter(Boolean);
  if (cleanCarousel.length === 0) {
    cleanCarousel.push(parsed.mainImg);
  }

  const product = await Product.create({
    ...parsed,
    carousel: cleanCarousel,
    sizes: parsed.sizes && parsed.sizes.length > 0 ? parsed.sizes : ['Standard'],
  });

  // Ensure new category is registered in Admin.categories
  const adminDoc = await Admin.findOne();
  if (adminDoc && !adminDoc.categories.includes(product.category)) {
    adminDoc.categories.push(product.category);
    await adminDoc.save();
  }

  res.status(201).json({
    success: true,
    message: 'Product added to catalog.',
    product: {
      ...product.toObject(),
      sellingPrice: computeSellingPrice(product.price, product.discount),
    },
  });
});

export const adminUpdateProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid product ID format', 400);
  }

  const parsed = productInputSchema.partial().parse(req.body);
  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  Object.assign(product, parsed);
  if (parsed.carousel) {
    const cleanCarousel = parsed.carousel.map((u) => u.trim()).filter(Boolean);
    product.carousel = cleanCarousel.length > 0 ? cleanCarousel : [product.mainImg];
  }

  await product.save();

  res.status(200).json({
    success: true,
    message: 'Product updated successfully.',
    product: {
      ...product.toObject(),
      sellingPrice: computeSellingPrice(product.price, product.discount),
    },
  });
});

export const adminDeleteProduct = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid product ID format', 400);
  }

  const product = await Product.findById(req.params.id);
  if (!product) {
    throw new AppError('Product not found.', 404);
  }

  // Check if referenced by existing orders — archive to preserve historical order integrity
  const hasOrderHistory = await Orders.exists({ productId: product._id });
  if (hasOrderHistory) {
    product.isArchived = true;
    product.stock = 0;
    await product.save();
    return res.status(200).json({
      success: true,
      archived: true,
      message: 'Product has historical orders and was safely archived from the storefront.',
    });
  }

  await product.deleteOne();
  return res.status(200).json({
    success: true,
    archived: false,
    message: 'Product deleted permanently.',
  });
});

export const adminGetAllOrders = asyncHandler(async (req, res) => {
  const { status = '', search = '' } = req.query;
  const filter = {};
  if (status && status !== 'all') {
    filter.orderStatus = status;
  }
  if (search && String(search).trim()) {
    const regex = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    filter.$or = [
      { title: regex },
      { name: regex },
      { email: regex },
      { checkoutGroupId: regex },
      { pincode: regex },
    ];
  }

  const orders = await Orders.find(filter).sort({ createdAt: -1 });
  res.status(200).json({
    success: true,
    orders,
  });
});

export const adminUpdateOrderStatus = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid order ID format', 400);
  }

  const parsed = orderStatusUpdateSchema.parse(req.body);
  const order = await Orders.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const previousStatus = order.orderStatus;
  if (previousStatus === 'cancelled' && parsed.orderStatus !== 'cancelled') {
    throw new AppError('A cancelled order cannot be reopened.', 400);
  }

  order.orderStatus = parsed.orderStatus;
  if (parsed.deliveryDate) {
    order.deliveryDate = parsed.deliveryDate;
  }

  // Automatic payment & inventory integrity adjustments
  if (parsed.orderStatus === 'delivered' && order.paymentMethod === 'cod') {
    order.paymentStatus = 'paid';
    order.deliveryDate = parsed.deliveryDate || new Date().toISOString().split('T')[0];
  }

  if (parsed.orderStatus === 'cancelled' && previousStatus !== 'cancelled') {
    if (order.paymentStatus === 'paid') {
      order.paymentStatus = 'refunded';
    }
    if (order.productId) {
      await Product.findByIdAndUpdate(order.productId, {
        $inc: { stock: order.quantity },
      });
    }
  }

  await order.save();

  res.status(200).json({
    success: true,
    message: `Order status updated to "${order.orderStatus}".`,
    order,
  });
});

export const adminGetUsers = asyncHandler(async (_req, res) => {
  const users = await User.find().select('-password').sort({ createdAt: -1 });
  const orderAgg = await Orders.aggregate([
    { $match: { orderStatus: { $ne: 'cancelled' } } },
    {
      $group: {
        _id: '$userId',
        orderCount: { $sum: 1 },
        totalSpent: { $sum: '$totalAmount' },
      },
    },
  ]);

  const statsMap = new Map(orderAgg.map((a) => [String(a._id), a]));

  res.status(200).json({
    success: true,
    users: users.map((u) => {
      const st = statsMap.get(String(u._id));
      return {
        ...u.toObject(),
        orderCount: st?.orderCount || 0,
        totalSpent: st?.totalSpent || 0,
      };
    }),
  });
});

export const adminGetCoupons = asyncHandler(async (_req, res) => {
  const coupons = await Coupon.find().sort({ createdAt: -1 });
  res.status(200).json({ success: true, coupons });
});

export const adminCreateCoupon = asyncHandler(async (req, res) => {
  const parsed = couponInputSchema.parse(req.body);
  const code = parsed.code.trim().toUpperCase();
  const exists = await Coupon.findOne({ code });
  if (exists) {
    throw new AppError(`Coupon code ${code} already exists.`, 409);
  }

  const coupon = await Coupon.create({
    ...parsed,
    code,
  });

  res.status(201).json({
    success: true,
    message: `Coupon ${coupon.code} created.`,
    coupon,
  });
});

export const adminToggleCoupon = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid coupon ID', 400);
  }
  const coupon = await Coupon.findById(req.params.id);
  if (!coupon) throw new AppError('Coupon not found', 404);

  coupon.isActive = !coupon.isActive;
  await coupon.save();

  res.status(200).json({
    success: true,
    message: `Coupon ${coupon.code} ${coupon.isActive ? 'activated' : 'paused'}.`,
    coupon,
  });
});
