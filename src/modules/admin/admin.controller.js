import { AdminService } from './admin.service.js';
import { ApiResponse } from '../../common/response/apiResponse.js';

export class AdminController {
  constructor() {
    this.adminService = new AdminService();
  }

  getDashboardStats = async (req, res, next) => {
    try {
      const stats = await this.adminService.getDashboardStats();
      return ApiResponse.success(res, 'Dashboard stats fetched successfully', stats);
    } catch (error) {
      next(error);
    }
  };

  getProviders = async (req, res, next) => {
    try {
      const result = await this.adminService.getProviders(req.query);
      return ApiResponse.success(res, 'Providers fetched successfully', result);
    } catch (error) {
      next(error);
    }
  };

  getProviderById = async (req, res, next) => {
    try {
      const provider = await this.adminService.getProviderById(req.params.id);
      return ApiResponse.success(res, 'Provider details fetched successfully', provider);
    } catch (error) {
      next(error);
    }
  };

  updateProviderStatus = async (req, res, next) => {
    try {
      const provider = await this.adminService.updateProviderStatus(req.params.id, req.body.status);
      return ApiResponse.success(res, 'Provider status updated successfully', provider);
    } catch (error) {
      next(error);
    }
  };
}
