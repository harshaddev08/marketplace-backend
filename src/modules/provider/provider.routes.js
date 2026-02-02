import { Router } from 'express';
import { ProviderController } from './provider.controller.js';
import { protect, authorize } from '../../common/middlewares/auth.middleware.js';
const router = Router();
const providerController = new ProviderController();

// Public: Apply to become a provider
router.post('/apply', providerController.apply);

router.post('/apply', providerController.apply);

// Protected Provider Routes
router.use(protect); // All following routes require authentication

router.post('/profile', providerController.createProfile);
router.get('/profile', authorize('provider'), providerController.getProfile);

// Dashboard APIs
router.get('/dashboard/stats', authorize('provider'), providerController.getDashboardStats);
router.get('/dashboard/earnings', authorize('provider'), providerController.getEarnings);
router.get('/jobs/upcoming', authorize('provider'), providerController.getUpcomingJobs);
router.get('/jobs/requests', authorize('provider'), providerController.getJobRequests);

export default router;
