import test from 'node:test';
import assert from 'node:assert/strict';
import { createBucket } from '../src/token-bucket.mjs';

test('consumes and refills up to capacity', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(3), true);
  assert.equal(b.available(), 2);
  assert.equal(b.consume(3), false);
  assert.equal(b.refill(10), 5);
});

test('constructor rejects invalid capacity with RangeError', () => {
  for (const bad of [0, -1, -0.5, NaN, Infinity, -Infinity, '5', null, undefined]) {
    assert.throws(() => createBucket({ capacity: bad, refillPerSec: 1 }), RangeError);
  }
});

test('constructor rejects invalid refillPerSec with RangeError', () => {
  for (const bad of [-0.1, -5, NaN, Infinity, -Infinity, '1', null, undefined]) {
    assert.throws(() => createBucket({ capacity: 5, refillPerSec: bad }), RangeError);
  }
  // zero refill rate is valid
  const zero = createBucket({ capacity: 4, refillPerSec: 0 });
  assert.equal(zero.refill(10), 4);
});

test('consume rejects negative/NaN/non-finite/non-number cost without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  for (const bad of [-1, -0.5, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.consume(bad), RangeError);
    assert.equal(b.available(), 3);
  }
  // valid edge: zero cost is a no-op success
  assert.equal(b.consume(0), true);
  assert.equal(b.available(), 3);
});

test('refill rejects negative/NaN/non-finite/non-number seconds without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(1), true);
  for (const bad of [-1, -0.5, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.refill(bad), RangeError);
    assert.equal(b.available(), 4);
  }
  // valid edge: zero seconds is a no-op
  assert.equal(b.refill(0), 4);
});

test('rejected consume attempts leave state untouched across calls', () => {
  const b = createBucket({ capacity: 3, refillPerSec: 1 });
  assert.throws(() => b.consume(-2), RangeError);
  assert.throws(() => b.refill(NaN), RangeError);
  assert.equal(b.consume(3), true);
  assert.equal(b.available(), 0);
});
