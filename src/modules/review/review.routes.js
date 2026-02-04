import { Router } from 'express';
import { ReviewController } from './review.controller.js';
import { protect } from '../../common/middlewares/auth.middleware.js';

const router = Router();
const reviewController = new ReviewController();

// Create review (protected)
router.post('/', protect, reviewController.create);

// Get provider reviews (public)
router.get('/provider/:providerId', reviewController.getProviderReviews);

export default router;
