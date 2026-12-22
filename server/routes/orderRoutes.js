import { Router } from 'express';
import {
  placeOrder,
  getMyOrders,
  getOrderDetails,
  cancelUserOrder,
} from '../controllers/orderController.js';
import { protect } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect);

router.post('/checkout', placeOrder);
router.get('/my-orders', getMyOrders);
router.get('/:id', getOrderDetails);
router.put('/:id/cancel', cancelUserOrder);

export default router;
