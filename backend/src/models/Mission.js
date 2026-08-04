import mongoose from 'mongoose';

const missionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, required: true },
  budget: { type: Number, required: true },
  category: { type: String, required: true },
  city: { type: String, enum: ['Brazzaville', 'Pointe-Noire'], required: true },
  startDate: Date,
  endDate: Date,
  deadline: Date,
  client: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  selectedTalent: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  status: {
    type: String,
    enum: ['open', 'assigned', 'pending_payment', 'in_progress', 'pending_release', 'completed', 'cancelled'],
    default: 'open'
  },
  clientAcceptedAt: Date,
  talentAcceptedAt: Date,
  clientCompletedAt: Date,
  talentCompletedAt: Date,
  paymentTransaction: { type: mongoose.Schema.Types.ObjectId, ref: 'Transaction' },
  candidatesCount: { type: Number, default: 0 },
  commission: {
    grossAmount: Number,
    platformFee: Number,
    talentNetAmount: Number,
    currency: { type: String, default: 'XAF' }
  }
}, { timestamps: true });

export default mongoose.model('Mission', missionSchema);
