import mongoose from 'mongoose';
import { expenseCategories } from './Transaction.js';

const budgetSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true, min: 2000, max: 2100 },
  totalBudget: { type: Number, required: true, min: 0 },
  categoryBudgets: [{
    category: { type: String, required: true, enum: expenseCategories },
    limit: { type: Number, required: true, min: 0 },
  }],
}, { timestamps: true });

budgetSchema.index({ userId: 1, year: 1, month: 1 }, { unique: true });

export default mongoose.model('Budget', budgetSchema);
