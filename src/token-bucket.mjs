const isFiniteNumber = (v) =>
  typeof v === 'number' && Number.isFinite(v);

function assertFiniteNumber(value, name) {
  if (!isFiniteNumber(value)) {
    throw new RangeError(`${name} must be a finite number`);
  }
}

function assertNonNegativeNumber(value, name) {
  if (!isFiniteNumber(value) || value < 0) {
    throw new RangeError(`${name} must be a non-negative finite number`);
  }
}

export function createBucket({ capacity, refillPerSec }) {
  assertFiniteNumber(capacity, 'capacity');
  if (capacity <= 0) {
    throw new RangeError('capacity must be a finite number greater than 0');
  }
  assertNonNegativeNumber(refillPerSec, 'refillPerSec');

  let tokens = capacity;
  return {
    consume(cost = 1) {
      assertNonNegativeNumber(cost, 'cost');
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    },
    refill(seconds) {
      assertNonNegativeNumber(seconds, 'seconds');
      tokens = Math.min(capacity, tokens + seconds * refillPerSec);
      return tokens;
    },
    available: () => tokens,
  };
}
