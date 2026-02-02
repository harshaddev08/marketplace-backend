import mongoose, { Schema } from 'mongoose';
const ProviderSchema = new Schema(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true, unique: true },
    bio: { type: String },
    phone: { type: String },
    service: { type: String, required: true },
    experience: { type: Number, required: true },
    city: { type: String, required: true },
    status: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    hourlyRate: { type: Number },
    location: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: false }, // Made optional given the form data
    },
    metrics: {
      rating: { type: Number, default: 0 },
      completionRate: { type: Number, default: 0 },
    },
    profileViews: { type: Number, default: 0 },
  },
  { timestamps: true },
);
ProviderSchema.index({ location: '2dsphere' });
export const Provider = mongoose.model('Provider', ProviderSchema);
