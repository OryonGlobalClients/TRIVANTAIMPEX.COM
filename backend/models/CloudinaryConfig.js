import mongoose from 'mongoose';

const cloudinaryConfigSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, default: 'main' },
    cloudName: { type: String, default: '', trim: true },
    apiKey: { type: String, default: '', trim: true },
    apiSecret: { type: String, default: '', trim: true },
    folder: { type: String, default: 'trivanta-impex', trim: true },
    connected: { type: Boolean, default: false },
    lastTestedAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export const CloudinaryConfig = mongoose.model('CloudinaryConfig', cloudinaryConfigSchema);
