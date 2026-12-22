import mongoose from 'mongoose';
import { Wishlist, Product } from '../models/Schema.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import { computeSellingPrice } from '../utils/pricing.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const userIdStr = String(req.user._id);
  const entries = await Wishlist.find({ userId: userIdStr }).sort({ createdAt: -1 });
  const productIds = entries.map((e) => e.productId);
  const products = await Product.find({
    _id: { $in: productIds },
    isArchived: { $ne: true },
  });

  const enriched = products.map((p) => ({
    ...p.toObject(),
    sellingPrice: computeSellingPrice(p.price, p.discount),
  }));

  res.status(200).json({
    success: true,
    items: enriched,
    productIds: enriched.map((p) => String(p._id)),
  });
});

export const toggleWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
    throw new AppError('Valid product ID is required.', 400);
  }

  const product = await Product.findById(productId);
  if (!product || product.isArchived) {
    throw new AppError('Product not found.', 404);
  }

  const userIdStr = String(req.user._id);
  const existing = await Wishlist.findOne({ userId: userIdStr, productId: product._id });

  let added = false;
  if (existing) {
    await existing.deleteOne();
  } else {
    await Wishlist.create({ userId: userIdStr, productId: product._id });
    added = true;
  }

  const allEntries = await Wishlist.find({ userId: userIdStr });

  res.status(200).json({
    success: true,
    added,
    message: added ? 'Saved to your wishlist.' : 'Removed from your wishlist.',
    productIds: allEntries.map((e) => String(e.productId)),
  });
});
