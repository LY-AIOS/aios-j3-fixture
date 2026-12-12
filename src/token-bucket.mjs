function assertFiniteNumber(value, label, { min, minExclusive = false }) {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    throw new RangeError(
      `${label} must be a finite number, received ${typeof value} ${String(value)}`,
    );
  }
  if (value < min || (minExclusive && value === min)) {
    throw new RangeError(
      `${label} must be ${minExclusive ? '>' : '>='} ${min}, received ${value}`,
    );
  }
}

export function createBucket({ capacity, refillPerSec }) {
  assertFiniteNumber(capacity, 'capacity', { min: 0, minExclusive: true });
  assertFiniteNumber(refillPerSec, 'refillPerSec', { min: 0 });

  let tokens = capacity;

  return {
    consume(cost = 1) {
      assertFiniteNumber(cost, 'cost', { min: 0 });
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    },
    refill(seconds) {
      assertFiniteNumber(seconds, 'seconds', { min: 0 });
      tokens = Math.min(capacity, tokens + seconds * refillPerSec);
      return tokens;
    },
    available: () => tokens,
  };
}