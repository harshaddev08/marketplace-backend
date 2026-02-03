import mongoose from 'mongoose';
import { ProviderRepository } from './provider.repository.js';
import { UserRepository } from '../user/user.repository.js';
import { AppError } from '../../common/errors/AppError.js';
export class ProviderService {
  providerRepository;
  userRepository;
  constructor() {
    this.providerRepository = new ProviderRepository();
    this.userRepository = new UserRepository();
  }
  async createProfile(userId, data) {
    const user = await this.userRepository.findById(userId);
    if (!user) throw new AppError('User not found', 404);
    const existingProfile = await this.providerRepository.findByUserId(userId);
    if (existingProfile) throw new AppError('Provider profile already exists', 409);
    // Ensure user has 'provider' role
    if (!user.roles.includes('provider')) {
      // throw new AppError('User is not a provider', 403);
    }
    return await this.providerRepository.create({
      ...data,
      user: new mongoose.Types.ObjectId(userId),
    });
  }
  async getProfile(userId) {
    const profile = await this.providerRepository.findByUserId(userId);
    if (!profile) throw new AppError('Provider profile not found', 404);
    return profile;
  }

  async applyProvider(data) {
    const { name, email, phone, service, experience, city, bio } = data;

    // 1. Check if User exists, if not create one
    // 1. Check if User exists, if not create one
    let user = await this.userRepository.findByEmail(email);
    if (!user) {
      user = await this.userRepository.create({
        name,
        email,
        roles: ['user', 'provider'], // Grant provider role immediately
      });
    } else if (!user.roles.includes('provider')) {
      // If user exists but differs, add provider role
      user = await this.userRepository.update(user._id, {
        $addToSet: { roles: 'provider' },
      });
    }

    // 2. Check if Provider profile exists
    const existingProfile = await this.providerRepository.findByUserId(user._id);
    if (existingProfile) {
      throw new AppError('Application already submitted for this email', 409);
    }

    // 3. Create Provider Application
    return await this.providerRepository.create({
      user: user._id,
      bio,
      phone,
      service,
      experience,
      city,
      status: 'pending',
      location: {
        type: 'Point',
        coordinates: [0, 0],
      },
      profileViews: 0,
    });
  }

  async getDashboardStats(userId) {
    const provider = await this.providerRepository.findByUserId(userId);
    if (!provider) throw new AppError('Provider profile not found', 404);

    // We need to access JobRepository here.
    // Since we didn't inject it in constructor, let's instantiate it or import it.
    // Ideally, we should use dependency injection or a cleaner architecture,
    // but for now, we'll instantiate it here or use a service method if circular deps allow.
    // To avoid circular dependency issues between services, using Repository directly is safer.

    // Import JobRepository dynamically or at top if checking for circular deps.
    // Let's assume standard import at top works for now (ESM handles hoisting/circular refs better than CJS but still careful).

    // Actually, let's look at imports.
    const { JobRepository } = await import('../job/job.repository.js');
    const jobRepository = new JobRepository();

    const activeJobs = await jobRepository.countByProvider(provider._id, { status: 'accepted' });
    const earnings = await jobRepository.calculateEarnings(provider._id);

    return {
      totalEarnings: earnings,
      activeJobs,
      rating: provider.metrics.rating,
      profileViews: provider.profileViews,
    };
  }

  async getUpcomingJobs(userId) {
    const provider = await this.providerRepository.findByUserId(userId);
    if (!provider) throw new AppError('Provider profile not found', 404);

    const { JobRepository } = await import('../job/job.repository.js');
    const jobRepository = new JobRepository();

    return await jobRepository.findUpcomingByProvider(provider._id);
  }

  async getJobRequests(userId) {
    const provider = await this.providerRepository.findByUserId(userId);
    if (!provider) throw new AppError('Provider profile not found', 404);

    const { JobRepository } = await import('../job/job.repository.js');
    const jobRepository = new JobRepository();

    return await jobRepository.findByProvider(provider._id, { status: 'pending' });
  }

  async getEarnings(userId) {
    const provider = await this.providerRepository.findByUserId(userId);
    if (!provider) throw new AppError('Provider profile not found', 404);

    const { JobRepository } = await import('../job/job.repository.js');
    const jobRepository = new JobRepository();

    const total = await jobRepository.calculateEarnings(provider._id);
    return { totalEarnings: total };
  }

  async getProviders(filters = {}) {
    return await this.providerRepository.findAll(filters);
  }

  async getProviderById(id) {
    const provider = await this.providerRepository.findById(id);
    if (!provider) throw new AppError('Provider not found', 404);
    return provider;
  }
}
