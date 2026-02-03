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
          status: {
            $cond: {
              if: { $eq: ['$status', 'confirmed'] },
              then: 'active',
              else: '$status',
            },
          },
          description: { $ifNull: ['$notes', ''] },
          createdAt: 1,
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
          status: {
            $cond: {
              if: { $eq: ['$status', 'confirmed'] },
              then: 'active',
              else: '$status',
            },
          },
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
}
