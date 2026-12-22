import { Router } from 'express';
import {
  getCart,
  addToCart,
  updateCartItemQuantity,
  removeCartItem,
  clearCart,
  validateCouponCode,
} from '../controllers/cartController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.get('/', getCart);
router.post('/', addToCart);
router.post('/validate-coupon', validateCouponCode);
router.put('/:itemId', updateCartItemQuantity);
router.delete('/:itemId', removeCartItem);
router.delete('/', clearCart);

export default router;
