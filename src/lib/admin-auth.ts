/**
 * Admin token guard for read-only administrative endpoints (Path A:
 * no full auth system — submissions are viewed with a shared secret).
 *
 * If ADMIN_API_TOKEN is not configured, admin reads are disabled entirely.
 */

export function isAdminAuthorized(request: Request): boolean {
  const token = process.env.ADMIN_API_TOKEN;
  if (!token) return false;

  const authHeader = request.headers.get("authorization");
  if (authHeader?.startsWith("Bearer ") && authHeader.slice(7) === token) {
    return true;
  }

  const customHeader = request.headers.get("x-admin-token");
  if (customHeader && customHeader === token) {
    return true;
  }

  return false;
}
