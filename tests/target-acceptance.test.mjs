import test from 'node:test';
import assert from 'node:assert/strict';
import { createBucket } from '../src/token-bucket.mjs';

test('T3 target acceptance: validates constructor inputs with RangeError', () => {
  for (const badCap of [0, -1, NaN, Infinity, -Infinity, "5", null]) {
    assert.throws(() => createBucket({ capacity: badCap, refillPerSec: 1 }), RangeError);
  }
  for (const badRefill of [-0.1, -5, NaN, Infinity, -Infinity, "1", null]) {
    assert.throws(() => createBucket({ capacity: 5, refillPerSec: badRefill }), RangeError);
  }
  const zeroRefill = createBucket({ capacity: 4, refillPerSec: 0 });
  assert.equal(zeroRefill.refill(10), 4);
});

test('T3 target acceptance: consume and refill reject negative/NaN/non-finite inputs without mutating state', () => {
  const b = createBucket({ capacity: 5, refillPerSec: 2 });
  assert.equal(b.consume(2), true);
  assert.equal(b.available(), 3);
  for (const badCost of [-1, NaN, Infinity, -Infinity, "1"]) {
    assert.throws(() => b.consume(badCost), RangeError);
    assert.equal(b.available(), 3);
  }
  for (const badSeconds of [-1, NaN, Infinity, -Infinity, "1"]) {
    assert.throws(() => b.refill(badSeconds), RangeError);
    assert.equal(b.available(), 3);
  }
});
