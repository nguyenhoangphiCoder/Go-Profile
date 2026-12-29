import "server-only";
import type { NextRequest } from "next/server";

interface BucketEntry {
  timestamps: number[];
}

const MAX_BUCKETS = 2_000;

/**
 * Bộ giới hạn tần suất sliding-window có giới hạn kích thước bộ nhớ (tránh memory leak).
 * Phù hợp làm lớp bảo vệ nhanh tại ứng dụng kết hợp với WAF / CDN rate-limiting.
 */
export function createSlidingWindowRateLimiter(options: { maxRequests: number; windowMs: number }) {
  const buckets = new Map<string, BucketEntry>();

  function pruneIfNeeded(now: number) {
    if (buckets.size < MAX_BUCKETS) return;
    const cutoff = now - options.windowMs;
    for (const [key, entry] of buckets) {
      const active = entry.timestamps.filter((ts) => ts > cutoff);
      if (active.length === 0) {
        buckets.delete(key);
      } else {
        entry.timestamps = active;
      }
      if (buckets.size < MAX_BUCKETS) break;
    }
    while (buckets.size >= MAX_BUCKETS) {
      const oldestKey = buckets.keys().next().value;
      if (oldestKey === undefined) break;
      buckets.delete(oldestKey);
    }
  }

  return {
    check(key: string): { allowed: boolean; retryAfterSeconds?: number } {
      const now = Date.now();
      const windowStart = now - options.windowMs;
      const existing = buckets.get(key);
      const recent = (existing?.timestamps ?? []).filter((ts) => ts > windowStart);

      if (recent.length >= options.maxRequests) {
        const oldest = recent[0] ?? now;
        const retryAfterSeconds = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
        buckets.set(key, { timestamps: recent });
        return { allowed: false, retryAfterSeconds };
      }

      pruneIfNeeded(now);
      recent.push(now);
      buckets.set(key, { timestamps: recent });
      return { allowed: true };
    },
    reset() {
      buckets.clear();
    },
  };
}

/**
 * Lấy IP khách đáng tin từ proxy/CDN (tránh tin phần tử trái nhất của X-Forwarded-For).
 */
export function getTrustedClientIp(req: NextRequest): string {
  const vercelFwd = req.headers.get("x-vercel-forwarded-for");
  if (vercelFwd) {
    const last = vercelFwd.split(",").pop()?.trim();
    if (last) return last;
  }
  const realIp = req.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    const last = forwarded.split(",").pop()?.trim();
    if (last) return last;
  }
  return "unknown";
}
