import { ReviewService } from './review.service.js';
import { ApiResponse } from '../../common/response/apiResponse.js';

export class ReviewController {
  reviewService;

  constructor() {
    this.reviewService = new ReviewService();
  }

  create = async (req, res, next) => {
    try {
      const review = await this.reviewService.createReview(req.user.id, req.body);
      ApiResponse.success(res, 'Review submitted successfully', review, 201);
    } catch (error) {
      next(error);
    }
  };

  getProviderReviews = async (req, res, next) => {
    try {
      const { providerId } = req.params;
      const reviews = await this.reviewService.getProviderReviews(providerId);
      ApiResponse.success(res, 'Provider reviews fetched', reviews);
    } catch (error) {
      next(error);
    }
  };
}
