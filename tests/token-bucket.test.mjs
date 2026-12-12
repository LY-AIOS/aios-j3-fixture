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

test('regression: constructor rejects invalid capacity or refillPerSec', () => {
  for (const badCap of [0, -1, NaN, Infinity, -Infinity, '5', null, undefined]) {
    assert.throws(() => createBucket({ capacity: badCap, refillPerSec: 1 }), RangeError);
  }
  for (const badRefill of [-0.1, -5, NaN, Infinity, -Infinity, '1', null, undefined]) {
    assert.throws(() => createBucket({ capacity: 5, refillPerSec: badRefill }), RangeError);
  }
  assert.throws(() => createBucket(), RangeError);
  const ok = createBucket({ capacity: 1, refillPerSec: 0 });
  assert.equal(ok.available(), 1);
});

test('regression: consume/refill reject invalid input without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  for (const bad of [-1, -0.5, NaN, Infinity, -Infinity, '1', null, undefined]) {
    assert.throws(() => b.refill(bad), RangeError);
    assert.equal(b.available(), 3);
  }
  for (const bad of [-1, -0.5, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.consume(bad), RangeError);
    assert.equal(b.available(), 3);
  }
  assert.equal(b.refill(1), 5);
  assert.equal(b.consume(0), true);
  assert.equal(b.available(), 5);
});
