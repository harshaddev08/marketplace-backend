import { ZodError } from 'zod';
import { ApiResponse } from '../response/apiResponse.js';
export const validate = (schema) => (req, res, next) => {
  try {
    req.body = schema.parse(req.body);
    next();
  } catch (error) {
    if (error instanceof ZodError) {
      return ApiResponse.error(res, 'Validation Error', 400, error.errors);
    }
    next(error);
  }
};
