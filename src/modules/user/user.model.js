import mongoose, { Schema } from 'mongoose';
const UserSchema = new Schema({
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, select: false },
    roles: {
        type: [String],
        enum: ['user', 'provider', 'admin'],
        default: ['user'],
    },
    isVerified: { type: Boolean, default: false },
}, { timestamps: true });
export const User = mongoose.model('User', UserSchema);
