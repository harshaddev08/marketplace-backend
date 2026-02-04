import { Provider } from './provider.model.js';
import mongoose from 'mongoose';

export class ProviderRepository {
  async create(data) {
    return await Provider.create(data);
  }

  async findByUserId(userId) {
    return await Provider.findOne({ user: userId }).populate('user', 'name email');
  }

  async updateByUserId(userId, data) {
    return await Provider.findOneAndUpdate({ user: userId }, data, { new: true });
  }

  async findByLocation(long, lat, maxDistanceInMeters) {
    return await Provider.find({
      location: {
        $near: {
          $geometry: { type: 'Point', coordinates: [long, lat] },
          $maxDistance: maxDistanceInMeters,
        },
      },
    });
  }

  async findAll(filters = {}) {
    const { category, search, sort, city } = filters;
    const pipeline = [];

    // 1. Join with users collection
    pipeline.push({
      $lookup: {
        from: 'users',
        localField: 'user',
        foreignField: '_id',
        as: 'user',
      },
    });

    // 2. Unwind the user array
    pipeline.push({ $unwind: '$user' });

    // 3. Build Match query
    const match = {};

    if (category && category !== 'All Categories') {
      match.service = category;
    }

    if (city) {
      match.city = { $regex: city, $options: 'i' };
    }

    if (search) {
      match.$or = [
        { 'user.name': { $regex: search, $options: 'i' } },
        { service: { $regex: search, $options: 'i' } },
        { bio: { $regex: search, $options: 'i' } },
      ];
    }

    if (Object.keys(match).length > 0) {
      pipeline.push({ $match: match });
    }

    // Lookup reviews count
    pipeline.push({
      $lookup: {
        from: 'reviews',
        let: { providerId: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$provider', '$$providerId'] } } },
          { $count: 'count' },
        ],
        as: 'reviewStats',
      },
    });

    pipeline.push({
      $addFields: {
        reviewsCount: { $ifNull: [{ $arrayElemAt: ['$reviewStats.count', 0] }, 0] },
      },
    });

    // 4. Handling Sort
    const sortOrder = {};
    if (sort === 'rating') {
      sortOrder['metrics.rating'] = -1;
    } else if (sort === 'price_low') {
      sortOrder.hourlyRate = 1;
    } else if (sort === 'price_high') {
      sortOrder.hourlyRate = -1;
    } else if (sort === 'experience') {
      sortOrder.experience = -1;
    } else {
      sortOrder.createdAt = -1; // Default sort
    }

    pipeline.push({ $sort: sortOrder });

    // 5. Project to match frontend Provider interface exactly
    pipeline.push({
      $project: {
        _id: 0,
        id: '$_id',
        name: '$user.name',
        category: '$service',
        rating: { $ifNull: ['$metrics.rating', 0] },
        reviewsCount: { $ifNull: ['$reviewsCount', 0] },
        hourlyRate: { $ifNull: ['$hourlyRate', 0] },
        experience: { $ifNull: ['$experience', 0] },
        location: { $ifNull: ['$city', 'Various Locations'] },
        isVerified: { $eq: ['$status', 'approved'] },
        avatar: { $literal: undefined }, // Add logic for avatar if needed
      },
    });

    return await Provider.aggregate(pipeline);
  }

  async findById(id) {
    // For single item, we could also use aggregation to keep shape consistent,
    // or just handle it in the frontend. Using aggregation is more consistent.
    const pipeline = [
      { $match: { _id: new mongoose.Types.ObjectId(id) } },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user',
        },
      },
      { $unwind: '$user' },
      {
        $lookup: {
          from: 'reviews',
          let: { providerId: '$_id' },
          pipeline: [
            { $match: { $expr: { $eq: ['$provider', '$$providerId'] } } },
            { $count: 'count' },
          ],
          as: 'reviewStats',
        },
      },
      {
        $addFields: {
          reviewsCount: { $ifNull: [{ $arrayElemAt: ['$reviewStats.count', 0] }, 0] },
        },
      },
      {
        $project: {
          _id: 0,
          id: '$_id',
          name: '$user.name',
          category: '$service',
          rating: { $ifNull: ['$metrics.rating', 0] },
          reviewsCount: { $ifNull: ['$reviewsCount', 0] },
          hourlyRate: { $ifNull: ['$hourlyRate', 0] },
          experience: { $ifNull: ['$experience', 0] },
          location: { $ifNull: ['$city', 'Various Locations'] },
          isVerified: { $eq: ['$status', 'approved'] },
          avatar: { $literal: undefined },
        },
      },
    ];

    const results = await Provider.aggregate(pipeline);
    return results[0] || null;
  }
}
