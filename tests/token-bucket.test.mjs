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

test('regression: constructor rejects invalid capacity/refillPerSec', () => {
  for (const badCap of [0, -1, -0, NaN, Infinity, -Infinity, '5', null, undefined]) {
    assert.throws(
      () => createBucket({ capacity: badCap, refillPerSec: 1 }),
      RangeError,
      `capacity=${String(badCap)}`,
    );
  }
  for (const badRefill of [-0.1, NaN, Infinity, -Infinity, '1', null, undefined]) {
    assert.throws(
      () => createBucket({ capacity: 5, refillPerSec: badRefill }),
      RangeError,
      `refillPerSec=${String(badRefill)}`,
    );
  }
});

test('regression: consume/refill reject invalid inputs without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  assert.equal(b.available(), 3);
  for (const badCost of [-1, -0.5, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.consume(badCost), RangeError);
    assert.equal(b.available(), 3);
  }
  for (const badSeconds of [-1, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.refill(badSeconds), RangeError);
    assert.equal(b.available(), 3);
  }
  assert.equal(b.consume(0), true);
  assert.equal(b.refill(0), 3);
});

test('regression: refillPerSec of 0 keeps bucket static', () => {
  const b = createBucket({ capacity: 4, refillPerSec: 0 });
  assert.equal(b.consume(4), true);
  assert.equal(b.refill(100), 0);
  assert.equal(b.available(), 0);
  assert.equal(createBucket({ capacity: 4, refillPerSec: 0 }).refill(10), 4);
});
