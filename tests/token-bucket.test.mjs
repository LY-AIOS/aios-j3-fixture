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
  for (const bad of [0, -1, -100, NaN, Infinity, -Infinity, "5", null, undefined]) {
    assert.throws(() => createBucket({ capacity: bad, refillPerSec: 1 }), RangeError);
  }
});

test('constructor rejects invalid refillPerSec with RangeError', () => {
  for (const bad of [-0.1, -5, NaN, Infinity, -Infinity, "1", null, undefined]) {
    assert.throws(() => createBucket({ capacity: 5, refillPerSec: bad }), RangeError);
  }
});

test('valid constructor inputs pass', () => {
  const b = createBucket({ capacity: 4, refillPerSec: 0 });
  assert.equal(b.available(), 4);
  assert.equal(b.refill(10), 4);
});

test('consume rejects negative/NaN/non-finite cost without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  assert.equal(b.available(), 3);
  for (const bad of [-1, -0.1, NaN, Infinity, -Infinity, "1", null]) {
    assert.throws(() => b.consume(bad), RangeError);
    assert.equal(b.available(), 3);
  }
});

test('refill rejects negative/NaN/non-finite seconds without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  assert.equal(b.available(), 3);
  for (const bad of [-1, -0.5, NaN, Infinity, -Infinity, "1", null]) {
    assert.throws(() => b.refill(bad), RangeError);
    assert.equal(b.available(), 3);
  }
});

test('normal refill still works after invalid inputs', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  b.refill(1);
  assert.equal(b.available(), 5);
  b.consume(5);
  assert.equal(b.available(), 0);
  b.refill(2);
  assert.equal(b.available(), 4);
});
