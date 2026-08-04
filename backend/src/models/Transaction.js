import mongoose from 'mongoose';

const transactionSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  mission: { type: mongoose.Schema.Types.ObjectId, ref: 'Mission' },
  subscription: { type: mongoose.Schema.Types.ObjectId, ref: 'Subscription' },
  provider: { type: String, enum: ['mtn_momo', 'usdt_bep20'], required: true },
  type: { type: String, enum: ['mission_escrow', 'subscription', 'payout'], required: true },
  amount: { type: Number, required: true },
  currency: { type: String, default: 'XAF' },
  status: { type: String, enum: ['pending_review', 'verified', 'released', 'rejected'], default: 'pending_review' },
  externalReference: String,
  paymentProof: {
    payerName: String,
    payerPhone: String,
    txReference: String,
    proofImageUrl: String,
    note: String
  },
  verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  releasedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  rejectedReason: String,
  metadata: Object
}, { timestamps: true });

export default mongoose.model('Transaction', transactionSchema);
