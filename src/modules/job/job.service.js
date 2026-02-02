import { JobRepository } from './job.repository.js';
import { ProviderRepository } from '../provider/provider.repository.js';
import { AppError } from '../../common/errors/AppError.js';
import mongoose from 'mongoose';

export class JobService {
  jobRepository;
  providerRepository;

  constructor() {
    this.jobRepository = new JobRepository();
    this.providerRepository = new ProviderRepository();
  }

  async createJob(customerId, data) {
    const { providerId, service, description, scheduledDate, price, location } = data;

    // Verify provider exists
    const provider = await this.providerRepository.findByUserId(providerId);

    return await this.jobRepository.create({
      customer: new mongoose.Types.ObjectId(customerId),
      provider: new mongoose.Types.ObjectId(providerId),
      service,
      description,
      scheduledDate,
      price,
      location,
      status: 'pending',
    });
  }

  async updateStatus(jobId, status, userId) {
    const job = await this.jobRepository.findById(jobId);
    if (!job) throw new AppError('Job not found', 404);

    // Verify ownership (either customer or provider)
    // For simplicity, let's assume the user is the provider for Accept/Reject/Complete
    // In a real app we'd check roles.

    // Check if user is the provider owner
    // We need to map userId to Provider first to check matching
    const providerProfile = await this.providerRepository.findByUserId(userId);

    if (providerProfile && job.provider.equals(providerProfile._id)) {
      // Provider actions
      if (['accepted', 'rejected', 'completed'].includes(status)) {
        return await this.jobRepository.updateStatus(jobId, status);
      }
    }

    // Check if user is customer
    if (job.customer._id.equals(userId)) {
      if (status === 'cancelled') {
        return await this.jobRepository.updateStatus(jobId, status);
      }
    }

    throw new AppError('Unauthorized to update this job', 403);
  }

  async getProviderRequests(userId) {
    const provider = await this.providerRepository.findByUserId(userId);
    if (!provider) throw new AppError('Provider profile not found', 404);

    return await this.jobRepository.findByProvider(provider._id, { status: 'pending' });
  }
}
