export function createBucket({ capacity, refillPerSec }) {
  if (typeof capacity !== 'number' || !Number.isFinite(capacity) || capacity <= 0) {
    throw new RangeError(`capacity must be a finite number > 0, got ${capacity}`);
  }
  if (typeof refillPerSec !== 'number' || !Number.isFinite(refillPerSec) || refillPerSec < 0) {
    throw new RangeError(`refillPerSec must be a finite number >= 0, got ${refillPerSec}`);
  }

  let tokens = capacity;
  return {
    consume(cost = 1) {
      if (typeof cost !== 'number' || !Number.isFinite(cost) || cost < 0) {
        throw new RangeError(`cost must be a finite number >= 0, got ${cost}`);
      }
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    },
    refill(seconds) {
      if (typeof seconds !== 'number' || !Number.isFinite(seconds) || seconds < 0) {
        throw new RangeError(`seconds must be a finite number >= 0, got ${seconds}`);
      }
      tokens = Math.min(capacity, tokens + seconds * refillPerSec);
      return tokens;
    },
    available: () => tokens,
  };
}
