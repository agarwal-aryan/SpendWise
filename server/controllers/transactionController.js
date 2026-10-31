import Transaction from '../models/Transaction.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { isValidDateOnly, validId, validTransaction } from '../utils/validation.js';

export const listTransactions = asyncHandler(async (req, res) => {
  const { type, category, search, startDate, endDate, sort = 'date_desc' } = req.query;
  const filter = { userId: req.user.id };
  if (type) {
    if (!['income', 'expense'].includes(type)) return res.status(400).json({ message: 'Invalid transaction type filter.' });
    filter.type = type;
  }
  if (category) filter.category = category;
  if (startDate || endDate) {
    filter.date = {};
    if (startDate) {
      if (typeof startDate !== 'string' || !isValidDateOnly(startDate)) return res.status(400).json({ message: 'Start date filter must be a valid date.' });
      filter.date.$gte = new Date(`${startDate}T00:00:00.000Z`);
    }
    if (endDate) {
      if (typeof endDate !== 'string' || !isValidDateOnly(endDate)) return res.status(400).json({ message: 'End date filter must be a valid date.' });
      filter.date.$lte = new Date(`${endDate}T23:59:59.999Z`);
    }
  }
  if (search) {
    if (typeof search !== 'string' || search.length > 100) return res.status(400).json({ message: 'Search query is too long.' });
    filter.$or = ['title', 'description', 'category'].map((field) => ({
      [field]: { $regex: search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), $options: 'i' },
    }));
  }
  const sortOptions = { date_desc: { date: -1 }, date_asc: { date: 1 }, amount_desc: { amount: -1 }, amount_asc: { amount: 1 } };
  if (!sortOptions[sort]) return res.status(400).json({ message: 'Invalid sort option.' });
  const transactions = await Transaction.find(filter).sort(sortOptions[sort]).limit(500).lean();
  res.json({ transactions });
});

export const createTransaction = asyncHandler(async (req, res) => {
  const error = validTransaction(req.body);
  if (error) return res.status(400).json({ message: error });
  const transaction = await Transaction.create({ ...req.body, amount: Number(req.body.amount), userId: req.user.id });
  res.status(201).json({ transaction });
});

export const updateTransaction = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'The transaction ID is invalid.' });
  const error = validTransaction(req.body);
  if (error) return res.status(400).json({ message: error });
  const transaction = await Transaction.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { ...req.body, amount: Number(req.body.amount) },
    { new: true, runValidators: true },
  );
  if (!transaction) return res.status(404).json({ message: 'Transaction not found.' });
  res.json({ transaction });
});

export const deleteTransaction = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'The transaction ID is invalid.' });
  const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!transaction) return res.status(404).json({ message: 'Transaction not found.' });
  res.json({ message: 'Transaction deleted.' });
});
