import { Router } from 'express';
import { createReview, getProductReviews } from '../controllers/reviewController';
import { authMiddleware } from '../middleware/authMiddleware';
import { reviewValidation } from '../middleware/validationMiddleware';

const router = Router();

router.post('/', authMiddleware, reviewValidation, createReview);
router.get('/:productId', getProductReviews);

export default router;
