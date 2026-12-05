import mongoose from 'mongoose';
import crypto from 'crypto';

const adminUserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    passwordHash: { type: String, required: true },
    passwordSalt: { type: String, required: true },
    name: { type: String, default: 'Trivanta Administrator', trim: true },
    role: { type: String, default: 'Super Administrator', trim: true },
    lastLoginAt: { type: Date, default: null },
  },
  { timestamps: true }
);

export function hashPassword(password, existingSalt = null) {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash };
}

export function verifyPassword(password, salt, expectedHash) {
  if (!password || !salt || !expectedHash) return false;
  const computedHex = crypto.scryptSync(String(password), salt, 64).toString('hex');
  const a = Buffer.from(computedHex, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export const AdminUser = mongoose.model('AdminUser', adminUserSchema);
