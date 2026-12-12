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

test('constructor rejects invalid capacity', () => {
  for (const bad of [0, -1, NaN, Infinity, -Infinity, '5', null, undefined]) {
    assert.throws(() => createBucket({ capacity: bad, refillPerSec: 1 }), RangeError);
  }
});

test('constructor rejects invalid refillPerSec', () => {
  for (const bad of [-0.1, -5, NaN, Infinity, -Infinity, '1', null, undefined]) {
    assert.throws(() => createBucket({ capacity: 5, refillPerSec: bad }), RangeError);
  }
});

test('constructor accepts zero refillPerSec', () => {
  const b = createBucket({ capacity: 4, refillPerSec: 0 });
  assert.equal(b.refill(10), 4);
});

test('consume rejects negative/NaN/non-finite cost without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  const before = b.available();
  for (const bad of [-1, NaN, Infinity, -Infinity, '1']) {
    assert.throws(() => b.consume(bad), RangeError);
    assert.equal(b.available(), before);
  }
  assert.equal(b.consume(), true); // default cost = 1 still works
});

test('refill rejects negative/NaN/non-finite seconds without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  const before = b.available();
  for (const bad of [-1, NaN, Infinity, -Infinity, '1']) {
    assert.throws(() => b.refill(bad), RangeError);
    assert.equal(b.available(), before);
  }
  assert.equal(b.refill(1), 5); // partial refill still works
});
