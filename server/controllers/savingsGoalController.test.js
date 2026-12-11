import test, { afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import SavingsGoal from '../models/SavingsGoal.js';
import {
  addContribution,
  createGoal,
  deleteGoal,
  getGoal,
  listGoals,
  updateGoal,
} from './savingsGoalController.js';

const goalId = '672000000000000000000001';
const ownerId = '672000000000000000000002';
const otherUserId = '672000000000000000000003';
const firstRequestId = '8f4cb2ca-0195-4db4-bcd7-4e5010137af1';
const secondRequestId = 'bcd91a81-ff0d-4c62-9daf-c083e7542d56';
const originals = {};
let goals;

function makeGoal(userId = ownerId) {
  return {
    _id: goalId,
    userId,
    title: 'Emergency fund',
    targetAmount: 100,
    savedAmount: 0,
    targetDate: new Date('2027-06-30T00:00:00.000Z'),
    description: '',
    createdAt: new Date('2026-11-08T00:00:00.000Z'),
    updatedAt: new Date('2026-11-08T00:00:00.000Z'),
    contributions: [],
  };
}

function ownedGoal(filter) {
  const goal = goals.get(filter._id);
  return goal?.userId === filter.userId ? goal : null;
}

function mockModelMethod(name, implementation) {
  originals[name] = SavingsGoal[name];
  SavingsGoal[name] = implementation;
}

function invoke(handler, { userId = ownerId, id = goalId, body = {}, requestId } = {}) {
  const req = {
    user: { id: userId },
    params: { id },
    body,
    get: (name) => name.toLowerCase() === 'idempotency-key' ? requestId : undefined,
  };
  const res = {
    statusCode: 200,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(value) {
      this.body = value;
      return this;
    },
  };
  return Promise.resolve(handler(req, res, (error) => { throw error; }))
    .then(() => res);
}

beforeEach(() => {
  goals = new Map([
    [goalId, makeGoal()],
    ['672000000000000000000004', makeGoal(otherUserId)],
  ]);
  mockModelMethod('updateOne', async (filter, update) => {
    const goal = ownedGoal(filter);
    if (!goal || goal.contributions.some((item) => item.requestId === filter['contributions.requestId'].$ne)) {
      return { modifiedCount: 0 };
    }
    goal.savedAmount += update.$inc.savedAmount;
    goal.contributions.push(update.$push.contributions);
    return { modifiedCount: 1 };
  });
  mockModelMethod('findOne', (filter) => {
    const goal = ownedGoal(filter);
    return { lean: async () => goal ? structuredClone(goal) : null };
  });
  mockModelMethod('find', (filter) => ({
    sort() {
      return this;
    },
    lean: async () => [...goals.values()]
      .filter((goal) => goal.userId === filter.userId)
      .map((goal) => structuredClone(goal)),
  }));
  mockModelMethod('create', async (values) => {
    const goal = {
      ...makeGoal(values.userId),
      ...values,
      _id: '672000000000000000000005',
      createdAt: new Date(),
      contributions: [],
    };
    goals.set(goal._id, goal);
    return goal;
  });
  mockModelMethod('findOneAndUpdate', async (filter, update) => {
    const goal = ownedGoal(filter);
    if (!goal) return null;
    Object.assign(goal, update.$set);
    return goal;
  });
  mockModelMethod('findOneAndDelete', async (filter) => {
    const goal = ownedGoal(filter);
    if (!goal) return null;
    goals.delete(filter._id);
    return goal;
  });
});

afterEach(() => {
  for (const [name, method] of Object.entries(originals)) {
    SavingsGoal[name] = method;
  }
}
);

test('contribution records are server-timestamped and idempotent on retry', async () => {
  const first = await invoke(addContribution, {
    body: { amount: 25 },
    requestId: firstRequestId,
  });
  const retry = await invoke(addContribution, {
    body: { amount: 25 },
    requestId: firstRequestId,
  });

  assert.equal(first.statusCode, 200);
  assert.equal(retry.statusCode, 200);
  assert.equal(retry.body.goal.savedAmount, 25);
  assert.equal(retry.body.goal.contributions.length, 1);
  assert.equal(retry.body.goal.contributions[0].requestId, firstRequestId);
  assert.equal(retry.body.goal.contributions[0].amount, 25);
  assert.ok(retry.body.goal.contributions[0].contributedAt instanceof Date);
});

test('reusing a request ID with a different amount returns 409 without changing the goal', async () => {
  await invoke(addContribution, { body: { amount: 25 }, requestId: firstRequestId });
  const conflict = await invoke(addContribution, {
    body: { amount: 30 },
    requestId: firstRequestId,
  });

  assert.equal(conflict.statusCode, 409);
  assert.match(conflict.body.message, /different contribution amount/);
  assert.equal(goals.get(goalId).savedAmount, 25);
  assert.equal(goals.get(goalId).contributions.length, 1);
});

test('simultaneous contributions with distinct request IDs are both recorded', async () => {
  const results = await Promise.all([
    invoke(addContribution, { body: { amount: 25 }, requestId: firstRequestId }),
    invoke(addContribution, { body: { amount: 35 }, requestId: secondRequestId }),
  ]);

  assert.deepEqual(results.map((result) => result.statusCode), [200, 200]);
  assert.equal(goals.get(goalId).savedAmount, 60);
  assert.deepEqual(
    goals.get(goalId).contributions.map((item) => item.requestId).sort(),
    [firstRequestId, secondRequestId].sort(),
  );
});

test('simultaneous duplicate requests create only one contribution', async () => {
  const results = await Promise.all([
    invoke(addContribution, { body: { amount: 25 }, requestId: firstRequestId }),
    invoke(addContribution, { body: { amount: 25 }, requestId: firstRequestId }),
  ]);

  assert.deepEqual(results.map((result) => result.statusCode), [200, 200]);
  assert.equal(goals.get(goalId).savedAmount, 25);
  assert.equal(goals.get(goalId).contributions.length, 1);
});

test('read, update, and delete cannot access another user’s goal', async () => {
  for (const handler of [getGoal, updateGoal, deleteGoal]) {
    const response = await invoke(handler, {
      userId: otherUserId,
      body: { title: 'Attempted change' },
    });
    assert.equal(response.statusCode, 404);
    assert.equal(goals.get(goalId).title, 'Emergency fund');
  }
});

test('contributions to another user’s goal return 404 without modifying it', async () => {
  const response = await invoke(addContribution, {
    userId: otherUserId,
    body: { amount: 50 },
    requestId: firstRequestId,
  });

  assert.equal(response.statusCode, 404);
  assert.equal(goals.get(goalId).savedAmount, 0);
  assert.equal(goals.get(goalId).contributions.length, 0);
});

test('create assigns ownership from the authenticated user and initializes saved amount', async () => {
  const response = await invoke(createGoal, {
    userId: otherUserId,
    body: {
      title: 'New goal',
      targetAmount: 250,
      targetDate: '2027-06-30',
      userId: ownerId,
    },
  });

  assert.equal(response.statusCode, 400);
  assert.equal(goals.has('672000000000000000000005'), false);

  const created = await invoke(createGoal, {
    userId: otherUserId,
    body: {
      title: 'New goal',
      targetAmount: 250,
      targetDate: '2027-06-30',
    },
  });
  assert.equal(created.statusCode, 201);
  assert.equal(created.body.goal.userId, otherUserId);
  assert.equal(created.body.goal.savedAmount, 0);
});

test('goal listing returns only the authenticated user’s goals', async () => {
  const response = await invoke(listGoals, { userId: otherUserId });

  assert.equal(response.statusCode, 200);
  assert.equal(response.body.goals.length, 1);
  assert.equal(response.body.goals[0].userId, otherUserId);
});

test('goal progress caps at the target after an over-target contribution', async () => {
  await invoke(addContribution, {
    body: { amount: 125 },
    requestId: firstRequestId,
  });
  const response = await invoke(getGoal);

  assert.equal(response.body.goal.savedAmount, 125);
  assert.equal(response.body.goal.progressPercent, 100);
  assert.equal(response.body.goal.remainingAmount, 0);
  assert.equal(response.body.goal.isComplete, true);
});
