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

// Regression tests: constructor input validation
test('constructor rejects invalid capacity with RangeError', () => {
  for (const bad of [0, -1, -0.5, NaN, Infinity, -Infinity, '5', null, undefined]) {
    assert.throws(() => createBucket({ capacity: bad, refillPerSec: 1 }), RangeError);
  }
});

test('constructor rejects invalid refillPerSec with RangeError', () => {
  for (const bad of [-0.1, -5, NaN, Infinity, -Infinity, '1', null, undefined]) {
    assert.throws(() => createBucket({ capacity: 5, refillPerSec: bad }), RangeError);
  }
  // zero is valid
  const b = createBucket({ capacity: 4, refillPerSec: 0 });
  assert.equal(b.refill(100), 4);
});

// Regression tests: consume input validation
test('consume rejects negative/NaN/non-finite/non-number cost without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  b.consume(1);
  const snapshot = b.available();
  for (const bad of [-1, -0.001, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.consume(bad), RangeError);
    assert.equal(b.available(), snapshot);
  }
  // valid edge: zero cost succeeds
  assert.equal(b.consume(0), true);
  assert.equal(b.available(), snapshot);
});

// Regression tests: refill input validation
test('refill rejects negative/NaN/non-finite/non-number seconds without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  b.consume(2);
  const snapshot = b.available();
  for (const bad of [-1, -0.5, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.refill(bad), RangeError);
    assert.equal(b.available(), snapshot);
  }
  // valid edge: zero seconds is a no-op
  assert.equal(b.refill(0), snapshot);
});
