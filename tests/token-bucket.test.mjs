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
  for (const badCap of [0, -1, NaN, Infinity, -Infinity, "5", null, undefined]) {
    assert.throws(() => createBucket({ capacity: badCap, refillPerSec: 1 }), RangeError);
  }
});

test('constructor rejects invalid refillPerSec with RangeError', () => {
  for (const badRefill of [-0.1, -5, NaN, Infinity, -Infinity, "1", null, undefined]) {
    assert.throws(() => createBucket({ capacity: 5, refillPerSec: badRefill }), RangeError);
  }
});

test('consume rejects negative/NaN/non-finite cost without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  assert.equal(b.available(), 3);
  for (const badCost of [-1, NaN, Infinity, -Infinity, "1", null]) {
    assert.throws(() => b.consume(badCost), RangeError);
    assert.equal(b.available(), 3);
  }
});

test('refill rejects negative/NaN/non-finite seconds without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  assert.equal(b.available(), 3);
  for (const badSeconds of [-1, NaN, Infinity, -Infinity, "1", null]) {
    assert.throws(() => b.refill(badSeconds), RangeError);
    assert.equal(b.available(), 3);
  }
});

test('valid inputs still work after rejections', () => {
  const b = createBucket({ capacity: 4, refillPerSec: 0 });
  assert.equal(b.refill(10), 4);
  assert.equal(b.consume(1), true);
  assert.equal(b.consume(0), true);
  assert.equal(b.available(), 3);
  assert.equal(b.refill(0.5), 3);
});
