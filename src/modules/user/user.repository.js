import { User } from './user.model.js';
export class UserRepository {
  async create(userData) {
    return await User.create(userData);
  }
  async findById(id) {
    return await User.findById(id);
  }
  async findByEmail(email) {
    return await User.findOne({ email });
  }
  async findByEmailWithPassword(email) {
    return await User.findOne({ email }).select('+password');
  }
  async findAll() {
    return await User.find();
  }

  async update(id, data) {
    return await User.findByIdAndUpdate(id, data, { new: true });
  }
}
