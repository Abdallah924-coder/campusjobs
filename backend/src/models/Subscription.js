import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  plan: { type: String, enum: ['bronze', 'gold'], required: true },
  price: { type: Number, required: true },
  status: { type: String, enum: ['pending_payment', 'active', 'expired', 'cancelled'], default: 'pending_payment' },
  startsAt: { type: Date, default: Date.now },
  endsAt: Date
}, { timestamps: true });

export default mongoose.model('Subscription', subscriptionSchema);
