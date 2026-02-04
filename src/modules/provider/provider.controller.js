import { ProviderService } from './provider.service.js';
import { ApiResponse } from '../../common/response/apiResponse.js';
export class ProviderController {
  providerService;
  constructor() {
    this.providerService = new ProviderService();
  }
  createProfile = async (req, res, next) => {
    try {
      const userId = req.user.id; // From Auth Middleware
      const profile = await this.providerService.createProfile(userId, req.body);
      ApiResponse.success(res, 'Provider profile created', profile, 201);
    } catch (error) {
      next(error);
    }
  };
  getProfile = async (req, res, next) => {
    try {
      const userId = req.user.id;
      const profile = await this.providerService.getProfile(userId);
      ApiResponse.success(res, 'Provider profile fetched', profile);
    } catch (error) {
      next(error);
    }
  };

  updateProfile = async (req, res, next) => {
    try {
      const userId = req.user.id;
      const profile = await this.providerService.updateProfile(userId, req.body);
      ApiResponse.success(res, 'Provider profile updated', profile);
    } catch (error) {
      next(error);
    }
  };

  apply = async (req, res, next) => {
    try {
      const provider = await this.providerService.applyProvider(req.body);
      ApiResponse.success(res, 'Application submitted successfully', provider, 201);
    } catch (error) {
      next(error);
    }
  };

  getDashboardStats = async (req, res, next) => {
    try {
      const stats = await this.providerService.getDashboardStats(req.user.id);
      ApiResponse.success(res, 'Dashboard stats fetched', stats);
    } catch (error) {
      next(error);
    }
  };

  getEarnings = async (req, res, next) => {
    try {
      const earnings = await this.providerService.getEarnings(req.user.id);
      ApiResponse.success(res, 'Earnings fetched', earnings);
    } catch (error) {
      next(error);
    }
  };

  getUpcomingJobs = async (req, res, next) => {
    try {
      const jobs = await this.providerService.getUpcomingJobs(req.user.id);
      ApiResponse.success(res, 'Upcoming jobs fetched', jobs);
    } catch (error) {
      next(error);
    }
  };

  getJobRequests = async (req, res, next) => {
    try {
      const requests = await this.providerService.getJobRequests(req.user.id);
      ApiResponse.success(res, 'Job requests fetched', requests);
    } catch (error) {
      next(error);
    }
  };

  getProviders = async (req, res, next) => {
    try {
      const providers = await this.providerService.getProviders(req.query);
      ApiResponse.success(res, 'Providers fetched successfully', providers);
    } catch (error) {
      next(error);
    }
  };

  getProviderById = async (req, res, next) => {
    try {
      const provider = await this.providerService.getProviderById(req.params.id);
      ApiResponse.success(res, 'Provider fetched successfully', provider);
    } catch (error) {
      next(error);
    }
  };
}
