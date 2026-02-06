import { UserRepository } from './user.repository.js';
import { User } from './user.model.js';
import { AppError } from '../../common/errors/AppError.js';
export class UserService {
  userRepository;
  constructor() {
    this.userRepository = new UserRepository();
  }
  async createUser(userData) {
    const existingUser = await this.userRepository.findByEmail(userData.email);
    if (existingUser) {
      throw new AppError('User already exists', 409);
    }
    return await this.userRepository.create(userData);
  }
  async getUser(id) {
    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new AppError('User not found', 404);
    }
    return user;
  }
  async getAllUsers(page, limit, filters) {
    return await this.userRepository.findAll(page, limit, filters);
  }

  getRoles() {
    return User.schema.path('roles').options.enum;
  }
}
