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

test('regression: constructor rejects invalid capacity and refillPerSec with RangeError', () => {
  for (const bad of [0, -1, -0.5, NaN, Infinity, -Infinity, '5', null, undefined]) {
    assert.throws(() => createBucket({ capacity: bad, refillPerSec: 1 }), RangeError, `capacity=${String(bad)}`);
  }
  for (const bad of [-0.1, -5, NaN, Infinity, -Infinity, '1', null, undefined]) {
    assert.throws(() => createBucket({ capacity: 5, refillPerSec: bad }), RangeError, `refillPerSec=${String(bad)}`);
  }
  const ok = createBucket({ capacity: 4, refillPerSec: 0 });
  assert.equal(ok.refill(10), 4);
});

test('regression: consume/refill reject negative, NaN, non-finite and non-number inputs without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  assert.equal(b.available(), 3);
  for (const bad of [-1, NaN, Infinity, -Infinity, '1', null]) {
    assert.throws(() => b.consume(bad), RangeError, `cost=${String(bad)}`);
    assert.equal(b.available(), 3);
    assert.throws(() => b.refill(bad), RangeError, `seconds=${String(bad)}`);
    assert.equal(b.available(), 3);
  }
});
