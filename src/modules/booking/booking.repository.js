import mongoose from 'mongoose';
import { Booking } from './booking.model.js';

export class BookingRepository {
  async create(data) {
    return await Booking.create(data);
  }

  async findById(id) {
    return await Booking.findById(id)
      .populate('customer', 'name email phone')
      .populate({
        path: 'provider',
        populate: { path: 'user', select: 'name' },
      });
  }

  async findByCustomerId(customerId) {
    const pipeline = [
      { $match: { customer: new mongoose.Types.ObjectId(customerId) } },
      {
        $lookup: {
          from: 'providers',
          localField: 'provider',
          foreignField: '_id',
          as: 'provider',
        },
      },
      { $unwind: '$provider' },
      {
        $lookup: {
          from: 'users',
          localField: 'provider.user',
          foreignField: '_id',
          as: 'providerUser',
        },
      },
      { $unwind: '$providerUser' },
      {
        $lookup: {
          from: 'reviews',
          localField: '_id',
          foreignField: 'booking',
          as: 'review',
        },
      },
      {
        $project: {
          _id: 0,
          id: '$_id',
          provider: '$providerUser.name',
          service: '$service',
          location: '$location',
          date: {
            $concat: [{ $dateToString: { format: '%b %d, %Y', date: '$date' } }, ' at ', '$time'],
          },
          price: { $concat: [{ $literal: '$' }, { $toString: '$price' }] },
          status: '$status',
          description: { $ifNull: ['$notes', ''] },
          createdAt: 1,
          isReviewed: { $gt: [{ $size: '$review' }, 0] },
        },
      },
      { $sort: { createdAt: -1 } },
    ];

    return await Booking.aggregate(pipeline);
  }

  async findByProviderId(providerId) {
    const pipeline = [
      { $match: { provider: new mongoose.Types.ObjectId(providerId) } },
      {
        $lookup: {
          from: 'users',
          localField: 'customer',
          foreignField: '_id',
          as: 'customerUser',
        },
      },
      { $unwind: '$customerUser' },
      {
        $project: {
          _id: 0,
          id: '$_id',
          customer: '$customerUser.name',
          service: '$service',
          location: '$location',
          date: {
            $concat: [{ $dateToString: { format: '%b %d, %Y', date: '$date' } }, ' at ', '$time'],
          },
          price: { $concat: [{ $literal: '$' }, { $toString: '$price' }] },
          status: '$status',
          description: { $ifNull: ['$notes', ''] },
          createdAt: 1,
        },
      },
      { $sort: { createdAt: -1 } },
    ];

    return await Booking.aggregate(pipeline);
  }

  async updateStatus(id, status) {
    return await Booking.findByIdAndUpdate(id, { status }, { new: true });
  }

  async delete(id) {
    return await Booking.findByIdAndDelete(id);
  }
  async findByProvider(providerId, filter = {}) {
    return await Booking.find({ provider: providerId, ...filter })
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 });
  }

  async findUpcomingByProvider(providerId) {
    // Note: Booking uses 'confirmed' instead of 'accepted'

    return await Booking.find({
      provider: providerId,
      status: 'confirmed',
      date: { $gte: new Date() },
    })
      .populate('customer', 'name email phone')
      .sort({ date: 1 });
  }

  async countByProvider(providerId, filter = {}) {
    return await Booking.countDocuments({ provider: providerId, ...filter });
  }

  async calculateEarnings(providerId) {
    const result = await Booking.aggregate([
      { $match: { provider: providerId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]);
    return result[0]?.total || 0;
  }
}
