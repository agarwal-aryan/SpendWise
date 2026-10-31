import mongoose from 'mongoose';
import { expenseCategories, incomeCategories } from '../models/Transaction.js';

export function validTransaction(data) {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Transaction details are required.';
  const { title, amount, type, category, date, description = '', paymentMethod = '' } = data;
  if (typeof title !== 'string' || !title.trim() || title.trim().length > 100) return 'Enter a title of up to 100 characters.';
  if (!Number.isFinite(Number(amount)) || Number(amount) <= 0 || Number(amount) > 1_000_000_000) return 'Amount must be greater than zero.';
  if (!['income', 'expense'].includes(type)) return 'Choose income or expense.';
  const categories = type === 'income' ? incomeCategories : expenseCategories;
  if (!categories.includes(category)) return 'Choose a valid category for this transaction type.';
  if (typeof date !== 'string' || !isValidDateOnly(date)) return 'Choose a valid transaction date.';
  if (typeof description !== 'string' || description.length > 500) return 'Description must be 500 characters or fewer.';
  if (typeof paymentMethod !== 'string' || paymentMethod.length > 40) return 'Payment method must be 40 characters or fewer.';
  return null;
}

export function validId(id) {
  return mongoose.isValidObjectId(id);
}

export function isValidDateOnly(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}
