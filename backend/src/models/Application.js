import mongoose from 'mongoose';

const applicationSchema = new mongoose.Schema({
  mission: { type: mongoose.Schema.Types.ObjectId, ref: 'Mission', required: true },
  student: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  message: { type: String, required: true },
  proposedPrice: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'client_accepted', 'talent_confirmed', 'rejected'], default: 'pending' }
}, { timestamps: true });

applicationSchema.index({ mission: 1, student: 1 }, { unique: true });

export default mongoose.model('Application', applicationSchema);
