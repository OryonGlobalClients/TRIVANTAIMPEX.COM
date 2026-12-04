import mongoose from 'mongoose';

const inquirySchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    companyName: { type: String, default: '', trim: true },
    phone: { type: String, required: true, trim: true },
    email: { type: String, required: true, trim: true },
    serviceRequired: { type: String, default: '', trim: true },
    siteLocation: { type: String, required: true, trim: true },
    estimatedRequirement: { type: String, default: '', trim: true },
    message: { type: String, default: '', trim: true },
    status: {
      type: String,
      enum: ['New', 'Contacted', 'In Progress', 'Closed'],
      default: 'New',
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      transform: (_, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        return ret;
      },
    },
  }
);

export const Inquiry = mongoose.model('Inquiry', inquirySchema);
