import { AuthService } from './auth.service.js';
import { ApiResponse } from '../../common/response/apiResponse.js';
export class AuthController {
  authService;
  constructor() {
    this.authService = new AuthService();
  }
  register = async (req, res, next) => {
    try {
      const { user, token } = await this.authService.register(req.body);
      ApiResponse.success(res, 'User registered successfully', { user, token }, 201);
    } catch (error) {
      next(error);
    }
  };
  login = async (req, res, next) => {
    try {
      const { user, token } = await this.authService.login(req.body);
      ApiResponse.success(res, 'Login successful', { user, token });
    } catch (error) {
      next(error);
    }
  };

  getMe = async (req, res, next) => {
    try {
      // req.user is set by the protect middleware
      const user = req.user;
      ApiResponse.success(res, 'Current user fetched successfully', { user });
    } catch (error) {
      next(error);
    }
  };
}
