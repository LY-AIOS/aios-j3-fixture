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
  for (const capacity of [0, -1, NaN, Infinity, -Infinity, '5', null]) {
    assert.throws(
      () => createBucket({ capacity, refillPerSec: 1 }),
      RangeError
    );
  }
});

test('constructor rejects invalid refillPerSec with RangeError', () => {
  for (const refillPerSec of [-1, -0.5, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(
      () => createBucket({ capacity: 5, refillPerSec }),
      RangeError
    );
  }
});

test('constructor allows valid capacity and zero refillPerSec', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 0 });
  assert.equal(b.available(), 5);
  assert.equal(b.refill(10), 5);
});

test('consume() rejects negative/NaN/non-finite costs without mutating tokens', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  for (const cost of [-1, -0.5, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.consume(cost), RangeError);
    assert.equal(b.available(), 5);
  }
  // valid costs still work after rejected calls
  assert.equal(b.consume(2), true);
  assert.equal(b.available(), 3);
});

test('refill() rejects negative/NaN/non-finite seconds without mutating tokens', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  for (const seconds of [-1, -0.25, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.refill(seconds), RangeError);
    assert.equal(b.available(), 5);
  }
  // valid refills still work after rejected calls and never exceed capacity
  assert.equal(b.refill(1), 5);
  assert.equal(b.available(), 5);
});

test('consume() default cost of 1 continues to work', () => {
  const b = createBucket({ capacity: 3, refillPerSec: 1 });
  assert.equal(b.consume(), true);
  assert.equal(b.available(), 2);
});
