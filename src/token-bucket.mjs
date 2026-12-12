function assertFiniteNumber(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number, got ${String(value)}`);
  }
}

export function createBucket({ capacity, refillPerSec } = {}) {
  assertFiniteNumber(capacity, 'capacity');
  assertFiniteNumber(refillPerSec, 'refillPerSec');
  if (capacity <= 0) {
    throw new RangeError(`capacity must be > 0, got ${capacity}`);
  }
  if (refillPerSec < 0) {
    throw new RangeError(`refillPerSec must be >= 0, got ${refillPerSec}`);
  }

  let tokens = capacity;

  return {
    consume(cost = 1) {
      assertFiniteNumber(cost, 'cost');
      if (cost < 0) {
        throw new RangeError(`cost must be >= 0, got ${cost}`);
      }
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    },
    refill(seconds) {
      assertFiniteNumber(seconds, 'seconds');
      if (seconds < 0) {
        throw new RangeError(`seconds must be >= 0, got ${seconds}`);
      }
      tokens = Math.min(capacity, tokens + seconds * refillPerSec);
      return tokens;
    },
    available: () => tokens,
  };
}