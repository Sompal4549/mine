/**
 * Admin token guard for administrative endpoints and dashboard session.
 *
 * Security properties:
 * - Constant-time comparison (timingSafeEqual) to prevent timing attacks.
 * - No weak defaults: if ADMIN_API_TOKEN is not configured, admin access is
 *   disabled entirely (returns false).
 * - Supports `Authorization: Bearer <token>`, `X-Admin-Token` header, and
 *   signed `admin_session` HttpOnly cookie.
 */

import { createHmac, timingSafeEqual } from "crypto";

export const ADMIN_COOKIE_NAME = "ssj_admin_session";

function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
}

export function createAdminSessionSignature(token: string): string {
  return createHmac("sha256", token).update("ssj-admin-session-v1").digest("hex");
}

export function verifyAdminToken(candidate: string): boolean {
  const token = process.env.ADMIN_API_TOKEN;
  if (!token || !candidate) return false;
  return constantTimeEquals(candidate.trim(), token);
}

function parseCookieHeader(cookieHeader: string | null, name: string): string | null {
  if (!cookieHeader) return null;
  const parts = cookieHeader.split(";");
  for (const part of parts) {
    const [k, ...rest] = part.trim().split("=");
    if (k === name) {
      return decodeURIComponent(rest.join("="));
    }
  }
  return null;
}

export function isAdminAuthorized(request: Request): boolean {
  const token = process.env.ADMIN_API_TOKEN;
  if (!token) return false;

  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ") && constantTimeEquals(authHeader.slice(7), token)) {
    return true;
  }

  const customHeader = request.headers.get("x-admin-token");
  if (customHeader && constantTimeEquals(customHeader, token)) {
    return true;
  }

  const sessionCookie = parseCookieHeader(request.headers.get("cookie"), ADMIN_COOKIE_NAME);
  if (sessionCookie) {
    const expected = createAdminSessionSignature(token);
    if (constantTimeEquals(sessionCookie, expected)) {
      return true;
    }
  }

  return false;
}
