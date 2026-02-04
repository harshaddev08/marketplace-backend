import mongoose from 'mongoose';
import { ProviderRepository } from './provider.repository.js';
import { UserRepository } from '../user/user.repository.js';
import { BookingRepository } from '../booking/booking.repository.js';
import { AppError } from '../../common/errors/AppError.js';
export class ProviderService {
  providerRepository;
  userRepository;
  constructor() {
    this.providerRepository = new ProviderRepository();
    this.userRepository = new UserRepository();
    this.bookingRepository = new BookingRepository();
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

    return {
      fullName: profile.user?.name || '',
      email: profile.user?.email || '',
      phone: profile.phone || '',
      city: profile.city || '',
      service: profile.service || '',
      experience: profile.experience || '',
      bio: profile.bio || '',
    };
  }

  async updateProfile(userId, data) {
    const { fullName, email, phone, city, service, experience, bio } = data;

    // 1. Update User (Name, Email)
    if (fullName || email) {
      const updateData = {};
      if (fullName) updateData.name = fullName;
      if (email) updateData.email = email;
      await this.userRepository.update(userId, updateData);
    }

    // 2. Update Provider (Other fields)
    const providerUpdateData = {};
    if (phone) providerUpdateData.phone = phone;
    if (city) providerUpdateData.city = city;
    if (service) providerUpdateData.service = service;
    if (experience) providerUpdateData.experience = experience;
    if (bio) providerUpdateData.bio = bio;

    if (Object.keys(providerUpdateData).length > 0) {
      await this.providerRepository.updateByUserId(userId, providerUpdateData);
    }

    // 3. Return updated profile
    return await this.getProfile(userId);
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

    // Logic changed: Booking uses 'confirmed' for active jobs
    const activeJobs = await this.bookingRepository.countByProvider(provider._id, {
      status: 'confirmed',
    });
    const earnings = await this.bookingRepository.calculateEarnings(provider._id);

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

    return await this.bookingRepository.findUpcomingByProvider(provider._id);
  }

  async getJobRequests(userId) {
    const provider = await this.providerRepository.findByUserId(userId);
    if (!provider) throw new AppError('Provider profile not found', 404);

    return await this.bookingRepository.findByProvider(provider._id, { status: 'pending' });
  }

  async getEarnings(userId) {
    const provider = await this.providerRepository.findByUserId(userId);
    if (!provider) throw new AppError('Provider profile not found', 404);

    const total = await this.bookingRepository.calculateEarnings(provider._id);
    return { totalEarnings: total };
  }

  async getProviders(filters = {}) {
    return await this.providerRepository.findAll(filters);
  }

  async getProviderById(id) {
    if (!mongoose.Types.ObjectId.isValid(id)) {
      throw new AppError('Invalid Provider ID', 400);
    }
    const provider = await this.providerRepository.findById(id);
    if (!provider) throw new AppError('Provider not found', 404);
    return provider;
  }
}
