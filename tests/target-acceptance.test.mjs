import test from 'node:test';
import assert from 'node:assert/strict';
import { paginate } from '../src/paginator.mjs';

test('T1 target acceptance: rejects non-integer or non-positive page numbers with RangeError', () => {
  for (const bad of [0, -1, -50, 1.5, NaN, Infinity, "1", null]) {
    assert.throws(() => paginate([1, 2, 3], bad, 2), RangeError);
  }
});

test('T1 target acceptance: out-of-range positive page returns empty items with valid metadata', () => {
  const res = paginate([1, 2, 3], 4, 2);
  assert.deepEqual(res.items, []);
  assert.equal(res.page, 4);
  assert.equal(res.totalPages, 2);
  assert.equal(res.hasNext, false);
  assert.equal(res.hasPrev, true);
});
