import { checkRateLimit, clientIp, rateLimitStore } from "@/lib/rate-limit";

describe("rate-limit", () => {
  it("allows requests up to the limit", async () => {
    const key = "test:allow:1";
    for (let i = 0; i < 5; i++) {
      const result = await checkRateLimit(key, 5, 60_000);
      expect(result.success).toBe(true);
      expect(result.remaining).toBe(5 - (i + 1));
    }
  });

  it("rejects requests beyond the limit", async () => {
    const key = "test:reject:1";
    for (let i = 0; i < 3; i++) {
      expect((await checkRateLimit(key, 3, 60_000)).success).toBe(true);
    }
    const result = await checkRateLimit(key, 3, 60_000);
    expect(result.success).toBe(false);
    expect(result.remaining).toBe(0);
    expect(result.retryAfterSeconds).toBeGreaterThan(0);
  });

  it("resets after the window expires", async () => {
    jest.useFakeTimers();
    try {
      const key = "test:reset:1";
      expect((await checkRateLimit(key, 1, 1000)).success).toBe(true);
      expect((await checkRateLimit(key, 1, 1000)).success).toBe(false);
      jest.advanceTimersByTime(1001);
      expect((await checkRateLimit(key, 1, 1000)).success).toBe(true);
    } finally {
      jest.useRealTimers();
    }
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
