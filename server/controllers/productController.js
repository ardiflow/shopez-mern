import mongoose from 'mongoose';
import {
  Product,
  Admin,
  Review,
  Orders,
  Coupon,
} from '../models/Schema.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import { computeSellingPrice } from '../utils/pricing.js';
import { reviewInputSchema } from '../validators/schemas.js';
import { INITIAL_ADMIN_CONFIG } from '../utils/seedData.js';

const enrichProduct = (doc) => {
  const obj = doc.toObject ? doc.toObject() : { ...doc };
  obj.sellingPrice = computeSellingPrice(obj.price, obj.discount);
  return obj;
};

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const getStoreConfig = asyncHandler(async (_req, res) => {
  let adminConfig = await Admin.findOne();
  if (!adminConfig) {
    adminConfig = await Admin.create(INITIAL_ADMIN_CONFIG);
  }

  const [categoryCounts, activeCoupons] = await Promise.all([
    Product.aggregate([
      { $match: { isArchived: { $ne: true } } },
      {
        $group: {
          _id: '$category',
          count: { $sum: 1 },
          sampleImg: { $first: '$mainImg' },
        },
      },
      { $sort: { count: -1 } },
    ]),
    Coupon.find({ isActive: true }).select('code description discountPercent minOrderAmount maxDiscount'),
  ]);

  res.status(200).json({
    success: true,
    config: adminConfig,
    categorySummary: categoryCounts.map((c) => ({
      name: c._id,
      count: c.count,
      image: c.sampleImg,
    })),
    coupons: activeCoupons,
  });
});

export const getProducts = asyncHandler(async (req, res) => {
  const {
    search = '',
    category = '',
    subCategory = '',
    gender = '',
    brand = '',
    minPrice,
    maxPrice,
    minRating,
    inStock,
    featured = '',
    sort = 'popular',
    page = '1',
    limit = '12',
  } = req.query;

  const filter = { isArchived: { $ne: true } };

  if (search && String(search).trim()) {
    const safe = escapeRegex(String(search).trim());
    const regex = new RegExp(safe, 'i');
    filter.$or = [
      { title: regex },
      { description: regex },
      { category: regex },
      { subCategory: regex },
      { brand: regex },
      { tags: regex },
    ];
  }

  if (category) {
    const categories = String(category)
      .split(',')
      .map((c) => c.trim())
      .filter(Boolean);
    if (categories.length > 0) {
      filter.category = {
        $in: categories.map((c) => new RegExp(`^${escapeRegex(c)}$`, 'i')),
      };
    }
  }

  if (subCategory) {
    const subs = String(subCategory)
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    if (subs.length > 0) {
      filter.subCategory = {
        $in: subs.map((s) => new RegExp(`^${escapeRegex(s)}$`, 'i')),
      };
    }
  }

  if (gender) {
    const genders = String(gender)
      .split(',')
      .map((g) => g.trim())
      .filter(Boolean);
    if (genders.length > 0) {
      filter.gender = {
        $in: genders.map((g) => new RegExp(`^${escapeRegex(g)}$`, 'i')),
      };
    }
  }

  if (brand) {
    filter.brand = new RegExp(`^${escapeRegex(String(brand).trim())}$`, 'i');
  }

  if (minRating && !Number.isNaN(Number(minRating))) {
    filter.rating = { $gte: Number(minRating) };
  }

  if (inStock === 'true') {
    filter.stock = { $gt: 0 };
  }

  if (featured === 'trending') filter.isTrending = true;
  if (featured === 'recommended') filter.isRecommended = true;
  if (featured === 'new') filter.isNewArrival = true;

  const rawDocs = await Product.find(filter);
  let enriched = rawDocs.map(enrichProduct);

  if (minPrice !== undefined && minPrice !== '' && !Number.isNaN(Number(minPrice))) {
    const min = Number(minPrice);
    enriched = enriched.filter((p) => p.sellingPrice >= min);
  }

  if (maxPrice !== undefined && maxPrice !== '' && !Number.isNaN(Number(maxPrice))) {
    const max = Number(maxPrice);
    enriched = enriched.filter((p) => p.sellingPrice <= max);
  }

  // Sort
  switch (sort) {
    case 'price_asc':
      enriched.sort((a, b) => a.sellingPrice - b.sellingPrice);
      break;
    case 'price_desc':
      enriched.sort((a, b) => b.sellingPrice - a.sellingPrice);
      break;
    case 'discount':
      enriched.sort((a, b) => (b.discount || 0) - (a.discount || 0));
      break;
    case 'rating':
      enriched.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      break;
    case 'newest':
      enriched.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      break;
    case 'popular':
    default:
      enriched.sort((a, b) => (b.soldCount || 0) - (a.soldCount || 0));
      break;
  }

  const pageNum = Math.max(1, parseInt(page, 10) || 1);
  const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 12));
  const total = enriched.length;
  const pages = Math.max(1, Math.ceil(total / limitNum));
  const start = (pageNum - 1) * limitNum;
  const paginated = enriched.slice(start, start + limitNum);

  // Build facets from all active catalog products for sidebar UI
  const allActive = await Product.find({ isArchived: { $ne: true } }).select(
    'category subCategory brand price discount'
  );
  const categoriesSet = new Set();
  const subCategoriesSet = new Set();
  const brandsSet = new Set();
  let minCatalogPrice = Infinity;
  let maxCatalogPrice = 0;

  allActive.forEach((p) => {
    if (p.category) categoriesSet.add(p.category);
    if (p.subCategory) subCategoriesSet.add(p.subCategory);
    if (p.brand) brandsSet.add(p.brand);
    const sp = computeSellingPrice(p.price, p.discount);
    if (sp < minCatalogPrice) minCatalogPrice = sp;
    if (sp > maxCatalogPrice) maxCatalogPrice = sp;
  });

  res.status(200).json({
    success: true,
    products: paginated,
    pagination: {
      total,
      page: pageNum,
      pages,
      limit: limitNum,
    },
    facets: {
      categories: Array.from(categoriesSet).sort(),
      subCategories: Array.from(subCategoriesSet).sort(),
      brands: Array.from(brandsSet).sort(),
      priceBounds: {
        min: minCatalogPrice === Infinity ? 0 : minCatalogPrice,
        max: maxCatalogPrice || 100000,
      },
    },
  });
});

export const getSearchSuggestions = asyncHandler(async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (q.length < 2) {
    return res.status(200).json({ success: true, products: [], categories: [] });
  }

  const safe = escapeRegex(q);
  const regex = new RegExp(safe, 'i');

  const matches = await Product.find({
    isArchived: { $ne: true },
    $or: [{ title: regex }, { category: regex }, { subCategory: regex }, { brand: regex }, { tags: regex }],
  })
    .limit(6)
    .select('title mainImg category subCategory price discount rating');

  const matchedCategories = Array.from(
    new Set(matches.map((m) => m.category).filter(Boolean))
  );

  return res.status(200).json({
    success: true,
    products: matches.map(enrichProduct),
    categories: matchedCategories,
  });
});

export const getRecommendedProducts = asyncHandler(async (req, res) => {
  const preferredCategories = new Set();
  const limitNum = Math.min(12, Math.max(4, parseInt(req.query.limit || '6', 10)));

  if (req.query.category) {
    preferredCategories.add(String(req.query.category));
  }

  if (req.user) {
    const recentOrders = await Orders.find({ userId: String(req.user._id) })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('productId', 'category');

    recentOrders.forEach((o) => {
      if (o.productId?.category) preferredCategories.add(o.productId.category);
    });
  }

  let docs = [];
  if (preferredCategories.size > 0) {
    docs = await Product.find({
      isArchived: { $ne: true },
      category: { $in: Array.from(preferredCategories) },
    })
      .sort({ isRecommended: -1, rating: -1, soldCount: -1 })
      .limit(limitNum);
  }

  if (docs.length < limitNum) {
    const excludeIds = docs.map((d) => d._id);
    const filler = await Product.find({
      isArchived: { $ne: true },
      _id: { $nin: excludeIds },
      $or: [{ isRecommended: true }, { isTrending: true }],
    })
      .sort({ isRecommended: -1, rating: -1 })
      .limit(limitNum - docs.length);
    docs = [...docs, ...filler];
  }

  res.status(200).json({
    success: true,
    products: docs.map(enrichProduct),
  });
});

export const getProductById = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid product ID format', 400);
  }

  const product = await Product.findById(req.params.id);
  if (!product || product.isArchived) {
    throw new AppError('Product not found', 404);
  }

  const [reviews, relatedDocs] = await Promise.all([
    Review.find({ productId: product._id }).sort({ createdAt: -1 }),
    Product.find({
      _id: { $ne: product._id },
      isArchived: { $ne: true },
      $or: [{ subCategory: product.subCategory || '__none__' }, { category: product.category }],
    })
      .sort({ isRecommended: -1, rating: -1 })
      .limit(4),
  ]);

  res.status(200).json({
    success: true,
    product: enrichProduct(product),
    reviews,
    relatedProducts: relatedDocs.map(enrichProduct),
  });
});

export const addOrUpdateReview = asyncHandler(async (req, res) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
    throw new AppError('Invalid product ID format', 400);
  }

  const parsed = reviewInputSchema.parse(req.body);
  const product = await Product.findById(req.params.id);
  if (!product || product.isArchived) {
    throw new AppError('Product not found', 404);
  }

  const hasPurchased = await Orders.exists({
    userId: String(req.user._id),
    productId: product._id,
    orderStatus: { $ne: 'cancelled' },
  });

  const review = await Review.findOneAndUpdate(
    { productId: product._id, userId: req.user._id },
    {
      productId: product._id,
      userId: req.user._id,
      username: req.user.username,
      rating: parsed.rating,
      title: parsed.title || '',
      comment: parsed.comment,
      isVerifiedPurchase: Boolean(hasPurchased),
      isDemoData: false,
    },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );

  const allReviews = await Review.find({ productId: product._id });
  const avgRating =
    allReviews.reduce((acc, r) => acc + r.rating, 0) / Math.max(1, allReviews.length);

  product.rating = Number(avgRating.toFixed(1));
  product.numReviews = allReviews.length;
  await product.save();

  res.status(201).json({
    success: true,
    message: 'Your review has been saved.',
    review,
    rating: product.rating,
    numReviews: product.numReviews,
  });
});
