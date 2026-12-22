import crypto from 'node:crypto';
import mongoose from 'mongoose';
import {
  Orders,
  Cart,
  Product,
  Coupon,
} from '../models/Schema.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import { computeCartTotals } from '../utils/pricing.js';
import { checkoutSchema } from '../validators/schemas.js';

const formatDateIso = (offsetDays = 0) => {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

export const placeOrder = asyncHandler(async (req, res) => {
  const parsed = checkoutSchema.parse(req.body);
  const userIdStr = String(req.user._id);

  // 1. Prevent duplicate order submission using idempotency key
  if (parsed.idempotencyKey) {
    const existingOrders = await Orders.find({
      userId: userIdStr,
      idempotencyKey: parsed.idempotencyKey,
    });
    if (existingOrders.length > 0) {
      return res.status(200).json({
        success: true,
        duplicatePrevented: true,
        message: 'Order already processed.',
        checkoutGroupId: existingOrders[0].checkoutGroupId,
        orders: existingOrders,
      });
    }
  }

  // 2. Gather authoritative items (either "Shop Now" directItem or active Cart)
  let rawLineRequests = [];
  const isDirectBuy = Boolean(parsed.directItem);

  if (isDirectBuy) {
    rawLineRequests = [
      {
        productId: parsed.directItem.productId,
        size: parsed.directItem.size || 'Standard',
        quantity: parsed.directItem.quantity,
      },
    ];
  } else {
    const cartDocs = await Cart.find({ userId: userIdStr });
    if (cartDocs.length === 0) {
      throw new AppError('Your shopping cart is empty.', 400);
    }
    rawLineRequests = cartDocs.map((c) => ({
      productId: String(c.productId),
      size: c.size || 'Standard',
      quantity: c.quantity,
    }));
  }

  // 3. Validate products, variants, and inventory directly against MongoDB
  const productIds = rawLineRequests.map((r) => r.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const verifiedItems = [];
  for (const reqItem of rawLineRequests) {
    const liveProduct = productMap.get(String(reqItem.productId));
    if (!liveProduct || liveProduct.isArchived) {
      throw new AppError('One or more items in your order are no longer available.', 400);
    }
    if (liveProduct.stock < reqItem.quantity) {
      throw new AppError(
        `Insufficient stock for "${liveProduct.title}". Available: ${liveProduct.stock}.`,
        400
      );
    }
    if (
      liveProduct.sizes &&
      liveProduct.sizes.length > 0 &&
      reqItem.size !== 'Standard' &&
      !liveProduct.sizes.includes(reqItem.size)
    ) {
      throw new AppError(
        `Invalid size "${reqItem.size}" selected for "${liveProduct.title}".`,
        400
      );
    }

    verifiedItems.push({
      productId: liveProduct._id,
      title: liveProduct.title,
      description: liveProduct.description,
      mainImg: liveProduct.mainImg,
      size:
        liveProduct.sizes && liveProduct.sizes.length > 0
          ? liveProduct.sizes.includes(reqItem.size)
            ? reqItem.size
            : liveProduct.sizes[0]
          : 'Standard',
      quantity: reqItem.quantity,
      price: liveProduct.price,
      discount: liveProduct.discount,
    });
  }

  // 4. Authoritative server-side pricing & coupon calculation
  let couponDoc = null;
  if (parsed.couponCode && parsed.couponCode.trim()) {
    couponDoc = await Coupon.findOne({
      code: parsed.couponCode.trim().toUpperCase(),
      isActive: true,
    });
    if (!couponDoc || new Date(couponDoc.expiresAt) <= new Date()) {
      throw new AppError('The selected coupon code is invalid or expired.', 400);
    }
  }

  const pricing = computeCartTotals(verifiedItems, couponDoc);
  if (couponDoc && !pricing.appliedCoupon) {
    throw new AppError(
      `Kupon ${couponDoc.code} membutuhkan minimal belanja Rp ${couponDoc.minOrderAmount.toLocaleString('id-ID')}.`,
      400
    );
  }

  // 5. Sandbox payment verification (never mark unpaid or failed transactions as paid)
  if (parsed.paymentSimulation?.simulateFailure) {
    throw new AppError(
      'Pembayaran ditolak oleh penerbit sandbox. Saldo Anda tidak terpotong dan stok tetap aman.',
      402
    );
  }

  const isCod = parsed.paymentMethod === 'cod';
  const paymentStatus = isCod ? 'cod_pending' : 'paid';
  const transactionId = isCod
    ? ''
    : `TXN-SEZ-${Date.now().toString(36).toUpperCase()}-${crypto
        .randomBytes(2)
        .toString('hex')
        .toUpperCase()}`;

  // 6. Atomic inventory decrement with safe rollback on concurrent race condition
  const decremented = [];
  for (const line of pricing.lineItems) {
    const updatedProduct = await Product.findOneAndUpdate(
      { _id: line.productId, stock: { $gte: line.quantity } },
      { $inc: { stock: -line.quantity, soldCount: line.quantity } },
      { new: true }
    );

    if (!updatedProduct) {
      // Rollback any already-decremented items
      for (const prev of decremented) {
        await Product.findByIdAndUpdate(prev.productId, {
          $inc: { stock: prev.quantity, soldCount: -prev.quantity },
        });
      }
      throw new AppError(
        `"${line.title}" just sold out during checkout. Please adjust quantity.`,
        409
      );
    }
    decremented.push({ productId: line.productId, quantity: line.quantity });
  }

  // 7. Create order documents (compatible with ShopEZ PDF Orders schema + grouped receipt)
  const checkoutGroupId = `ORD-${Date.now().toString(36).toUpperCase()}-${crypto
    .randomBytes(2)
    .toString('hex')
    .toUpperCase()}`;
  const orderDate = formatDateIso(0);
  const estimatedDeliveryDate = formatDateIso(4);

  const subtotalBase = Math.max(1, pricing.subtotalAfterMrpDiscount);
  let allocatedCoupon = 0;

  const orderPayloads = pricing.lineItems.map((line, index) => {
    const isLast = index === pricing.lineItems.length - 1;
    const proportionalCoupon = isLast
      ? pricing.couponDiscount - allocatedCoupon
      : Math.round((line.lineSelling / subtotalBase) * pricing.couponDiscount);
    allocatedCoupon += proportionalCoupon;

    const itemShipping = index === 0 ? pricing.deliveryCharges : 0;
    const itemTotal = Math.max(0, line.lineSelling - proportionalCoupon) + itemShipping;

    return {
      userId: userIdStr,
      productId: line.productId,
      checkoutGroupId,
      idempotencyKey: parsed.idempotencyKey || undefined,
      name: parsed.name,
      email: parsed.email,
      mobile: parsed.mobile,
      address: parsed.address,
      city: parsed.city || '',
      pincode: parsed.pincode,
      title: line.title,
      description: line.description,
      mainImg: line.mainImg,
      size: line.size,
      quantity: line.quantity,
      price: line.price,
      discount: line.discount,
      finalUnitPrice: line.unitSellingPrice,
      couponCode: pricing.appliedCoupon?.code || '',
      couponDiscount: Math.max(0, proportionalCoupon),
      shippingFee: itemShipping,
      totalAmount: itemTotal,
      paymentMethod: parsed.paymentMethod,
      paymentStatus,
      transactionId,
      specialInstructions: parsed.specialInstructions || '',
      isGift: Boolean(parsed.isGift),
      orderDate,
      deliveryDate: estimatedDeliveryDate,
      orderStatus: 'order placed',
    };
  });

  const createdOrders = await Orders.insertMany(orderPayloads);

  if (!isDirectBuy) {
    await Cart.deleteMany({ userId: userIdStr });
  }

  res.status(201).json({
    success: true,
    message: 'Pesanan berhasil dibuat!',
    checkoutGroupId,
    paymentGatewayMode: 'ShopEZ Verified Sandbox',
    transactionId,
    paymentStatus,
    summary: {
      totalMrp: pricing.totalMrp,
      discountOnMrp: pricing.discountOnMrp,
      couponDiscount: pricing.couponDiscount,
      deliveryCharges: pricing.deliveryCharges,
      finalPrice: pricing.finalPrice,
      estimatedDeliveryDate,
    },
    orders: createdOrders,
  });
});

export const getMyOrders = asyncHandler(async (req, res) => {
  const userIdStr = String(req.user._id);
  const orders = await Orders.find({ userId: userIdStr }).sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    orders,
  });
});

export const getOrderDetails = asyncHandler(async (req, res) => {
  const identifier = req.params.id;
  const userIdStr = String(req.user._id);
  const isAdmin = req.user.usertype === 'admin';

  let orders = [];
  if (identifier.startsWith('ORD-')) {
    orders = await Orders.find({ checkoutGroupId: identifier }).sort({ createdAt: 1 });
  } else if (mongoose.Types.ObjectId.isValid(identifier)) {
    const single = await Orders.findById(identifier);
    if (single) {
      orders = single.checkoutGroupId
        ? await Orders.find({ checkoutGroupId: single.checkoutGroupId }).sort({ createdAt: 1 })
        : [single];
    }
  }

  if (orders.length === 0) {
    throw new AppError('Order not found.', 404);
  }

  if (!isAdmin && orders[0].userId !== userIdStr) {
    throw new AppError('You do not have permission to view this order.', 403);
  }

  const groupSummary = orders.reduce(
    (acc, o) => {
      acc.totalMrp += o.price * o.quantity;
      acc.subtotalSelling += o.finalUnitPrice * o.quantity;
      acc.couponDiscount += o.couponDiscount || 0;
      acc.shippingFee += o.shippingFee || 0;
      acc.finalPaid += o.totalAmount;
      return acc;
    },
    { totalMrp: 0, subtotalSelling: 0, couponDiscount: 0, shippingFee: 0, finalPaid: 0 }
  );

  res.status(200).json({
    success: true,
    checkoutGroupId: orders[0].checkoutGroupId || String(orders[0]._id),
    orders,
    summary: {
      ...groupSummary,
      discountOnMrp: groupSummary.totalMrp - groupSummary.subtotalSelling,
    },
  });
});

export const cancelUserOrder = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid order ID format', 400);
  }

  const order = await Orders.findById(req.params.id);
  if (!order) {
    throw new AppError('Order not found.', 404);
  }

  const isOwner = order.userId === String(req.user._id);
  const isAdmin = req.user.usertype === 'admin';

  if (!isOwner && !isAdmin) {
    throw new AppError('You are not authorized to cancel this order.', 403);
  }

  if (order.orderStatus === 'cancelled') {
    throw new AppError('This order is already cancelled.', 400);
  }

  if (order.orderStatus === 'delivered') {
    throw new AppError('Delivered orders cannot be cancelled directly.', 400);
  }

  order.orderStatus = 'cancelled';
  if (order.paymentStatus === 'paid') {
    order.paymentStatus = 'refunded';
  }
  await order.save();

  // Atomically restore product stock
  if (order.productId) {
    await Product.findByIdAndUpdate(order.productId, {
      $inc: { stock: order.quantity, soldCount: -Math.min(order.quantity, 1) },
    });
  }

  res.status(200).json({
    success: true,
    message: 'Pesanan dibatalkan dan stok produk telah dikembalikan.',
    order,
  });
});
