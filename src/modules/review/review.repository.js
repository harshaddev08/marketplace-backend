import { Review } from './review.model.js';
import mongoose from 'mongoose';

export class ReviewRepository {
  async create(data) {
    return await Review.create(data);
  }

  async findByBookingId(bookingId) {
    return await Review.findOne({ booking: bookingId });
  }

  async findByProviderId(providerId) {
    return await Review.find({ provider: providerId })
      .populate('customer', 'name')
      .sort({ createdAt: -1 });
  }

  async calculateProviderRating(providerId) {
    const stats = await Review.aggregate([
      { $match: { provider: new mongoose.Types.ObjectId(providerId) } },
      {
        $group: {
          _id: '$provider',
          averageRating: { $avg: '$rating' },
          reviewsCount: { $sum: 1 },
        },
      },
    ]);

    if (stats.length > 0) {
      return {
        rating: Math.round(stats[0].averageRating * 10) / 10,
        reviewsCount: stats[0].reviewsCount,
      };
    }

    return { rating: 0, reviewsCount: 0 };
  }
}
