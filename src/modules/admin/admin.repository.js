import { User } from '../user/user.model.js';
import { Provider } from '../provider/provider.model.js';
import { Booking } from '../booking/booking.model.js';

export class AdminRepository {
  async countUsers(role, filter = {}) {
    return await User.countDocuments({ roles: role, ...filter });
  }

  async countProviders(status, filter = {}) {
    return await Provider.countDocuments({ status, ...filter });
  }

  async countBookings(query = {}) {
    return await Booking.countDocuments(query);
  }

  async getRevenue(filter = {}) {
    const matchStage = { status: 'completed', ...filter };
    return await Booking.aggregate([
      { $match: matchStage },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]);
  }

  async findAllProviders(filter = {}, options = {}) {
    const { page = 1, limit = 10, sort = { createdAt: -1 } } = options;
    const skip = (page - 1) * limit;

    const [providers, total] = await Promise.all([
      Provider.find(filter)
        .populate('user', 'name email avatar')
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean(),
      Provider.countDocuments(filter),
    ]);

    return { providers, total, page, totalPages: Math.ceil(total / limit) };
  }

  async findProviderById(id) {
    return await Provider.findById(id).populate('user', 'name email avatar').lean();
  }

  async updateProvider(id, data) {
    return await Provider.findByIdAndUpdate(id, data, { new: true }).populate(
      'user',
      'name email avatar',
    );
  }
}
