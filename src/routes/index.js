import { Router } from 'express';
import userRouter from '../modules/user/user.routes.js';
import authRouter from '../modules/auth/auth.routes.js';
import providerRouter from '../modules/provider/provider.routes.js';
import bookingRouter from '../modules/booking/booking.routes.js';
import reviewRouter from '../modules/review/review.routes.js';
import serviceRouter from '../modules/service/service.routes.js';
import adminRouter from '../modules/admin/admin.routes.js';

const router = Router();

router.use('/users', userRouter);
router.use('/auth', authRouter);
router.use('/providers', providerRouter);
router.use('/bookings', bookingRouter);
router.use('/reviews', reviewRouter);
router.use('/services', serviceRouter);
router.use('/admin', adminRouter);

export default router;
