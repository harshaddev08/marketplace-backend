import { Router } from 'express';
import { ProviderController } from './provider.controller.js';
import { protect, authorize } from '../../common/middlewares/auth.middleware.js';
const router = Router();
const providerController = new ProviderController();

// Public Provider Routes
router.get('/', protect, authorize('user', 'provider'), providerController.getProviders);
router.post('/apply', providerController.apply);

// Protected Provider Routes (Must come before /:id)
router.post('/profile', protect, providerController.createProfile);
router.patch('/profile', protect, authorize('provider'), providerController.updateProfile);
router.get('/profile', protect, authorize('provider'), providerController.getProfile);

// Dashboard APIs
router.get(
  '/dashboard/stats',
  protect,
  authorize('provider'),
  providerController.getDashboardStats,
);
router.get('/dashboard/earnings', protect, authorize('provider'), providerController.getEarnings);
router.get('/jobs/upcoming', protect, authorize('provider'), providerController.getUpcomingJobs);
router.get('/jobs/requests', protect, authorize('provider'), providerController.getJobRequests);

// Public Generic Routes (Must be last)
router.get('/:id', providerController.getProviderById);

export default router;
