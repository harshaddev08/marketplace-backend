import { Router } from 'express';
import userRouter from '../modules/user/user.routes.js';
import authRouter from '../modules/auth/auth.routes.js';
import providerRouter from '../modules/provider/provider.routes.js';
const router = Router();
import jobRouter from '../modules/job/job.routes.js';

router.use('/users', userRouter);
router.use('/auth', authRouter);
router.use('/providers', providerRouter);
router.use('/jobs', jobRouter);
export default router;
