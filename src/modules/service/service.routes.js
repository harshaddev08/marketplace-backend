import { Router } from 'express';
import { ServiceController } from './service.controller.js';
import { protect, authorize } from '../../common/middlewares/auth.middleware.js';

const router = Router();

// All routes require authentication and provider role
router.use(protect);
router.use(authorize('provider'));

router.post('/', ServiceController.create);
router.get('/', ServiceController.getMyServices);
router.patch('/:id', ServiceController.update);
router.delete('/:id', ServiceController.delete);

export default router;
