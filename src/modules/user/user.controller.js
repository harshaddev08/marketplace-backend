import { UserService } from './user.service.js';
import { ApiResponse } from '../../common/response/apiResponse.js';
import { AppError } from '../../common/errors/AppError.js';
export class UserController {
  userService;
  constructor() {
    this.userService = new UserService();
  }
  create = async (req, res, next) => {
    try {
      const user = await this.userService.createUser(req.body);
      ApiResponse.success(res, 'User created successfully', user, 201);
    } catch (error) {
      next(error);
    }
  };
  getOne = async (req, res, next) => {
    try {
      const { id } = req.params;
      if (!id) throw new AppError('ID is required', 400);
      const user = await this.userService.getUser(id);
      ApiResponse.success(res, 'User fetched successfully', user);
    } catch (error) {
      next(error);
    }
  };
  getAll = async (req, res, next) => {
    try {
      const page = parseInt(req.query.page) || 1;
      const limit = parseInt(req.query.limit) || 10;
      const { search, role, isVerified } = req.query;

      const filters = { search, role, isVerified };
      const result = await this.userService.getAllUsers(page, limit, filters);
      ApiResponse.success(res, 'Users fetched successfully', result);
    } catch (error) {
      next(error);
    }
  };

  getRoles = async (req, res, next) => {
    try {
      const roles = this.userService.getRoles();
      ApiResponse.success(res, 'Roles fetched successfully', roles);
    } catch (error) {
      next(error);
    }
  };
}
