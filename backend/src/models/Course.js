import mongoose from 'mongoose';

const courseSchema = new mongoose.Schema({
  teacher: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  category: { type: String, enum: ['Mathématiques', 'Physique', 'Anglais', 'Français', 'Informatique', 'Programmation'], required: true },
  city: { type: String, enum: ['Brazzaville', 'Pointe-Noire'], required: true },
  hourlyPrice: { type: Number, required: true },
  availability: String,
  description: String,
  status: { type: String, enum: ['active', 'paused'], default: 'active' }
}, { timestamps: true });

export default mongoose.model('Course', courseSchema);
