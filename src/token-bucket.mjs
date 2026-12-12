function requireNonNegativeFinite(value, label) {
  if (typeof value !== 'number' || Number.isNaN(value) || !Number.isFinite(value)) {
    throw new RangeError(`${label} must be a finite number, received ${String(value)}`);
  }
  if (value < 0) {
    throw new RangeError(`${label} must be >= 0, received ${value}`);
  }
}

export function createBucket({ capacity, refillPerSec } = {}) {
  requireNonNegativeFinite(capacity, 'capacity');
  requireNonNegativeFinite(refillPerSec, 'refillPerSec');
  if (capacity <= 0) {
    throw new RangeError(`capacity must be > 0, received ${capacity}`);
  }
  if (refillPerSec < 0) {
    throw new RangeError(`refillPerSec must be >= 0, received ${refillPerSec}`);
  }

  let tokens = capacity;

  return {
    consume(cost = 1) {
      requireNonNegativeFinite(cost, 'cost');
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    },
    refill(seconds) {
      requireNonNegativeFinite(seconds, 'seconds');
      tokens = Math.min(capacity, tokens + seconds * refillPerSec);
      return tokens;
    },
    available: () => tokens,
  };
}