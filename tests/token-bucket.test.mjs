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
  for (const bad of [0, -1, -0.1, NaN, Infinity, -Infinity, '5', null, undefined]) {
    assert.throws(() => createBucket({ capacity: bad, refillPerSec: 1 }), RangeError);
  }
});

test('constructor rejects invalid refillPerSec with RangeError', () => {
  for (const bad of [-0.1, -5, NaN, Infinity, -Infinity, '1', null, undefined]) {
    assert.throws(() => createBucket({ capacity: 5, refillPerSec: bad }), RangeError);
  }
});

test('zero refillPerSec never overflows but refill caps at capacity', () => {
  const b = createBucket({ capacity: 4, refillPerSec: 0 });
  assert.equal(b.consume(4), true);
  assert.equal(b.available(), 0);
  assert.equal(b.refill(100), 0);
});

test('consume rejects negative/NaN/non-finite cost without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  for (const bad of [-1, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.consume(bad), RangeError);
    assert.equal(b.available(), 3);
  }
});

test('refill rejects negative/NaN/non-finite seconds without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  b.consume(2);
  for (const bad of [-1, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.refill(bad), RangeError);
    assert.equal(b.available(), 3);
  }
});
