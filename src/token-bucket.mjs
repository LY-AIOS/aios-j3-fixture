function requireFiniteNumber(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number`);
  }
}

function requireNonNegativeFiniteNumber(value, name) {
  requireFiniteNumber(value, name);
  if (value < 0) {
    throw new RangeError(`${name} must be >= 0`);
  }
}

export function createBucket({ capacity, refillPerSec }) {
  requireFiniteNumber(capacity, 'capacity');
  if (capacity <= 0) {
    throw new RangeError('capacity must be > 0');
  }
  requireNonNegativeFiniteNumber(refillPerSec, 'refillPerSec');

  let tokens = capacity;
  return {
    consume(cost = 1) {
      requireNonNegativeFiniteNumber(cost, 'cost');
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    },
    refill(seconds) {
      requireNonNegativeFiniteNumber(seconds, 'seconds');
      tokens = Math.min(capacity, tokens + seconds * refillPerSec);
      return tokens;
    },
    available: () => tokens,
  };
}
