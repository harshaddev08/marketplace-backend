import { Router } from 'express';
import { AdminController } from './admin.controller.js';
import { protect, authorize } from '../../common/middlewares/auth.middleware.js';

const router = Router();

// Protect all admin routes
router.use(protect, authorize('admin'));

router.get('/stats', AdminController.getDashboardStats);

export default router;
