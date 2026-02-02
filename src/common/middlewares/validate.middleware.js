import { ZodError } from 'zod';
import { ApiResponse } from '../response/apiResponse.js';
export const validate = (schema) => (req, res, next) => {
    try {
        schema.parse(req.body);
        next();
    }
    catch (error) {
        if (error instanceof ZodError) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            return ApiResponse.error(res, 'Validation Error', 400, error.errors);
        }
        next(error);
    }
};
