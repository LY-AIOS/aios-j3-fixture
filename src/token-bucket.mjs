function validateFiniteNumber(value, name) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number`);
  }
}

export function createBucket({ capacity, refillPerSec }) {
  validateFiniteNumber(capacity, 'capacity');
  if (capacity <= 0) {
    throw new RangeError('capacity must be > 0');
  }
  validateFiniteNumber(refillPerSec, 'refillPerSec');
  if (refillPerSec < 0) {
    throw new RangeError('refillPerSec must be >= 0');
  }

  let tokens = capacity;
  return {
    consume(cost = 1) {
      validateFiniteNumber(cost, 'cost');
      if (cost < 0) {
        throw new RangeError('cost must be >= 0');
      }
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    },
    refill(seconds) {
      validateFiniteNumber(seconds, 'seconds');
      if (seconds < 0) {
        throw new RangeError('seconds must be >= 0');
      }
      tokens = Math.min(capacity, tokens + seconds * refillPerSec);
      return tokens;
    },
    available: () => tokens,
  };
}
