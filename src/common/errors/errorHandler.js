import { logger } from '../logger/logger.js';
import { ApiResponse } from '../response/apiResponse.js';
import { AppError } from './AppError.js';

export const errorHandler = (err, req, res, next) => {
  if (err.name === 'CastError') {
    return ApiResponse.error(res, 'Invalid Resource ID', 400);
  }

  if (err instanceof AppError) {
    if (err.isOperational) {
      logger.warn(`AppError: ${err.message}`);
    } else {
      logger.error(`AppError (Non-Operational): ${err.message}`);
    }
    return ApiResponse.error(res, err.message, err.statusCode);
  }
  logger.error(`Unexpected Error: ${err.stack}`);
  return ApiResponse.error(res, 'Internal Server Error', 500);
};
