import Budget from '../models/Budget.js';
import Transaction from '../models/Transaction.js';
import { expenseCategories } from '../models/Transaction.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { validId } from '../utils/validation.js';

export function validateBudget(body) {
  const { month, year, totalBudget, categoryBudgets = [] } = body || {};
  if (!Number.isInteger(Number(month)) || Number(month) < 1 || Number(month) > 12) return 'Choose a valid budget month.';
  if (!Number.isInteger(Number(year)) || Number(year) < 2000 || Number(year) > 2100) return 'Choose a valid budget year.';
  if (!Number.isFinite(Number(totalBudget)) || Number(totalBudget) < 0) return 'Total budget cannot be negative.';
  if (!Array.isArray(categoryBudgets) || categoryBudgets.length > expenseCategories.length) return 'Category budgets are invalid.';
  const categories = new Set();
  for (const item of categoryBudgets) {
    if (!item || typeof item !== 'object' || Array.isArray(item)) return 'Category budgets are invalid.';
    if (!expenseCategories.includes(item.category) || categories.has(item.category)) return 'Choose unique, valid expense categories.';
    if (!Number.isFinite(Number(item.limit)) || Number(item.limit) < 0) return 'Category budget limits cannot be negative.';
    categories.add(item.category);
  }
  return null;
}

async function withSpending(budget) {
  if (!budget) return null;
  const start = new Date(Date.UTC(budget.year, budget.month - 1, 1));
  const end = new Date(Date.UTC(budget.year, budget.month, 1));
  const [total, grouped] = await Promise.all([
    Transaction.aggregate([
      { $match: { userId: budget.userId, type: 'expense', date: { $gte: start, $lt: end } } },
      { $group: { _id: null, amount: { $sum: '$amount' } } },
    ]),
    Transaction.aggregate([
      { $match: { userId: budget.userId, type: 'expense', date: { $gte: start, $lt: end } } },
      { $group: { _id: '$category', amount: { $sum: '$amount' } } },
    ]),
  ]);
  const spentByCategory = Object.fromEntries(grouped.map((item) => [item._id, item.amount]));
  return {
    ...budget.toObject(),
    spent: total[0]?.amount || 0,
    remaining: budget.totalBudget - (total[0]?.amount || 0),
    categoryBudgets: budget.categoryBudgets.map((item) => ({
      ...item.toObject(),
      spent: spentByCategory[item.category] || 0,
      remaining: item.limit - (spentByCategory[item.category] || 0),
    })),
  };
}

export const listBudgets = asyncHandler(async (req, res) => {
  const budgets = await Budget.find({ userId: req.user.id }).sort({ year: -1, month: -1 }).limit(24);
  const result = await Promise.all(budgets.map(withSpending));
  res.json({ budgets: result });
});

export const saveBudget = asyncHandler(async (req, res) => {
  const error = validateBudget(req.body);
  if (error) return res.status(400).json({ message: error });
  const { month, year, totalBudget, categoryBudgets } = req.body;
  const budget = await Budget.findOneAndUpdate(
    { userId: req.user.id, month: Number(month), year: Number(year) },
    { totalBudget: Number(totalBudget), categoryBudgets: categoryBudgets.map(({ category, limit }) => ({ category, limit: Number(limit) })) },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true },
  );
  res.status(200).json({ budget: await withSpending(budget) });
});

export const updateBudget = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'The budget ID is invalid.' });
  const error = validateBudget(req.body);
  if (error) return res.status(400).json({ message: error });
  const { month, year, totalBudget, categoryBudgets } = req.body;
  const budget = await Budget.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { month: Number(month), year: Number(year), totalBudget: Number(totalBudget), categoryBudgets },
    { new: true, runValidators: true },
  );
  if (!budget) return res.status(404).json({ message: 'Budget not found.' });
  res.json({ budget: await withSpending(budget) });
});

export const deleteBudget = asyncHandler(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ message: 'The budget ID is invalid.' });
  const budget = await Budget.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!budget) return res.status(404).json({ message: 'Budget not found.' });
  res.json({ message: 'Budget deleted.' });
});
