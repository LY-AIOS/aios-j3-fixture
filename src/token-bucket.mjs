export function createBucket({ capacity, refillPerSec } = {}) {
  if (typeof capacity !== 'number' || Number.isNaN(capacity) || !Number.isFinite(capacity) || capacity <= 0) {
    throw new RangeError(`capacity must be a finite number > 0, got ${String(capacity)}`);
  }
  if (typeof refillPerSec !== 'number' || Number.isNaN(refillPerSec) || !Number.isFinite(refillPerSec) || refillPerSec < 0) {
    throw new RangeError(`refillPerSec must be a finite number >= 0, got ${String(refillPerSec)}`);
  }
  let tokens = capacity;
  return {
    consume(cost = 1) {
      if (typeof cost !== 'number' || Number.isNaN(cost) || !Number.isFinite(cost) || cost < 0) {
        throw new RangeError(`cost must be a finite number >= 0, got ${String(cost)}`);
      }
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    },
    refill(seconds) {
      if (typeof seconds !== 'number' || Number.isNaN(seconds) || !Number.isFinite(seconds) || seconds < 0) {
        throw new RangeError(`seconds must be a finite number >= 0, got ${String(seconds)}`);
      }
      tokens = Math.min(capacity, tokens + seconds * refillPerSec);
      return tokens;
    },
    available: () => tokens,
  };
}