function assertFiniteNumber(value, label) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${label} must be a finite number, got ${String(value)}`);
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
      assertFiniteNumber(cost, 'consume cost');
      if (cost < 0) {
        throw new RangeError(`consume cost must be >= 0, got ${cost}`);
      }
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    },
    refill(seconds) {
      assertFiniteNumber(seconds, 'refill seconds');
      if (seconds < 0) {
        throw new RangeError(`refill seconds must be >= 0, got ${seconds}`);
      }
      tokens = Math.min(capacity, tokens + seconds * refillPerSec);
      return tokens;
    },
    available: () => tokens,
  };
}