import mongoose from 'mongoose';

export const expenseCategories = [
  'Food', 'Shopping', 'Transportation', 'Education', 'Entertainment',
  'Healthcare', 'Bills', 'Travel', 'Others',
];
export const incomeCategories = [
  'Salary', 'Freelancing', 'Business', 'Investments', 'Allowance', 'Others',
];

const transactionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
  title: { type: String, required: true, trim: true, minlength: 1, maxlength: 100 },
  amount: { type: Number, required: true, min: 0.01, max: 1_000_000_000 },
  type: { type: String, required: true, enum: ['income', 'expense'] },
  category: { type: String, required: true, trim: true, maxlength: 40 },
  date: { type: Date, required: true },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  paymentMethod: { type: String, trim: true, maxlength: 40, default: '' },
}, { timestamps: true });

transactionSchema.index({ userId: 1, date: -1 });
transactionSchema.index({ userId: 1, type: 1, category: 1 });
transactionSchema.pre('validate', function validateCategory(next) {
  const allowed = this.type === 'income' ? incomeCategories : expenseCategories;
  if (!allowed.includes(this.category)) {
    this.invalidate('category', 'Choose a category that matches the transaction type.');
  }
  next();
});

export default mongoose.model('Transaction', transactionSchema);
