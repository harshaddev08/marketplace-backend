import { BookingService } from './booking.service.js';
import { ApiResponse } from '../../common/response/apiResponse.js';

export class BookingController {
  bookingService;

  constructor() {
    this.bookingService = new BookingService();
  }

  create = async (req, res, next) => {
    try {
      const booking = await this.bookingService.createBooking(req.user.id, req.body);
      ApiResponse.success(res, 'Booking request submitted successfully', booking, 201);
    } catch (error) {
      next(error);
    }
  };

  getCustomerBookings = async (req, res, next) => {
    try {
      const bookings = await this.bookingService.getCustomerBookings(req.user.id);
      ApiResponse.success(res, 'Customer bookings fetched', bookings);
    } catch (error) {
      next(error);
    }
  };

  getProviderBookings = async (req, res, next) => {
    try {
      const bookings = await this.bookingService.getProviderBookings(req.user.id);
      ApiResponse.success(res, 'Provider bookings fetched', bookings);
    } catch (error) {
      next(error);
    }
  };

  updateStatus = async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const booking = await this.bookingService.updateBookingStatus(id, status, req.user.id);
      ApiResponse.success(res, 'Booking status updated', booking);
    } catch (error) {
      next(error);
    }
  };
}
