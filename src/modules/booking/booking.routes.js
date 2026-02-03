import { Router } from 'express';
import { BookingController } from './booking.controller.js';
import { protect } from '../../common/middlewares/auth.middleware.js';

const router = Router();
const bookingController = new BookingController();

router.use(protect); // All booking routes require auth

router.post('/', bookingController.create);
router.get('/my-bookings', bookingController.getCustomerBookings);
router.get('/provider-bookings', bookingController.getProviderBookings);
router.patch('/:id/status', bookingController.updateStatus);

export default router;
