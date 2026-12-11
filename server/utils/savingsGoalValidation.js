import { isValidDateOnly, validId } from './validation.js';

const editableFields = new Set(['title', 'targetAmount', 'targetDate', 'description']);
const protectedFields = new Set([
  'userId',
  'savedAmount',
  'contributions',
  'createdAt',
  'updatedAt',
]);

function isValidAmount(value) {
  const amount = Number(value);
  return Number.isFinite(amount)
    && amount > 0
    && amount <= 1_000_000_000
    && Math.abs(amount * 100 - Math.round(amount * 100)) < 1e-8;
}

export function validateGoalInput(body, { partial = false } = {}) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'Savings goal details are required.';
  }

  if (Object.keys(body).some((field) => protectedFields.has(field))) {
    return 'Ownership, saved amount, contribution history, and timestamps cannot be changed directly.';
  }
  if (Object.keys(body).some((field) => !editableFields.has(field))) {
    return 'The request contains an unsupported savings goal field.';
  }
  if (partial && Object.keys(body).length === 0) {
    return 'Provide at least one savings goal field to update.';
  }

  if (!partial || Object.hasOwn(body, 'title')) {
    if (typeof body.title !== 'string' || !body.title.trim() || body.title.trim().length > 100) {
      return 'Enter a goal title of up to 100 characters.';
    }
  }
  if (!partial || Object.hasOwn(body, 'targetAmount')) {
    if (!isValidAmount(body.targetAmount)) {
      return 'Target amount must be greater than zero, no more than 1,000,000,000, and have at most two decimal places.';
    }
  }
  if (!partial || Object.hasOwn(body, 'targetDate')) {
    if (typeof body.targetDate !== 'string' || !isValidDateOnly(body.targetDate)) {
      return 'Choose a valid target date.';
    }
  }
  if (Object.hasOwn(body, 'description')
    && (typeof body.description !== 'string' || body.description.length > 500)) {
    return 'Description must be 500 characters or fewer.';
  }

  return null;
}

export function validateContributionInput(body, requestId) {
  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return 'A contribution amount is required.';
  }
  if (Object.keys(body).length !== 1 || !Object.hasOwn(body, 'amount')) {
    return 'A contribution can contain only an amount.';
  }
  if (!isValidAmount(body.amount)) {
    return 'Contribution amount must be greater than zero, no more than 1,000,000,000, and have at most two decimal places.';
  }
  if (typeof requestId !== 'string' || !validIdempotencyKey(requestId)) {
    return 'Provide a valid UUID in the Idempotency-Key header.';
  }
  return null;
}

export function validIdempotencyKey(value) {
  return typeof value === 'string'
    && /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(value);
}

export function validSavingsGoalId(id) {
  return validId(id);
}
