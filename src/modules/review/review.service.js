import { ReviewRepository } from './review.repository.js';
import { BookingRepository } from '../booking/booking.repository.js';
import { ProviderRepository } from '../provider/provider.repository.js';
import { AppError } from '../../common/errors/AppError.js';
import { Provider } from '../provider/provider.model.js';

export class ReviewService {
  reviewRepository;
  bookingRepository;
  providerRepository;

  constructor() {
    this.reviewRepository = new ReviewRepository();
    this.bookingRepository = new BookingRepository();
    this.providerRepository = new ProviderRepository();
  }

  async createReview(customerId, data) {
    const { bookingId, rating, comment } = data;

    // 1. Verify booking exists and is completed
    const booking = await this.bookingRepository.findById(bookingId);
    if (!booking) {
      throw new AppError('Booking not found', 404);
    }

    if (booking.status !== 'completed') {
      throw new AppError('You can only review completed bookings', 400);
    }

    // 2. Verify authorization: Only the customer who made the booking can review
    if (booking.customer._id.toString() !== customerId) {
      throw new AppError('Unauthorized: You can only review your own bookings', 403);
    }

    // 3. Check if review already exists
    const existingReview = await this.reviewRepository.findByBookingId(bookingId);
    if (existingReview) {
      throw new AppError('A review already exists for this booking', 400);
    }

    // 4. Create the review
    const review = await this.reviewRepository.create({
      customer: customerId,
      provider: booking.provider._id,
      booking: bookingId,
      rating,
      comment,
    });

    // 5. Update Provider metrics
    const providerStats = await this.reviewRepository.calculateProviderRating(booking.provider._id);

    // Using simple update here, in production might want a specific method in repository
    await Provider.findByIdAndUpdate(booking.provider._id, {
      'metrics.rating': providerStats.rating,
      reviewsCount: providerStats.reviewsCount,
    });

    return review;
  }

  async getProviderReviews(providerId) {
    return await this.reviewRepository.findByProviderId(providerId);
  }
}
