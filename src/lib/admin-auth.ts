/**
 * Admin token guard for administrative endpoints and dashboard session.
 *
 * Security properties:
 * - Constant-time comparison (timingSafeEqual) to prevent timing attacks.
 * - No weak defaults: if ADMIN_API_TOKEN is not configured, admin access is
 *   disabled entirely (returns false).
 * - Supports `Authorization: Bearer <token>`, `X-Admin-Token` header, and
 *   signed `admin_session` HttpOnly cookie.
 *
 * Multi-token RBAC (backward compatible):
 * - ADMIN_API_TOKEN maps to role `super_admin` (unrestricted).
 * - Optional ADMIN_STAFF_TOKENS JSON env var maps extra tokens to
 *   store_manager | sales | accountant | inventory roles.
 * - `getAdminSession(request)` returns { authorized, role, label } or null.
 * - `authorizeMinRole(request, minRole)` enforces a minimum role.
 */

import { createHmac, timingSafeEqual } from "crypto";

export const ADMIN_COOKIE_NAME = "ssj_admin_session";

export type AdminRole = "super_admin" | "store_manager" | "sales" | "accountant" | "inventory";

export interface AdminSession {
  authorized: true;
  role: AdminRole;
  label?: string;
  email?: string;
}

const GOOGLE_TOKEN_PREFIX = "ssj_g:";
const GOOGLE_TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function getSigningSecret(): string | null {
  return process.env.ADMIN_API_TOKEN?.trim() || process.env.NEXTAUTH_SECRET?.trim() || null;
}

export function createGoogleAdminToken(email: string, role: AdminRole): string {
  const secret = getSigningSecret();
  if (!secret) {
    throw new Error("Server signing secret (ADMIN_API_TOKEN or NEXTAUTH_SECRET) is not configured.");
  }
  const payload = Buffer.from(
    JSON.stringify({
      email: email.trim().toLowerCase(),
      role,
      exp: Date.now() + GOOGLE_TOKEN_TTL_MS,
    }),
    "utf8"
  ).toString("base64url");
  const sig = createHmac("sha256", secret).update(`ssj-google-admin:${payload}`).digest("base64url");
  return `${GOOGLE_TOKEN_PREFIX}${payload}.${sig}`;
}

function verifyGoogleAdminToken(token: string): AdminSession | null {
  if (!token.startsWith(GOOGLE_TOKEN_PREFIX)) return null;
  const secret = getSigningSecret();
  if (!secret) return null;
  const body = token.slice(GOOGLE_TOKEN_PREFIX.length);
  const dot = body.indexOf(".");
  if (dot <= 0) return null;
  const payloadB64 = body.slice(0, dot);
  const sig = body.slice(dot + 1);
  const expected = createHmac("sha256", secret)
    .update(`ssj-google-admin:${payloadB64}`)
    .digest("base64url");
  if (!constantTimeEquals(sig, expected)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, "base64url").toString("utf8")) as {
      email?: string;
      role?: AdminRole;
      exp?: number;
    };
    if (!parsed.email || !parsed.role || !parsed.exp || Date.now() > parsed.exp) return null;
    if (!(parsed.role in ROLE_RANK)) return null;
    return {
      authorized: true,
      role: parsed.role,
      label: parsed.email,
      email: parsed.email,
    };
  } catch {
    return null;
  }
}

const ROLE_RANK: Record<AdminRole, number> = {
  super_admin: 4,
  store_manager: 3,
  accountant: 2,
  sales: 1,
  inventory: 1,
};

function roleRank(role: AdminRole): number {
  return ROLE_RANK[role] ?? 0;
}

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

interface StaffToken {
  token: string;
  role: AdminRole;
  label?: string;
}

function parseStaffTokens(): StaffToken[] {
  try {
    const raw = process.env.ADMIN_STAFF_TOKENS;
    if (!raw || !raw.trim()) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((t) => t && typeof t.token === "string" && typeof t.role === "string")
      .map((t) => ({
        token: t.token,
        role: (t.role as AdminRole),
        label: typeof t.label === "string" ? t.label : undefined,
      }));
  } catch {
    return [];
  }
}

function extractBearerToken(request: Request): string | null {
  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ")) return authHeader.slice(7).trim();
  const custom = request.headers.get("x-admin-token");
  if (custom) return custom.trim();
  return null;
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

/**
 * Resolve the admin session for a request.
 * Returns null when no valid admin credential is presented.
 */
export function getAdminSession(request: Request): AdminSession | null {
  const token = process.env.ADMIN_API_TOKEN;
  const candidate = extractBearerToken(request);

  if (token && candidate && constantTimeEquals(candidate, token)) {
    return { authorized: true, role: "super_admin" };
  }

  const staffTokens = parseStaffTokens();
  for (const staff of staffTokens) {
    if (candidate && constantTimeEquals(candidate, staff.token)) {
      return { authorized: true, role: staff.role, label: staff.label };
    }
  }

  if (candidate) {
    const googleSession = verifyGoogleAdminToken(candidate);
    if (googleSession) return googleSession;
  }

  // Signed admin_session cookie (bound to ADMIN_API_TOKEN => super_admin, or Google admin token).
  const sessionCookie = parseCookieHeader(request.headers.get("cookie"), ADMIN_COOKIE_NAME);
  if (sessionCookie) {
    const googleCookieSession = verifyGoogleAdminToken(sessionCookie);
    if (googleCookieSession) return googleCookieSession;
    if (token) {
      const expected = createAdminSessionSignature(token);
      if (constantTimeEquals(sessionCookie, expected)) {
        return { authorized: true, role: "super_admin" };
      }
    }
  }

  return null;
}

export function isAdminAuthorized(request: Request): boolean {
  return Boolean(getAdminSession(request));
}

export function hasMinRole(session: AdminSession, minRole: AdminRole): boolean {
  return roleRank(session.role) >= roleRank(minRole);
}

/**
 * Authorize a request at a minimum role. Returns the session when authorized,
 * null otherwise. super_admin satisfies any minimum role.
 */
export function authorizeMinRole(request: Request, minRole: AdminRole): AdminSession | null {
  const session = getAdminSession(request);
  if (!session) return null;
  if (!hasMinRole(session, minRole)) return null;
  return session;
}
