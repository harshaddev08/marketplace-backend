import jwt from 'jsonwebtoken';
import bcrypt from 'bcryptjs';
import { env } from '../../config/env.js';
import { UserRepository } from '../user/user.repository.js';
import { AppError } from '../../common/errors/AppError.js';
export class AuthService {
  userRepository;
  constructor() {
    this.userRepository = new UserRepository();
  }
  async register(data) {
    const existingUser = await this.userRepository.findByEmail(data.email);
    if (existingUser) {
      throw new AppError('User already exists', 409);
    }
    const hashedPassword = await bcrypt.hash(data.password, 10);
    const user = await this.userRepository.create({
      ...data,
      password: hashedPassword,
    });
    const token = this.generateToken(user._id, user.roles);
    return { user, token };
  }
  async login(data) {
    const userWithPassword = await this.userRepository.findByEmailWithPassword(data.email);
    if (!userWithPassword || !userWithPassword.password) {
      throw new AppError('Invalid credentials', 401);
    }

    const isMatch = await bcrypt.compare(data.password, userWithPassword.password);
    if (!isMatch) {
      throw new AppError('Invalid credentials', 401);
    }

    const user = await this.userRepository.findByEmail(data.email); // Fetch clean user without password
    const token = this.generateToken(user._id, user.roles);

    return { user, token };
  }
  generateToken(userId, roles) {
    return jwt.sign({ id: userId, roles }, env.JWT_SECRET, {
      expiresIn: '7d',
    });
  }
}
