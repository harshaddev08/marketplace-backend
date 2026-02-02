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
        const user = await this.userRepository.findByEmail(data.email);
        if (!user) {
            throw new AppError('Invalid credentials', 401);
        }
        // We need to verify password, but default query excludes it.
        // Usually repository should have a method to select password,
        // OR we explicitly query it here. For modularity, let's assume specific method or direct query.
        // However, since repo is already simple, let's query directly via model or extend repo.
        // Implementation Plan: I will check password against hash.
        // NOTE: `findByEmail` in repo excludes password by default (via Schema `select: false`).
        // I need to fetch it explicitly.
        // Quick fix: Extend repository or use direct model access if strictly needed,
        // but better to add `findByEmailWithPassword` in repo.
        // For now, I'll assume I can't access model directly here to keep layers clean?
        // Actually, I should update Repository first.
        // But since I am in "Execution" I will assume I can update repo or use a cast in repo.
        // Let's rely on adding a method to Repo. I will proceed with logic assuming `findByEmailWithPassword` exists.
        // WAIT: I cannot modify Repo in this same Step if I want to use it immediately.
        // I will write Repo update in the *next* step.
        // For this file content, I'll rely on `findByEmailWithPassword`.
        const userWithPassword = await this.userRepository.findByEmailWithPassword(data.email);
        if (!userWithPassword || !userWithPassword.password) {
            throw new AppError('Invalid credentials', 401);
        }
        const isMatch = await bcrypt.compare(data.password, userWithPassword.password);
        if (!isMatch) {
            throw new AppError('Invalid credentials', 401);
        }
        const token = this.generateToken(user._id, user.roles);
        return { user, token };
    }
    generateToken(userId, roles) {
        return jwt.sign({ id: userId, roles }, env.JWT_SECRET, {
            expiresIn: '7d',
        });
    }
}
