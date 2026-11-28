import mongoose from 'mongoose';

const adminSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    passwordHash: { type: String, required: true, select: false },
    // `unique` on a single-value enum guarantees at most ONE admin document at the database level.
    role: { type: String, enum: ['admin'], default: 'admin', unique: true, immutable: true },
    mustChangePassword: { type: Boolean, default: true },
    tokenVersion: { type: Number, default: 0 }, // bump to invalidate all issued JWTs (logout / password change)
    lastLogin: Date,
  },
  { timestamps: true }
);

export default mongoose.model('Admin', adminSchema);
