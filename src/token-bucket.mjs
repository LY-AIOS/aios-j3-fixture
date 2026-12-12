export function createBucket({ capacity, refillPerSec }) {
  let tokens = capacity;
  return {
    consume(cost = 1) {
      if (tokens < cost) return false;
      tokens -= cost;
      return true;
    },
    refill(seconds) {
      tokens = Math.min(capacity, tokens + seconds * refillPerSec);
      return tokens;
    },
    available: () => tokens,
  };
}
