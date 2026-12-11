import test from 'node:test';
import assert from 'node:assert/strict';
import {
  validateContributionInput,
  validateGoalInput,
  validIdempotencyKey,
} from './savingsGoalValidation.js';

const validGoal = {
  title: 'Emergency fund',
  targetAmount: 100000,
  targetDate: '2027-06-30',
  description: 'Build a safety cushion',
};
const requestId = '8f4cb2ca-0195-4db4-bcd7-4e5010137af1';

test('accepts a valid savings goal and partial edits', () => {
  assert.equal(validateGoalInput(validGoal), null);
  assert.equal(validateGoalInput({ title: 'Updated goal' }, { partial: true }), null);
});

test('rejects invalid goal fields, amounts, dates, and protected properties', () => {
  assert.match(validateGoalInput(null), /details are required/);
  assert.match(validateGoalInput({ ...validGoal, title: ' ' }), /goal title/);
  assert.match(validateGoalInput({ ...validGoal, targetAmount: 0 }), /Target amount/);
  assert.match(validateGoalInput({ ...validGoal, targetAmount: 1.005 }), /Target amount/);
  assert.match(validateGoalInput({ ...validGoal, targetAmount: 1_000_000_001 }), /Target amount/);
  assert.match(validateGoalInput({ ...validGoal, targetDate: '2026-02-31' }), /target date/);
  assert.match(validateGoalInput({ ...validGoal, description: 'x'.repeat(501) }), /500 characters/);
  assert.match(validateGoalInput({ ...validGoal, savedAmount: 500 }), /cannot be changed directly/);
  assert.match(validateGoalInput({ ...validGoal, userId: 'another-user' }), /cannot be changed directly/);
  assert.match(validateGoalInput({ ...validGoal, unknown: true }), /unsupported/);
  assert.match(validateGoalInput({}, { partial: true }), /at least one/);
});

test('validates contribution amount and UUID idempotency key', () => {
  assert.equal(validateContributionInput({ amount: 125.5 }, requestId), null);
  assert.match(validateContributionInput({ amount: 0 }, requestId), /Contribution amount/);
  assert.match(validateContributionInput({ amount: 1.001 }, requestId), /Contribution amount/);
  assert.match(validateContributionInput({ amount: 1 }, ''), /Idempotency-Key/);
  assert.match(validateContributionInput({ amount: 1, savedAmount: 10 }, requestId), /only an amount/);
  assert.equal(validIdempotencyKey(requestId), true);
  assert.equal(validIdempotencyKey('not-a-uuid'), false);
});
