import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import crypto from 'crypto';

const userSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  phoneWhatsApp: { type: String, required: true },
  passwordHash: { type: String, required: true },
  role: { type: String, enum: ['student', 'client', 'company', 'admin'], required: true },
  city: { type: String, enum: ['Brazzaville', 'Pointe-Noire'], required: true },
  avatarUrl: String,
  educationLevel: String,
  studyField: String,
  skills: [String],
  bio: String,
  portfolio: [{ title: String, url: String, description: String }],
  availability: { type: String, default: 'Disponible' },
  completedMissions: { type: Number, default: 0 },
  ratingAverage: { type: Number, default: 0 },
  ratingCount: { type: Number, default: 0 },
  badges: [String],
  premiumPlan: { type: String, enum: ['free', 'bronze', 'gold'], default: 'free' },
  premiumRank: { type: Number, default: 0 },
  isVerified: { type: Boolean, default: false },
  status: { type: String, enum: ['active', 'banned'], default: 'active' },
  resetPasswordToken: String,
  resetPasswordExpires: Date
}, { timestamps: true });

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.passwordHash);
};

userSchema.statics.hashPassword = function hashPassword(password) {
  return bcrypt.hash(password, 12);
};

userSchema.methods.createPasswordResetToken = function createPasswordResetToken() {
  const token = crypto.randomBytes(32).toString('hex');
  this.resetPasswordToken = crypto.createHash('sha256').update(token).digest('hex');
  this.resetPasswordExpires = new Date(Date.now() + 30 * 60 * 1000);
  return token;
};

export default mongoose.model('User', userSchema);
