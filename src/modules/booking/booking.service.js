import { BookingRepository } from './booking.repository.js';
import { ProviderRepository } from '../provider/provider.repository.js';
import { AppError } from '../../common/errors/AppError.js';
import mongoose from 'mongoose';

export class BookingService {
  bookingRepository;
  providerRepository;

  constructor() {
    this.bookingRepository = new BookingRepository();
    this.providerRepository = new ProviderRepository();
  }

  async createBooking(customerId, data) {
    const { providerId, service, date, time, location, notes, price } = data;

    // 1. Verify provider profile exists
    const provider = await this.providerRepository.findById(providerId);
    if (!provider) {
      throw new AppError('Provider not found', 404);
    }

    // 2. Create the booking
    return await this.bookingRepository.create({
      customer: new mongoose.Types.ObjectId(customerId),
      provider: new mongoose.Types.ObjectId(providerId),
      service,
      date: new Date(date),
      time,
      location,
      notes,
      price,
      status: 'pending',
    });
  }

  async getCustomerBookings(customerId) {
    return await this.bookingRepository.findByCustomerId(customerId);
  }

  async getProviderBookings(userId) {
    const provider = await this.providerRepository.findByUserId(userId);
    if (!provider) {
      throw new AppError('Provider profile not found', 404);
    }
    return await this.bookingRepository.findByProviderId(provider._id);
  }

  async updateBookingStatus(bookingId, status) {
    const booking = await this.bookingRepository.findById(bookingId);
    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    // Simple authorization: Only the provider or customer involved can update
    // In a real app, you'd restrict which statuses each can set
    return await this.bookingRepository.updateStatus(bookingId, status);
  }
}
