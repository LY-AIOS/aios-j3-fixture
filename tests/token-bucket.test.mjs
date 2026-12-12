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

test('constructor validates capacity and refillPerSec inputs', () => {
  // capacity must be a finite number > 0
  for (const bad of [0, -1, -0.5, NaN, Infinity, -Infinity, "5", null, undefined, {}, true]) {
    assert.throws(() => createBucket({ capacity: bad, refillPerSec: 1 }), RangeError, `capacity=${String(bad)}`);
  }
  // refillPerSec must be a finite number >= 0 (zero allowed)
  for (const bad of [-0.1, -5, NaN, Infinity, -Infinity, "1", null, undefined, {}, true]) {
    assert.throws(() => createBucket({ capacity: 5, refillPerSec: bad }), RangeError, `refillPerSec=${String(bad)}`);
  }
  // valid boundary values are accepted
  assert.equal(createBucket({ capacity: 4, refillPerSec: 0 }).refill(10), 4);
  assert.doesNotThrow(() => createBucket({ capacity: 0.5, refillPerSec: 0 }));
});

test('consume rejects negative/NaN/non-finite/non-number cost without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  assert.equal(b.available(), 3);
  for (const bad of [-1, -0.5, NaN, Infinity, -Infinity, "1", null, {}]) {
    assert.throws(() => b.consume(bad), RangeError, `cost=${String(bad)}`);
    assert.equal(b.available(), 3); // state untouched
  }
  // zero cost is legal and does not change the count
  assert.equal(b.consume(0), true);
  assert.equal(b.available(), 3);
});

test('refill rejects negative/NaN/non-finite/non-number seconds without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  assert.equal(b.available(), 3);
  for (const bad of [-1, -0.5, NaN, Infinity, -Infinity, "1", null, undefined, {}]) {
    assert.throws(() => b.refill(bad), RangeError, `seconds=${String(bad)}`);
    assert.equal(b.available(), 3); // state untouched
  }
  // zero seconds is legal and refills nothing
  assert.equal(b.refill(0), 3);
  assert.equal(b.refill(10), 5); // still capped at capacity
});

test('regression: rejected inputs never mutate tokens (T3 fault-recovery hardening)', () => {
  const b = createBucket({ capacity: 10, refillPerSec: 1 });
  const before = b.available();
  const attacks = [
    () => b.consume(-3),
    () => b.consume(NaN),
    () => b.refill(-2),
    () => b.refill(Infinity),
  ];
  for (const attack of attacks) {
    assert.throws(attack, RangeError);
    assert.equal(b.available(), before);
  }
});
