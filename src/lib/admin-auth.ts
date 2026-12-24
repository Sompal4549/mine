/**
 * Admin token guard for read-only administrative endpoints.
 *
 * Security properties:
 * - Constant-time comparison (timingSafeEqual) to prevent timing attacks.
 * - No weak defaults: if ADMIN_API_TOKEN is not configured, admin reads are
 *   disabled entirely (returns false).
 * - Supports both `Authorization: Bearer <token>` and `X-Admin-Token` headers.
 */

import { timingSafeEqual } from "crypto";

function constantTimeEquals(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  return timingSafeEqual(Buffer.from(a), Buffer.from(b));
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

  return false;
}
