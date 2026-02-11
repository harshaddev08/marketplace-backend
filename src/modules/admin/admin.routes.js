import { Router } from 'express';
import { AdminController } from './admin.controller.js';
import { protect, authorize } from '../../common/middlewares/auth.middleware.js';

const router = Router();
const adminController = new AdminController();

// Protect all admin routes
router.use(protect, authorize('admin'));

router.get('/stats', adminController.getDashboardStats);

router.get('/providers', adminController.getProviders);
router.get('/providers/:id', adminController.getProviderById);
router.patch('/providers/:id/status', adminController.updateProviderStatus);

export default router;
