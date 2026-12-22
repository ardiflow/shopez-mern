import { Router } from 'express';
import {
  getStoreConfig,
  getProducts,
  getSearchSuggestions,
  getRecommendedProducts,
  getProductById,
  addOrUpdateReview,
} from '../controllers/productController.js';
import { protect, optionalAuth } from '../middleware/authMiddleware.js';

const router = Router();

router.get('/store-config', getStoreConfig);
router.get('/suggestions', getSearchSuggestions);
router.get('/recommended', optionalAuth, getRecommendedProducts);
router.get('/', getProducts);
router.get('/:id', getProductById);
router.post('/:id/reviews', protect, addOrUpdateReview);

export default router;
