import { JobService } from './job.service.js';
import { ApiResponse } from '../../common/response/apiResponse.js';

export class JobController {
  jobService;

  constructor() {
    this.jobService = new JobService();
  }

  create = async (req, res, next) => {
    try {
      const job = await this.jobService.createJob(req.user.id, req.body);
      ApiResponse.success(res, 'Job request sent', job, 201);
    } catch (error) {
      next(error);
    }
  };

  updateStatus = async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;
      const job = await this.jobService.updateStatus(id, status, req.user.id);
      ApiResponse.success(res, 'Job status updated', job);
    } catch (error) {
      next(error);
    }
  };
}
