import { ServiceService } from './service.service.js';
import { ApiResponse } from '../../common/response/apiResponse.js';

export const ServiceController = {
  async create(req, res, next) {
    try {
      const service = await ServiceService.create(req.user.id, req.body);
      ApiResponse.success(res, 'Service created successfully', service, 201);
    } catch (error) {
      next(error);
    }
  },

  async getMyServices(req, res, next) {
    try {
      const services = await ServiceService.getAllByProvider(req.user.id);
      ApiResponse.success(res, 'Services fetched successfully', services, 200);
    } catch (error) {
      next(error);
    }
  },

  async update(req, res, next) {
    try {
      const service = await ServiceService.update(req.user.id, req.params.id, req.body);
      ApiResponse.success(res, 'Service updated successfully', service, 200);
    } catch (error) {
      next(error);
    }
  },

  async delete(req, res, next) {
    try {
      await ServiceService.delete(req.user.id, req.params.id);
      ApiResponse.success(res, 'Service deleted successfully', null, 200);
    } catch (error) {
      next(error);
    }
  },
};
