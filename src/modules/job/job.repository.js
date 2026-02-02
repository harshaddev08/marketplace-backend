import { Job } from './job.model.js';

export class JobRepository {
  async create(data) {
    return await Job.create(data);
  }

  async findById(id) {
    return await Job.findById(id).populate('customer', 'name email').populate('provider');
  }

  async updateStatus(id, status) {
    return await Job.findByIdAndUpdate(id, { status }, { new: true });
  }

  async findByProvider(providerId, filter = {}) {
    return await Job.find({ provider: providerId, ...filter })
      .populate('customer', 'name email phone')
      .sort({ createdAt: -1 });
  }

  async findUpcomingByProvider(providerId) {
    return await Job.find({
      provider: providerId,
      status: 'accepted',
      scheduledDate: { $gte: new Date() },
    })
      .populate('customer', 'name email phone')
      .sort({ scheduledDate: 1 });
  }

  async countByProvider(providerId, filter = {}) {
    return await Job.countDocuments({ provider: providerId, ...filter });
  }

  async calculateEarnings(providerId) {
    const result = await Job.aggregate([
      { $match: { provider: providerId, status: 'completed' } },
      { $group: { _id: null, total: { $sum: '$price' } } },
    ]);
    return result[0]?.total || 0;
  }
}
