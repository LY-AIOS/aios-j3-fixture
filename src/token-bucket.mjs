function validatePositiveNumber(value, name, { allowZero = false } = {}) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(`${name} must be a finite number`);
  }
  if (allowZero ? value < 0 : value <= 0) {
    throw new RangeError(`${name} out of range`);
  }
}

export function createBucket({ capacity, refillPerSec }) {
  validatePositiveNumber(capacity, 'capacity');
  validatePositiveNumber(refillPerSec, 'refillPerSec', { allowZero: true });

  let tokens = capacity;
  return {
    consume(cost = 1) {
      validatePositiveNumber(cost, 'cost', { allowZero: true });
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    },
    refill(seconds) {
      validatePositiveNumber(seconds, 'seconds', { allowZero: true });
      tokens = Math.min(capacity, tokens + seconds * refillPerSec);
      return tokens;
    },
    available: () => tokens,
  };
}
