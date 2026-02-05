import mongoose, { Schema } from 'mongoose';

const ServiceSchema = new Schema(
  {
    provider: { type: Schema.Types.ObjectId, ref: 'Provider', required: true },
    name: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    duration: { type: Number, required: true }, // in minutes
    category: { type: String, required: true },
    isActive: { type: Boolean, default: true },
    isPrimary: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Index to quickly find services by provider
ServiceSchema.index({ provider: 1 });

export const Service = mongoose.model('Service', ServiceSchema);
