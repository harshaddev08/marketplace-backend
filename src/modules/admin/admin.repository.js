import { User } from '../user/user.model.js';
import { Provider } from '../provider/provider.model.js';
import { Booking } from '../booking/booking.model.js';

export const AdminRepository = {
  async countUsers(role, filter = {}) {
    return await User.countDocuments({ roles: role, ...filter });
  },

  async countProviders(status, filter = {}) {
    return await Provider.countDocuments({ status, ...filter });
  },

  async countBookings(query = {}) {
    return await Booking.countDocuments(query);
  },

  async getRevenue(filter = {}) {
    const matchStage = { status: 'completed', ...filter };
    return await Booking.aggregate([
      { $match: matchStage },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]);
  },
};
