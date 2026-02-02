import mongoose, { Schema } from 'mongoose';

const JobSchema = new Schema(
  {
    customer: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    provider: { type: Schema.Types.ObjectId, ref: 'Provider', required: true },
    service: { type: String, required: true },
    description: { type: String },
    location: { type: String, required: true },
    coordinates: {
      type: { type: String, enum: ['Point'], default: 'Point' },
      coordinates: { type: [Number], required: false },
    },
    scheduledDate: { type: Date, required: true },
    price: { type: Number, required: true },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'completed', 'cancelled'],
      default: 'pending',
    },
  },
  { timestamps: true },
);

JobSchema.index({ provider: 1, status: 1 });
JobSchema.index({ customer: 1 });

export const Job = mongoose.model('Job', JobSchema);
