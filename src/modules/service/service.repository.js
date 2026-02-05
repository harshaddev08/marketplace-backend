import { Service } from './service.model.js';

export const ServiceRepository = {
  async create(data) {
    return await Service.create(data);
  },

  async findById(id) {
    return await Service.findById(id);
  },

  async findByProvider(providerId) {
    return await Service.find({ provider: providerId, isActive: true });
  },

  async update(id, data) {
    return await Service.findByIdAndUpdate(id, data, { new: true });
  },

  async delete(id) {
    return await Service.findByIdAndDelete(id);
  },

  async deleteSoft(id) {
    return await Service.findByIdAndUpdate(id, { isActive: false }, { new: true });
  },

  async unsetPrimaryForProvider(providerId) {
    return await Service.updateMany(
      { provider: providerId, isPrimary: true },
      { $set: { isPrimary: false } },
    );
  },
};
