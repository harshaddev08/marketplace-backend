import { ServiceRepository } from './service.repository.js';
import { Provider } from '../provider/provider.model.js';
import { NotFoundError, BadRequestError } from '../../common/errors/error.classes.js';

export const ServiceService = {
  async create(userId, data) {
    // 1. Find provider associated with user
    const provider = await Provider.findOne({ user: userId });
    if (!provider) {
      throw new NotFoundError('Provider profile not found');
    }

    // 2. Create service linked to provider
    if (data.isPrimary) {
      await ServiceRepository.unsetPrimaryForProvider(provider._id);
    }

    return await ServiceRepository.create({
      ...data,
      provider: provider._id,
    });
  },

  async getAllByProvider(userId) {
    const provider = await Provider.findOne({ user: userId });
    if (!provider) {
      throw new NotFoundError('Provider profile not found');
    }
    return await ServiceRepository.findByProvider(provider._id);
  },

  async update(userId, serviceId, data) {
    // 1. Find provider
    const provider = await Provider.findOne({ user: userId });
    if (!provider) {
      throw new NotFoundError('Provider profile not found');
    }

    // 2. Verify service belongs to provider
    const service = await ServiceRepository.findById(serviceId);
    if (!service) {
      throw new NotFoundError('Service not found');
    }

    if (service.provider.toString() !== provider._id.toString()) {
      throw new BadRequestError('You are not authorized to update this service');
    }

    // 3. Update
    if (data.isPrimary) {
      await ServiceRepository.unsetPrimaryForProvider(provider._id);
    }

    return await ServiceRepository.update(serviceId, data);
  },

  async delete(userId, serviceId) {
    const provider = await Provider.findOne({ user: userId });
    if (!provider) {
      throw new NotFoundError('Provider profile not found');
    }

    const service = await ServiceRepository.findById(serviceId);
    if (!service) {
      throw new NotFoundError('Service not found');
    }

    if (service.provider.toString() !== provider._id.toString()) {
      throw new BadRequestError('You are not authorized to delete this service');
    }

    // Hard delete or Soft delete? Using basic delete for now as per repo
    return await ServiceRepository.delete(serviceId);
  },
};
