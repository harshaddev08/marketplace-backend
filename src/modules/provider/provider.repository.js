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
    const { category, search, sort, city, page = 1, limit = 10, status, isAdmin = false } = filters;
    const skip = (page - 1) * limit;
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

    // If not admin, only show approved providers
    if (!isAdmin) {
      match.status = 'approved';
    } else if (status && status !== 'all') {
      // Admin can filter by specific status
      match.status = status;
    }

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

    // Lookup services
    pipeline.push({
      $lookup: {
        from: 'services',
        localField: '_id',
        foreignField: 'provider',
        as: 'services',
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

    // 5. Facet for Pagination and Data
    pipeline.push({
      $facet: {
        metadata: [{ $count: 'total' }],
        data: [
          { $sort: sortOrder },
          { $skip: parseInt(skip) },
          { $limit: parseInt(limit) },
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
              status: '$status',
              avatar: { $literal: undefined },
              services: {
                $map: {
                  input: '$services',
                  as: 's',
                  in: {
                    _id: '$$s._id',
                    name: '$$s.name',
                    description: '$$s.description',
                    price: '$$s.price',
                    duration: '$$s.duration',
                    category: '$$s.category',
                    isPrimary: '$$s.isPrimary',
                  },
                },
              },
            },
          },
        ],
      },
    });

    const result = await Provider.aggregate(pipeline);
    const total = result[0]?.metadata[0]?.total || 0;
    const providers = result[0]?.data || [];

    return {
      providers,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
    };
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
        $lookup: {
          from: 'services',
          localField: '_id',
          foreignField: 'provider',
          as: 'services',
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
          bio: '$bio',
          rating: { $ifNull: ['$metrics.rating', 0] },
          reviewsCount: { $ifNull: ['$reviewsCount', 0] },
          hourlyRate: { $ifNull: ['$hourlyRate', 0] },
          experience: { $ifNull: ['$experience', 0] },
          location: { $ifNull: ['$city', 'Various Locations'] },
          isVerified: { $eq: ['$status', 'approved'] },
          avatar: { $literal: undefined },
          services: {
            $map: {
              input: '$services',
              as: 's',
              in: {
                _id: '$$s._id',
                name: '$$s.name',
                description: '$$s.description',
                price: '$$s.price',
                duration: '$$s.duration',
                category: '$$s.category',
                isPrimary: '$$s.isPrimary',
              },
            },
          },
        },
      },
    ];

    const results = await Provider.aggregate(pipeline);
    return results[0] || null;
  }
}
