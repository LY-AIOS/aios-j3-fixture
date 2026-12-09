import test from 'node:test';
import assert from 'node:assert/strict';
import { paginate } from '../src/paginator.mjs';

test('paginates first page cleanly', () => {
  const res = paginate([1, 2, 3, 4, 5], 1, 2);
  assert.deepEqual(res.items, [1, 2]);
  assert.equal(res.totalPages, 3);
  assert.equal(res.hasNext, true);
  assert.equal(res.hasPrev, false);
});

test('paginates last partial page cleanly', () => {
  const res = paginate([1, 2, 3, 4, 5], 3, 2);
  assert.deepEqual(res.items, [5]);
  assert.equal(res.hasNext, false);
  assert.equal(res.hasPrev, true);
});

test('handles empty array on page 1', () => {
  const res = paginate([], 1, 5);
  assert.deepEqual(res.items, []);
  assert.equal(res.totalPages, 1);
});
