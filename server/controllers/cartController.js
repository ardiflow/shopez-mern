import mongoose from 'mongoose';
import { Cart, Product, Coupon } from '../models/Schema.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import { computeCartTotals } from '../utils/pricing.js';
import { cartAddSchema, cartQuantitySchema } from '../validators/schemas.js';

const buildCartPayload = async (userIdStr, couponCode = '') => {
  const cartDocs = await Cart.find({ userId: userIdStr }).sort({ createdAt: -1 });
  const productIds = cartDocs.map((c) => c.productId);
  const products = await Product.find({ _id: { $in: productIds } });
  const productMap = new Map(products.map((p) => [String(p._id), p]));

  const hydratedItems = [];
  for (const item of cartDocs) {
    const liveProduct = productMap.get(String(item.productId));
    if (!liveProduct || liveProduct.isArchived) {
      continue;
    }
    hydratedItems.push({
      _id: item._id,
      productId: liveProduct._id,
      title: liveProduct.title,
      description: liveProduct.description,
      mainImg: liveProduct.mainImg,
      category: liveProduct.category,
      size: item.size,
      quantity: item.quantity,
      price: liveProduct.price,
      discount: liveProduct.discount,
      availableStock: liveProduct.stock,
      inStock: liveProduct.stock >= item.quantity,
    });
  }

  let couponDoc = null;
  if (couponCode && String(couponCode).trim()) {
    couponDoc = await Coupon.findOne({
      code: String(couponCode).trim().toUpperCase(),
      isActive: true,
    });
  }

  const summary = computeCartTotals(hydratedItems, couponDoc);

  return {
    items: summary.lineItems,
    summary: {
      totalQuantity: summary.totalQuantity,
      totalMrp: summary.totalMrp,
      discountOnMrp: summary.discountOnMrp,
      subtotalAfterMrpDiscount: summary.subtotalAfterMrpDiscount,
      couponDiscount: summary.couponDiscount,
      appliedCoupon: summary.appliedCoupon,
      deliveryCharges: summary.deliveryCharges,
      freeShippingThreshold: summary.freeShippingThreshold,
      amountForFreeShipping: summary.amountForFreeShipping,
      finalPrice: summary.finalPrice,
    },
  };
};

export const getCart = asyncHandler(async (req, res) => {
  const payload = await buildCartPayload(String(req.user._id), req.query.coupon || '');
  res.status(200).json({
    success: true,
    ...payload,
  });
});

export const addToCart = asyncHandler(async (req, res) => {
  const parsed = cartAddSchema.parse(req.body);
  const product = await Product.findById(parsed.productId);

  if (!product || product.isArchived) {
    throw new AppError('Produk tidak ditemukan atau sedang tidak tersedia.', 404);
  }

  if (product.stock <= 0) {
    throw new AppError('Stok produk ini sedang habis.', 400);
  }

  const selectedSize =
    product.sizes && product.sizes.length > 0
      ? product.sizes.includes(parsed.size)
        ? parsed.size
        : product.sizes[0]
      : 'Standard';

  if (
    product.sizes &&
    product.sizes.length > 0 &&
    parsed.size !== 'Standard' &&
    !product.sizes.includes(parsed.size)
  ) {
    throw new AppError(`Selected variant "${parsed.size}" is not available for this item.`, 400);
  }

  const userIdStr = String(req.user._id);
  const existing = await Cart.findOne({
    userId: userIdStr,
    productId: product._id,
    size: selectedSize,
  });

  const nextQty = (existing ? existing.quantity : 0) + parsed.quantity;
  if (nextQty > product.stock) {
    throw new AppError(
      `Stok tersisa hanya ${product.stock} unit.`,
      400
    );
  }

  if (existing) {
    existing.quantity = nextQty;
    existing.price = product.price;
    existing.discount = product.discount;
    existing.title = product.title;
    existing.mainImg = product.mainImg;
    await existing.save();
  } else {
    await Cart.create({
      userId: userIdStr,
      productId: product._id,
      title: product.title,
      description: product.description,
      mainImg: product.mainImg,
      size: selectedSize,
      quantity: parsed.quantity,
      price: product.price,
      discount: product.discount,
    });
  }

  const payload = await buildCartPayload(userIdStr);
  res.status(200).json({
    success: true,
    message: 'Berhasil ditambahkan ke keranjang.',
    ...payload,
  });
});

export const updateCartItemQuantity = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.itemId)) {
    throw new AppError('Invalid cart item ID', 400);
  }

  const parsed = cartQuantitySchema.parse(req.body);
  const userIdStr = String(req.user._id);

  const cartItem = await Cart.findOne({
    _id: req.params.itemId,
    userId: userIdStr,
  });

  if (!cartItem) {
    throw new AppError('Cart item not found.', 404);
  }

  const product = await Product.findById(cartItem.productId);
  if (!product || product.isArchived) {
    await cartItem.deleteOne();
    throw new AppError('This product is no longer available and was removed from your cart.', 400);
  }

  if (parsed.quantity > product.stock) {
    throw new AppError(`Only ${product.stock} unit(s) available in stock.`, 400);
  }

  cartItem.quantity = parsed.quantity;
  cartItem.price = product.price;
  cartItem.discount = product.discount;
  await cartItem.save();

  const payload = await buildCartPayload(userIdStr);
  res.status(200).json({
    success: true,
    message: 'Cart quantity updated.',
    ...payload,
  });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.itemId)) {
    throw new AppError('Invalid cart item ID', 400);
  }

  const userIdStr = String(req.user._id);
  const deleted = await Cart.findOneAndDelete({
    _id: req.params.itemId,
    userId: userIdStr,
  });

  if (!deleted) {
    throw new AppError('Cart item not found.', 404);
  }

  const payload = await buildCartPayload(userIdStr);
  res.status(200).json({
    success: true,
    message: 'Item removed from cart.',
    ...payload,
  });
});

export const clearCart = asyncHandler(async (req, res) => {
  const userIdStr = String(req.user._id);
  await Cart.deleteMany({ userId: userIdStr });
  const payload = await buildCartPayload(userIdStr);
  res.status(200).json({
    success: true,
    message: 'Cart cleared.',
    ...payload,
  });
});

export const validateCouponCode = asyncHandler(async (req, res) => {
  const code = String(req.body.code || '').trim().toUpperCase();
  if (!code) {
    throw new AppError('Masukkan kode promo terlebih dahulu.', 400);
  }

  const coupon = await Coupon.findOne({ code, isActive: true });
  if (!coupon || new Date(coupon.expiresAt) <= new Date()) {
    throw new AppError('Kode promo tidak valid atau sudah kedaluwarsa.', 400);
  }

  const formatRp = (n) => `Rp ${Math.round(Number(n) || 0).toLocaleString('id-ID')}`;

  // Optional direct subtotal preview (used when buying via "Shop Now")
  if (req.body.subtotal !== undefined) {
    const subtotal = Number(req.body.subtotal) || 0;
    if (subtotal < coupon.minOrderAmount) {
      throw new AppError(
        `Kupon ${coupon.code} berlaku untuk minimal belanja ${formatRp(coupon.minOrderAmount)}.`,
        400
      );
    }
    const rawDiscount = Math.round((subtotal * coupon.discountPercent) / 100);
    const couponDiscount = coupon.maxDiscount
      ? Math.min(rawDiscount, coupon.maxDiscount)
      : rawDiscount;

    return res.status(200).json({
      success: true,
      message: `Kode promo ${coupon.code} berhasil diterapkan!`,
      coupon: {
        code: coupon.code,
        description: coupon.description,
        discountPercent: coupon.discountPercent,
        maxDiscount: coupon.maxDiscount,
        minOrderAmount: coupon.minOrderAmount,
      },
      couponDiscount,
    });
  }

  const payload = await buildCartPayload(String(req.user._id), code);
  if (!payload.summary.appliedCoupon) {
    throw new AppError(
      `Kupon ${coupon.code} membutuhkan minimal subtotal keranjang ${formatRp(coupon.minOrderAmount)}.`,
      400
    );
  }

  return res.status(200).json({
    success: true,
    message: `Kode promo ${coupon.code} berhasil diterapkan! Hemat ${formatRp(payload.summary.couponDiscount)}.`,
    ...payload,
  });
});
