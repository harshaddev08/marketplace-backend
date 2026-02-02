import { Router } from 'express';
import { JobController } from './job.controller.js';
import { protect } from '../../common/middlewares/auth.middleware.js';

const router = Router();
const jobController = new JobController();

router.use(protect); // All job routes require auth

router.post('/', jobController.create);
router.patch('/:id/status', jobController.updateStatus);

export default router;
