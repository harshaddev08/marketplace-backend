import { User } from './user.model.js';
export class UserRepository {
  async create(userData) {
    return await User.create(userData);
  }
  async findById(id) {
    return await User.findById(id);
  }
  async findByEmail(email) {
    return await User.findOne({ email });
  }
  async findByEmailWithPassword(email) {
    return await User.findOne({ email }).select('+password');
  }
  async findAll(page = 1, limit = 10, filters = {}) {
    const skip = (page - 1) * limit;
    const query = {};

    if (filters.search) {
      query.$or = [
        { name: { $regex: filters.search, $options: 'i' } },
        { email: { $regex: filters.search, $options: 'i' } },
      ];
    }

    if (filters.role) {
      query.roles = filters.role;
    }

    if (filters.isVerified !== undefined) {
      query.isVerified = filters.isVerified === 'true' || filters.isVerified === true;
    }

    const users = await User.find(query).skip(skip).limit(limit).sort({ createdAt: -1 });
    const total = await User.countDocuments(query);

    return {
      users,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / limit),
      },
    };
  }

  async update(id, data) {
    return await User.findByIdAndUpdate(id, data, { new: true });
  }
}
