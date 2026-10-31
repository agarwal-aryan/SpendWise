
import Transaction from '../models/Transaction.js';
import { asyncHandler } from '../utils/asyncHandler.js';

// Use local calendar month boundaries.
function monthWindow(monthOffset = 0) {
  const now = new Date();

  const start = new Date(
    now.getFullYear(),
    now.getMonth() + monthOffset,
    1
  );

  const end = new Date(
    now.getFullYear(),
    now.getMonth() + monthOffset + 1,
    1
  );

  return { start, end };
}

export const summary = asyncHandler(async (req, res) => {
  const { start, end } = monthWindow();

  const [totals, monthlyTotals, recentTransactions] =
    await Promise.all([
      Transaction.aggregate([
        { $match: { userId: req.user._id } },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' }
          }
        }
      ]),

      Transaction.aggregate([
        {
          $match: {
            userId: req.user._id,
            date: { $gte: start, $lt: end }
          }
        },
        {
          $group: {
            _id: '$type',
            total: { $sum: '$amount' }
          }
        }
      ]),

      Transaction.find({ userId: req.user._id })
        .sort({ date: -1 })
        .limit(6)
        .lean()
    ]);

  const all = Object.fromEntries(
    totals.map(({ _id, total }) => [_id, total])
  );

  const month = Object.fromEntries(
    monthlyTotals.map(({ _id, total }) => [_id, total])
  );

  const income = all.income || 0;
  const expenses = all.expense || 0;

  const monthlyIncome = month.income || 0;
  const monthlyExpenses = month.expense || 0;

  res.json({
    balance: income - expenses,
    totalIncome: income,
    totalExpenses: expenses,
    monthlyIncome,
    monthlyExpenses,
    monthlySavings: monthlyIncome - monthlyExpenses,
    recentTransactions
  });
});

export const monthly = asyncHandler(async (req, res) => {
  const { start } = monthWindow(-5);

  const results = await Transaction.aggregate([
    {
      $match: {
        userId: req.user._id,
        date: { $gte: start }
      }
    },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type'
        },
        total: { $sum: '$amount' }
      }
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } }
  ]);

  const data = Array.from({ length: 6 }, (_, index) => {
    const { start: monthStart } = monthWindow(index - 5);

    const monthNumber = monthStart.getMonth() + 1;
    const year = monthStart.getFullYear();

    const values = results.filter(
      row =>
        row._id.month === monthNumber &&
        row._id.year === year
    );

    return {
      month: monthStart.toLocaleString('en', {
        month: 'short'
      }),
      income: values.find(
        row => row._id.type === 'income'
      )?.total || 0,
      expenses: values.find(
        row => row._id.type === 'expense'
      )?.total || 0
    };
  });

  res.json({ monthly: data });
});

export const categories = asyncHandler(async (req, res) => {
  const { start, end } = monthWindow();

  const data = await Transaction.aggregate([
    {
      $match: {
        userId: req.user._id,
        type: 'expense',
        date: { $gte: start, $lt: end }
      }
    },
    {
      $group: {
        _id: '$category',
        total: { $sum: '$amount' }
      }
    },
    { $sort: { total: -1 } }
  ]);

  res.json({
    categories: data.map(({ _id, total }) => ({
      category: _id,
      amount: total
    }))
  });
});
