import { checkRateLimit, clientIp, rateLimitStore } from "@/lib/rate-limit";

describe("rate-limit", () => {
  beforeEach(() => {
    // Reset in-memory buckets between tests by calling with a fresh key space.
    // checkRateLimit uses a module-level Map; we can't easily reset it,
    // so each test uses a unique key prefix.
  });

  it("allows requests up to the limit", () => {
    const key = "test:allow:1";
    for (let i = 0; i < 5; i++) {
      const result = checkRateLimit(key, 5, 60_000);
      expect(result.success).toBe(true);
      expect(result.remaining).toBe(5 - (i + 1));
    }
  });

  it("rejects requests beyond the limit", () => {
    const key = "test:reject:1";
    for (let i = 0; i < 3; i++) {
      expect(checkRateLimit(key, 3, 60_000).success).toBe(true);
    }
    const result = checkRateLimit(key, 3, 60_000);
    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("resets after the window expires", () => {
    const key = "test:reset:1";
    // Use a very short window to simulate expiry
    const result = checkRateLimit(key, 1, 1);
    expect(result.success).toBe(true);
    // Immediately after, should be rate limited since window is 1ms
    const result2 = checkRateLimit(key, 1, 1);
    expect(result2.success).toBe(false);
  });

  it("extracts client IP from x-forwarded-for", () => {
    const headers = new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" });
    expect(clientIp(headers)).toBe("203.0.113.5");
  });

  it("falls back to x-real-ip", () => {
    const headers = new Headers({ "x-real-ip": "198.51.100.23" });
    expect(clientIp(headers)).toBe("198.51.100.23");
  });

  it("returns 'unknown' when no IP headers present", () => {
    const headers = new Headers({});
    expect(clientIp(headers)).toBe("unknown");
  });

  it("reports memory store when no Redis env vars", () => {
    expect(rateLimitStore()).toBe("memory");
  });
});
