import { Router } from 'express';
import {
  getDashboardAnalytics,
  updateStoreConfig,
  adminGetAllProducts,
  adminCreateProduct,
  adminUpdateProduct,
  adminDeleteProduct,
  adminGetAllOrders,
  adminUpdateOrderStatus,
  adminGetUsers,
  adminGetCoupons,
  adminCreateCoupon,
  adminToggleCoupon,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = Router();

router.use(protect, adminOnly);

router.get('/analytics', getDashboardAnalytics);
router.put('/store-config', updateStoreConfig);

router.get('/products', adminGetAllProducts);
router.post('/products', adminCreateProduct);
router.put('/products/:id', adminUpdateProduct);
router.delete('/products/:id', adminDeleteProduct);

router.get('/orders', adminGetAllOrders);
router.put('/orders/:id/status', adminUpdateOrderStatus);

router.get('/users', adminGetUsers);

router.get('/coupons', adminGetCoupons);
router.post('/coupons', adminCreateCoupon);
router.put('/coupons/:id/toggle', adminToggleCoupon);

export default router;
