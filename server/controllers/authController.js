import { User, Orders, Wishlist } from '../models/Schema.js';
import { AppError, asyncHandler } from '../middleware/errorMiddleware.js';
import { signAuthToken } from '../middleware/authMiddleware.js';
import {
  registerSchema,
  loginSchema,
  profileUpdateSchema,
  passwordChangeSchema,
  addressInputSchema,
} from '../validators/schemas.js';

const formatUserPayload = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  usertype: user.usertype,
  mobile: user.mobile || '',
  addresses: user.addresses || [],
  createdAt: user.createdAt,
});

const attachTokenCookie = (res, token) => {
  res.cookie('shopez_token', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  });
};

export const registerUser = asyncHandler(async (req, res) => {
  const parsed = registerSchema.parse(req.body);

  const existing = await User.findOne({ email: parsed.email.toLowerCase() });
  if (existing) {
    throw new AppError('An account with this email address is already registered.', 409);
  }

  const allowDemoAdmin =
    process.env.NODE_ENV !== 'production' &&
    process.env.ALLOW_DEMO_ADMIN_SIGNUP === 'true';

  const effectiveRole =
    parsed.usertype === 'admin' && allowDemoAdmin ? 'admin' : 'customer';

  const user = await User.create({
    username: parsed.username,
    email: parsed.email.toLowerCase(),
    password: parsed.password,
    usertype: effectiveRole,
    mobile: parsed.mobile || '',
  });

  const token = signAuthToken(user);
  attachTokenCookie(res, token);

  res.status(201).json({
    success: true,
    message: 'Registration completed successfully.',
    token,
    user: formatUserPayload(user),
  });
});

export const loginUser = asyncHandler(async (req, res) => {
  const parsed = loginSchema.parse(req.body);

  const user = await User.findOne({ email: parsed.email.toLowerCase() }).select('+password');
  if (!user) {
    throw new AppError('Invalid email address or password.', 401);
  }

  const isMatch = await user.comparePassword(parsed.password);
  if (!isMatch) {
    throw new AppError('Invalid email address or password.', 401);
  }

  const token = signAuthToken(user);
  attachTokenCookie(res, token);

  res.status(200).json({
    success: true,
    message: `Welcome back, ${user.username}!`,
    token,
    user: formatUserPayload(user),
  });
});

export const logoutUser = asyncHandler(async (_req, res) => {
  res.clearCookie('shopez_token');
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
});

export const getCurrentUser = asyncHandler(async (req, res) => {
  const userIdStr = String(req.user._id);
  const [orderCount, wishlistCount] = await Promise.all([
    Orders.countDocuments({ userId: userIdStr }),
    Wishlist.countDocuments({ userId: userIdStr }),
  ]);

  res.status(200).json({
    success: true,
    user: formatUserPayload(req.user),
    stats: {
      orderCount,
      wishlistCount,
    },
  });
});

export const updateProfile = asyncHandler(async (req, res) => {
  const parsed = profileUpdateSchema.parse(req.body);
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found', 404);

  if (parsed.username !== undefined) user.username = parsed.username;
  if (parsed.mobile !== undefined) user.mobile = parsed.mobile;

  await user.save();

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully.',
    user: formatUserPayload(user),
  });
});

export const changePassword = asyncHandler(async (req, res) => {
  const parsed = passwordChangeSchema.parse(req.body);
  const user = await User.findById(req.user._id).select('+password');
  if (!user) throw new AppError('User not found', 404);

  const valid = await user.comparePassword(parsed.currentPassword);
  if (!valid) {
    throw new AppError('Current password is incorrect.', 400);
  }

  user.password = parsed.newPassword;
  await user.save();

  res.status(200).json({
    success: true,
    message: 'Password updated successfully.',
  });
});

export const addAddress = asyncHandler(async (req, res) => {
  const parsed = addressInputSchema.parse(req.body);
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found', 404);

  if (parsed.isDefault || user.addresses.length === 0) {
    user.addresses.forEach((a) => {
      a.isDefault = false;
    });
    parsed.isDefault = true;
  }

  user.addresses.push(parsed);
  await user.save();

  res.status(201).json({
    success: true,
    message: 'Address saved.',
    addresses: user.addresses,
  });
});

export const deleteAddress = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) throw new AppError('User not found', 404);

  const target = user.addresses.id(req.params.addressId);
  if (!target) throw new AppError('Address not found', 404);

  const wasDefault = target.isDefault;
  target.deleteOne();

  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  res.status(200).json({
    success: true,
    message: 'Address removed.',
    addresses: user.addresses,
  });
});
