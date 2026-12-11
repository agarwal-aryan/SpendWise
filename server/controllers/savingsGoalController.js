import SavingsGoal from '../models/SavingsGoal.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import {
  validateContributionInput,
  validateGoalInput,
  validSavingsGoalId,
} from '../utils/savingsGoalValidation.js';

function goalResponse(goal, includeContributions = false) {
  const value = typeof goal.toObject === 'function' ? goal.toObject() : goal;
  const progressPercent = Math.min((value.savedAmount / value.targetAmount) * 100, 100);
  const response = {
    ...value,
    targetDate: new Date(value.targetDate).toISOString().slice(0, 10),
    progressPercent,
    remainingAmount: Math.max(value.targetAmount - value.savedAmount, 0),
    isComplete: value.savedAmount >= value.targetAmount,
  };
  if (!includeContributions) delete response.contributions;
  return response;
}

function editableValues(body) {
  return Object.fromEntries(Object.entries(body).map(([field, value]) => {
    if (field === 'title' || field === 'description') return [field, value.trim()];
    if (field === 'targetAmount') return [field, Number(value)];
    if (field === 'targetDate') return [field, new Date(`${value}T00:00:00.000Z`)];
    return [field, value];
  }));
}

export const listGoals = asyncHandler(async (req, res) => {
  const goals = await SavingsGoal.find({ userId: req.user.id })
    .sort({ targetDate: 1, createdAt: -1 })
    .lean();
  res.json({ goals: goals.map((goal) => goalResponse(goal)) });
});

export const createGoal = asyncHandler(async (req, res) => {
  const error = validateGoalInput(req.body);
  if (error) return res.status(400).json({ message: error });

  const goal = await SavingsGoal.create({
    ...editableValues(req.body),
    userId: req.user.id,
  });
  res.status(201).json({ goal: goalResponse(goal) });
});

export const getGoal = asyncHandler(async (req, res) => {
  if (!validSavingsGoalId(req.params.id)) {
    return res.status(400).json({ message: 'The savings goal ID is invalid.' });
  }
  const goal = await SavingsGoal.findOne({ _id: req.params.id, userId: req.user.id }).lean();
  if (!goal) return res.status(404).json({ message: 'Savings goal not found.' });
  res.json({ goal: goalResponse(goal, true) });
});

export const updateGoal = asyncHandler(async (req, res) => {
  if (!validSavingsGoalId(req.params.id)) {
    return res.status(400).json({ message: 'The savings goal ID is invalid.' });
  }
  const error = validateGoalInput(req.body, { partial: true });
  if (error) return res.status(400).json({ message: error });

  const goal = await SavingsGoal.findOneAndUpdate(
    { _id: req.params.id, userId: req.user.id },
    { $set: editableValues(req.body) },
    { new: true, runValidators: true },
  );
  if (!goal) return res.status(404).json({ message: 'Savings goal not found.' });
  res.json({ goal: goalResponse(goal) });
});

export const addContribution = asyncHandler(async (req, res) => {
  if (!validSavingsGoalId(req.params.id)) {
    return res.status(400).json({ message: 'The savings goal ID is invalid.' });
  }
  const requestId = req.get('Idempotency-Key');
  const error = validateContributionInput(req.body, requestId);
  if (error) return res.status(400).json({ message: error });

  const amount = Number(req.body.amount);
  const contribution = { requestId, amount, contributedAt: new Date() };
  const result = await SavingsGoal.updateOne(
    {
      _id: req.params.id,
      userId: req.user.id,
      'contributions.requestId': { $ne: requestId },
    },
    {
      $inc: { savedAmount: amount },
      $push: { contributions: contribution },
    },
  );

  const goal = await SavingsGoal.findOne({ _id: req.params.id, userId: req.user.id }).lean();
  if (!goal) return res.status(404).json({ message: 'Savings goal not found.' });

  if (result.modifiedCount === 0) {
    const previous = goal.contributions.find((item) => item.requestId === requestId);
    if (!previous) return res.status(404).json({ message: 'Savings goal not found.' });
    if (previous.amount !== amount) {
      return res.status(409).json({
        message: 'This Idempotency-Key was already used with a different contribution amount.',
      });
    }
  }

  res.json({ goal: goalResponse(goal, true) });
});

export const deleteGoal = asyncHandler(async (req, res) => {
  if (!validSavingsGoalId(req.params.id)) {
    return res.status(400).json({ message: 'The savings goal ID is invalid.' });
  }
  const goal = await SavingsGoal.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
  if (!goal) return res.status(404).json({ message: 'Savings goal not found.' });
  res.json({ message: 'Savings goal deleted.' });
});
