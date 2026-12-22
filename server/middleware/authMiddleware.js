import jwt from 'jsonwebtoken';
import { User } from '../models/Schema.js';
import { AppError, asyncHandler } from './errorMiddleware.js';

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    if (process.env.NODE_ENV === 'test') {
      return 'shopez_test_jwt_secret_key_for_automated_suite';
    }
    throw new AppError('Server configuration error: JWT_SECRET is missing', 500);
  }
  return secret;
};

export const signAuthToken = (user) => {
  return jwt.sign(
    {
      id: String(user._id),
      usertype: user.usertype,
      email: user.email,
    },
    getJwtSecret(),
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
};

const extractToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  if (req.cookies && req.cookies.shopez_token) {
    return req.cookies.shopez_token;
  }
  return null;
};

export const protect = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) {
    throw new AppError('Authentication required. Please sign in to continue.', 401);
  }

  const decoded = jwt.verify(token, getJwtSecret());
  const user = await User.findById(decoded.id).select('-password');
  if (!user) {
    throw new AppError('Account associated with this token no longer exists.', 401);
  }

  req.user = user;
  next();
});

export const optionalAuth = asyncHandler(async (req, _res, next) => {
  const token = extractToken(req);
  if (!token) return next();
  try {
    const decoded = jwt.verify(token, getJwtSecret());
    const user = await User.findById(decoded.id).select('-password');
    if (user) req.user = user;
  } catch {
    // Ignore expired optional token on public browsing endpoints
  }
  return next();
});

export const adminOnly = (req, _res, next) => {
  if (!req.user || req.user.usertype !== 'admin') {
    return next(new AppError('Access denied. Administrator privileges required.', 403));
  }
  return next();
};
