import mongoose from 'mongoose';

const conversationSchema = new mongoose.Schema({
  participants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }],
  mission: { type: mongoose.Schema.Types.ObjectId, ref: 'Mission' },
  lastMessage: { type: mongoose.Schema.Types.ObjectId, ref: 'Message' },
  lastMessageAt: Date
}, { timestamps: true });

conversationSchema.index({ participants: 1, mission: 1 });

export default mongoose.model('Conversation', conversationSchema);
