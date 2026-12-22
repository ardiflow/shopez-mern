import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const addressSubSchema = new mongoose.Schema(
  {
    label: { type: String, default: 'Home', trim: true },
    fullName: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, default: '', trim: true },
    state: { type: String, default: '', trim: true },
    pincode: { type: String, required: true, trim: true },
    isDefault: { type: Boolean, default: false },
  },
  { _id: true }
);

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      index: true,
    },
    password: { type: String, required: true, minlength: 6, select: false },
    usertype: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
      index: true,
    },
    mobile: { type: String, default: '', trim: true },
    addresses: { type: [addressSubSchema], default: [] },
  },
  { timestamps: true }
);

userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  return next();
});

userSchema.methods.comparePassword = async function comparePassword(candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const adminSchema = new mongoose.Schema(
  {
    banner: { type: String, default: '' },
    banners: {
      type: [
        {
          id: { type: String },
          badge: { type: String },
          title: { type: String },
          highlight: { type: String },
          subtitle: { type: String },
          discountLabel: { type: String },
          ctaText: { type: String },
          ctaLink: { type: String },
          image: { type: String },
        },
      ],
      default: [],
    },
    categories: {
      type: [String],
      default: [
        'Fashion',
        'Accessories',
        'Mobiles',
        'Electronics',
        'Sports-Equipment',
        'Groceries',
        'Home & Living',
        'Beauty',
      ],
    },
    announcement: {
      type: String,
      default: 'Free Shipping on Orders Above ₹999 | Special Offer: Flat 20% OFF — Use Code: SHOPEZ20',
    },
  },
  { timestamps: true }
);

const productSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, index: true },
    description: { type: String, required: true, trim: true },
    mainImg: { type: String, required: true, trim: true },
    carousel: { type: [String], default: [] },
    sizes: { type: [String], default: [] },
    category: { type: String, required: true, trim: true, index: true },
    subCategory: { type: String, default: '', trim: true, index: true },
    brand: { type: String, default: 'ShopEZ Curated', trim: true },
    gender: {
      type: String,
      enum: ['Men', 'Women', 'Unisex'],
      default: 'Unisex',
      index: true,
    },
    price: { type: Number, required: true, min: 1, index: true },
    discount: { type: Number, default: 0, min: 0, max: 90, index: true },
    stock: { type: Number, default: 25, min: 0 },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    numReviews: { type: Number, default: 0, min: 0 },
    soldCount: { type: Number, default: 0, min: 0 },
    isTrending: { type: Boolean, default: false, index: true },
    isRecommended: { type: Boolean, default: false, index: true },
    isNewArrival: { type: Boolean, default: false },
    isArchived: { type: Boolean, default: false, index: true },
    specifications: {
      type: [{ key: { type: String }, value: { type: String } }],
      default: [],
    },
    tags: { type: [String], default: [] },
  },
  { timestamps: true }
);

productSchema.index({ title: 'text', description: 'text', category: 'text', subCategory: 'text', brand: 'text' });

const orderSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'products', index: true },
    checkoutGroupId: { type: String, index: true },
    idempotencyKey: { type: String, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    mobile: { type: String, required: true, trim: true },
    address: { type: String, required: true, trim: true },
    city: { type: String, default: '', trim: true },
    pincode: { type: String, required: true, trim: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    mainImg: { type: String, required: true },
    size: { type: String, default: 'Standard' },
    quantity: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 90 },
    finalUnitPrice: { type: Number, required: true, min: 0 },
    couponCode: { type: String, default: '' },
    couponDiscount: { type: Number, default: 0, min: 0 },
    shippingFee: { type: Number, default: 0, min: 0 },
    totalAmount: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ['upi', 'card', 'netbanking', 'cod'],
      default: 'upi',
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'cod_pending', 'refunded', 'failed'],
      default: 'pending',
    },
    transactionId: { type: String, default: '' },
    specialInstructions: { type: String, default: '', maxlength: 400 },
    isGift: { type: Boolean, default: false },
    orderDate: { type: String, required: true },
    deliveryDate: { type: String, default: '' },
    orderStatus: {
      type: String,
      enum: ['order placed', 'processing', 'In-transit', 'delivered', 'cancelled'],
      default: 'order placed',
      index: true,
    },
  },
  { timestamps: true }
);

const cartSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'products', required: true },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    mainImg: { type: String, required: true },
    size: { type: String, default: 'Standard' },
    quantity: { type: Number, required: true, min: 1, default: 1 },
    price: { type: Number, required: true, min: 0 },
    discount: { type: Number, default: 0, min: 0, max: 90 },
  },
  { timestamps: true }
);

cartSchema.index({ userId: 1, productId: 1, size: 1 }, { unique: true });

const reviewSchema = new mongoose.Schema(
  {
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'products', required: true, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    username: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    title: { type: String, default: '', trim: true, maxlength: 120 },
    comment: { type: String, required: true, trim: true, maxlength: 1000 },
    isVerifiedPurchase: { type: Boolean, default: false },
    isDemoData: { type: Boolean, default: false },
  },
  { timestamps: true }
);

reviewSchema.index({ productId: 1, userId: 1 }, { unique: true });

const wishlistSchema = new mongoose.Schema(
  {
    userId: { type: String, required: true, index: true },
    productId: { type: mongoose.Schema.Types.ObjectId, ref: 'products', required: true },
  },
  { timestamps: true }
);

wishlistSchema.index({ userId: 1, productId: 1 }, { unique: true });

const couponSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    description: { type: String, required: true },
    discountPercent: { type: Number, required: true, min: 1, max: 80 },
    maxDiscount: { type: Number, default: 1500, min: 0 },
    minOrderAmount: { type: Number, default: 499, min: 0 },
    isActive: { type: Boolean, default: true },
    expiresAt: { type: Date, default: () => new Date('2028-12-31T23:59:59Z') },
  },
  { timestamps: true }
);

export const User = mongoose.models.users || mongoose.model('users', userSchema);
export const Admin = mongoose.models.admin || mongoose.model('admin', adminSchema);
export const Product = mongoose.models.products || mongoose.model('products', productSchema);
export const Orders = mongoose.models.orders || mongoose.model('orders', orderSchema);
export const Cart = mongoose.models.cart || mongoose.model('cart', cartSchema);
export const Review = mongoose.models.reviews || mongoose.model('reviews', reviewSchema);
export const Wishlist = mongoose.models.wishlists || mongoose.model('wishlists', wishlistSchema);
export const Coupon = mongoose.models.coupons || mongoose.model('coupons', couponSchema);
