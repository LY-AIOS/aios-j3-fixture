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
