import { AdminService } from './admin.service.js';
import { ApiResponse } from '../../common/response/apiResponse.js';

export const AdminController = {
  async getDashboardStats(req, res, next) {
    try {
      const stats = await AdminService.getDashboardStats();
      return ApiResponse.success(res, 'Dashboard stats fetched successfully', stats);
    } catch (error) {
      next(error);
    }
  },
};
