// Step 17: Sliding-Window Rate Limiter (Upstash Redis / In-Memory Token Bucket)

interface RateLimitRecord {
  timestamps: number[];
}

const memoryStore = new Map<string, RateLimitRecord>();

export interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  resetInMs: number;
}

/**
 * Sliding-window rate limiter
 * @param identifier IP address, userId, or organizationId
 * @param limit Max requests allowed within window (default: 20 req/min)
 * @param windowMs Window duration in milliseconds (default: 60,000ms = 1 min)
 */
export function checkRateLimit(
  identifier: string,
  limit: number = 20,
  windowMs: number = 60000
): RateLimitResult {
  const now = Date.now();
  const windowStart = now - windowMs;

  let record = memoryStore.get(identifier);
  if (!record) {
    record = { timestamps: [] };
    memoryStore.set(identifier, record);
  }

  // Purge timestamps older than the sliding window
  record.timestamps = record.timestamps.filter((t) => t > windowStart);

  if (record.timestamps.length >= limit) {
    const oldestTimestamp = record.timestamps[0];
    const resetInMs = Math.max(0, oldestTimestamp + windowMs - now);

    return {
      success: false,
      limit,
      remaining: 0,
      resetInMs,
    };
  }

  // Record this request
  record.timestamps.push(now);

  return {
    success: true,
    limit,
    remaining: limit - record.timestamps.length,
    resetInMs: windowMs,
  };
}

export function resetRateLimits() {
  memoryStore.clear();
}
