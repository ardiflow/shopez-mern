import { z } from 'zod';

const objectIdRegex = /^[a-fA-F0-9]{24}$/;

export const registerSchema = z.object({
  username: z.string().min(2, 'Username must be at least 2 characters').max(80),
  email: z.string().email('Please provide a valid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters')
    .max(100, 'Password is too long'),
  usertype: z.enum(['customer', 'admin']).optional().default('customer'),
  mobile: z.string().max(20).optional().default(''),
});

export const loginSchema = z.object({
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const profileUpdateSchema = z.object({
  username: z.string().min(2).max(80).optional(),
  mobile: z.string().max(20).optional(),
});

export const passwordChangeSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z.string().min(6, 'New password must be at least 6 characters').max(100),
});

export const addressInputSchema = z.object({
  label: z.string().min(1).max(40).default('Home'),
  fullName: z.string().min(2, 'Recipient name is required').max(80),
  mobile: z.string().min(7, 'Valid phone number is required').max(20),
  address: z.string().min(5, 'Street address is required').max(240),
  city: z.string().max(80).optional().default(''),
  state: z.string().max(80).optional().default(''),
  pincode: z.string().min(4, 'Valid pincode/postal code is required').max(12),
  isDefault: z.boolean().optional().default(false),
});

export const productInputSchema = z.object({
  title: z.string().min(3, 'Product title must be at least 3 characters').max(160),
  description: z.string().min(10, 'Product description must be at least 10 characters').max(2500),
  mainImg: z.string().min(5, 'Thumbnail image URL is required'),
  carousel: z.array(z.string()).optional().default([]),
  sizes: z.array(z.string()).optional().default(['Standard']),
  category: z.string().min(2, 'Category is required'),
  subCategory: z.string().optional().default(''),
  brand: z.string().optional().default('ShopEZ Curated'),
  gender: z.enum(['Men', 'Women', 'Unisex']).optional().default('Unisex'),
  price: z.coerce.number().positive('Price (MRP) must be greater than 0'),
  discount: z.coerce.number().min(0).max(90).optional().default(0),
  stock: z.coerce.number().int().min(0).optional().default(20),
  isTrending: z.boolean().optional().default(false),
  isRecommended: z.boolean().optional().default(false),
  isNewArrival: z.boolean().optional().default(false),
  isArchived: z.boolean().optional().default(false),
  specifications: z
    .array(z.object({ key: z.string(), value: z.string() }))
    .optional()
    .default([]),
  tags: z.array(z.string()).optional().default([]),
});

export const cartAddSchema = z.object({
  productId: z.string().regex(objectIdRegex, 'Invalid product ID'),
  size: z.string().min(1).max(40).optional().default('Standard'),
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(20, 'Maximum 20 units per item'),
});

export const cartQuantitySchema = z.object({
  quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1').max(20, 'Maximum 20 units per item'),
});

export const checkoutSchema = z.object({
  name: z.string().min(2, 'Recipient full name is required').max(100),
  email: z.string().email('Valid email address is required'),
  mobile: z.string().min(7, 'Valid mobile number is required').max(20),
  address: z.string().min(5, 'Complete delivery address is required').max(300),
  city: z.string().max(80).optional().default(''),
  pincode: z.string().min(4, 'Valid pincode is required').max(12),
  paymentMethod: z.enum(['upi', 'card', 'netbanking', 'cod']),
  couponCode: z.string().max(30).optional().default(''),
  specialInstructions: z.string().max(400).optional().default(''),
  isGift: z.boolean().optional().default(false),
  idempotencyKey: z.string().max(100).optional(),
  paymentSimulation: z
    .object({
      upiId: z.string().optional(),
      cardLast4: z.string().optional(),
      bankName: z.string().optional(),
      simulateFailure: z.boolean().optional(),
    })
    .optional(),
  directItem: z
    .object({
      productId: z.string().regex(objectIdRegex, 'Invalid direct purchase product ID'),
      size: z.string().min(1).max(40).optional().default('Standard'),
      quantity: z.coerce.number().int().min(1).max(20),
    })
    .optional(),
});

export const orderStatusUpdateSchema = z.object({
  orderStatus: z.enum(['order placed', 'processing', 'In-transit', 'delivered', 'cancelled']),
  deliveryDate: z.string().optional(),
});

export const reviewInputSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().max(120).optional().default(''),
  comment: z.string().min(5, 'Review comment must be at least 5 characters').max(1000),
});

export const adminConfigUpdateSchema = z.object({
  banner: z.string().optional(),
  announcement: z.string().max(240).optional(),
  categories: z.array(z.string().min(2).max(50)).optional(),
  banners: z
    .array(
      z.object({
        id: z.string().optional(),
        badge: z.string().optional(),
        title: z.string(),
        highlight: z.string().optional(),
        subtitle: z.string().optional(),
        discountLabel: z.string().optional(),
        ctaText: z.string().optional(),
        ctaLink: z.string().optional(),
        image: z.string(),
      })
    )
    .optional(),
});

export const couponInputSchema = z.object({
  code: z.string().min(3).max(24),
  description: z.string().min(4).max(160),
  discountPercent: z.coerce.number().min(1).max(80),
  maxDiscount: z.coerce.number().min(0).default(1500),
  minOrderAmount: z.coerce.number().min(0).default(499),
  isActive: z.boolean().optional().default(true),
});
