import test from 'node:test';
import assert from 'node:assert/strict';
import { validTransaction } from './validation.js';
import { validateBudget } from '../controllers/budgetController.js';

const validExpense = {
  title: 'Market',
  amount: 32.5,
  type: 'expense',
  category: 'Food',
  date: '2026-10-12',
};

test('accepts a valid transaction', () => {
  assert.equal(validTransaction(validExpense), null);
});

test('rejects invalid amount and type-specific category combinations', () => {
  assert.match(validTransaction({ ...validExpense, amount: 0 }), /greater than zero/);
  assert.match(validTransaction({ ...validExpense, category: 'Salary' }), /valid category/);
});

test('requires a transaction object and valid date', () => {
  assert.match(validTransaction(null), /details are required/);
  assert.match(validTransaction({ ...validExpense, date: 'not-a-date' }), /valid transaction date/);
  assert.match(validTransaction({ ...validExpense, date: '2026-02-31' }), /valid transaction date/);
});

test('accepts a budget with unique category limits', () => {
  assert.equal(validateBudget({
    month: 10,
    year: 2026,
    totalBudget: 1800,
    categoryBudgets: [{ category: 'Food', limit: 450 }, { category: 'Bills', limit: 700 }],
  }), null);
});

test('rejects duplicate categories and negative budget values', () => {
  const duplicate = validateBudget({
    month: 10,
    year: 2026,
    totalBudget: 1800,
    categoryBudgets: [{ category: 'Food', limit: 450 }, { category: 'Food', limit: 200 }],
  });
  assert.match(duplicate, /unique/);
  assert.match(validateBudget({ month: 10, year: 2026, totalBudget: -1 }), /cannot be negative/);
});

test('rejects malformed category budget entries with a validation message', () => {
  assert.match(validateBudget({ month: 10, year: 2026, totalBudget: 100, categoryBudgets: [null] }), /invalid/);
});
