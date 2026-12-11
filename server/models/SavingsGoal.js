import mongoose from 'mongoose';

const contributionSchema = new mongoose.Schema({
  requestId: { type: String, required: true },
  amount: { type: Number, required: true, min: 0.01, max: 1_000_000_000 },
  contributedAt: { type: Date, required: true, default: Date.now },
}, { _id: false });

const savingsGoalSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
  targetAmount: { type: Number, required: true, min: 0.01, max: 1_000_000_000 },
  savedAmount: { type: Number, required: true, min: 0, default: 0 },
  targetDate: { type: Date, required: true },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  contributions: { type: [contributionSchema], default: [] },
}, { timestamps: true });

savingsGoalSchema.index({ userId: 1, targetDate: 1 });

export default mongoose.model('SavingsGoal', savingsGoalSchema);
