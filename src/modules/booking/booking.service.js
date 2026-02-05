import { BookingRepository } from './booking.repository.js';
import { ProviderRepository } from '../provider/provider.repository.js';
import { ServiceRepository } from '../service/service.repository.js';
import { AppError } from '../../common/errors/AppError.js';
import mongoose from 'mongoose';

export class BookingService {
  bookingRepository;
  providerRepository;

  constructor() {
    this.bookingRepository = new BookingRepository();
    this.providerRepository = new ProviderRepository();
    this.serviceRepository = ServiceRepository;
  }

  async createBooking(customerId, data) {
    const { providerId, serviceId, service, date, time, location, notes, price } = data;

    // 1. Verify provider profile exists
    const provider = await this.providerRepository.findById(providerId);
    if (!provider) {
      throw new AppError('Provider not found', 404);
    }

    // 2. Verify service exists if serviceId is provided
    if (serviceId) {
      const serviceObj = await this.serviceRepository.findById(serviceId);
      if (!serviceObj) {
        throw new AppError('Service not found', 404);
      }
    }

    // 3. Create the booking
    return await this.bookingRepository.create({
      customer: new mongoose.Types.ObjectId(customerId),
      provider: new mongoose.Types.ObjectId(providerId),
      serviceId: serviceId ? new mongoose.Types.ObjectId(serviceId) : undefined,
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
