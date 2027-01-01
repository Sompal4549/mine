/** @jest-environment node */
import {
  isAdminAuthorized,
  getAdminSession,
  authorizeMinRole,
} from "@/lib/admin-auth";

function mockRequest(headers: Record<string, string>): Request {
  return new Request("http://localhost/api/contact", {
    method: "GET",
    headers,
  });
}

describe("admin-auth", () => {
  const originalEnv = process.env;

  beforeEach(() => {

    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("returns false when ADMIN_API_TOKEN is not set", () => {
    delete process.env.ADMIN_API_TOKEN;
    expect(isAdminAuthorized(mockRequest({}))).toBe(false);
    expect(
      isAdminAuthorized(mockRequest({ authorization: "Bearer anything" }))
    ).toBe(false);
  });

  it("returns true with valid Bearer token", () => {
    process.env.ADMIN_API_TOKEN = "secret123";
    expect(
      isAdminAuthorized(mockRequest({ authorization: "Bearer secret123" }))
    ).toBe(true);
  });

  it("returns true with valid X-Admin-Token header", () => {
    process.env.ADMIN_API_TOKEN = "secret123";
    expect(isAdminAuthorized(mockRequest({ "x-admin-token": "secret123" }))).toBe(
      true
    );
  });

  it("returns false with wrong token", () => {
    process.env.ADMIN_API_TOKEN = "secret123";
    expect(
      isAdminAuthorized(mockRequest({ authorization: "Bearer wrong" }))
    ).toBe(false);
    expect(isAdminAuthorized(mockRequest({ "x-admin-token": "wrong" }))).toBe(
      false
    );
  });

  it("returns false with malformed authorization header", () => {
    process.env.ADMIN_API_TOKEN = "secret123";
    expect(isAdminAuthorized(mockRequest({ authorization: "Basic secret123" }))).toBe(
      false
    );
    expect(isAdminAuthorized(mockRequest({ authorization: "Bearer" }))).toBe(false);
  });

  it("uses constant-time comparison (different lengths rejected)", () => {
    process.env.ADMIN_API_TOKEN = "a";
    // Different length token should be false without throwing
    expect(
      isAdminAuthorized(mockRequest({ authorization: "Bearer ab" }))
    ).toBe(false);
  });
});

describe("admin-auth RBAC", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    delete process.env.ADMIN_STAFF_TOKENS;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it("getAdminSession returns super_admin for ADMIN_API_TOKEN", () => {
    process.env.ADMIN_API_TOKEN = "super-secret";
    const session = getAdminSession(
      mockRequest({ authorization: "Bearer super-secret" })
    );
    expect(session).toEqual({ authorized: true, role: "super_admin" });
    expect(isAdminAuthorized(mockRequest({ authorization: "Bearer super-secret" }))).toBe(
      true
    );
  });

  it("getAdminSession maps ADMIN_STAFF_TOKENS token to role and label", () => {
    process.env.ADMIN_API_TOKEN = "super-secret";
    process.env.ADMIN_STAFF_TOKENS = JSON.stringify([
      { token: "staff-token-1", role: "sales", label: "Floor Sales" },
      { token: "staff-token-2", role: "store_manager", label: "Manager" },
    ]);
    const sales = getAdminSession(mockRequest({ authorization: "Bearer staff-token-1" }));
    expect(sales).toEqual({ authorized: true, role: "sales", label: "Floor Sales" });
    const mgr = getAdminSession(mockRequest({ authorization: "Bearer staff-token-2" }));
    expect(mgr).toEqual({ authorized: true, role: "store_manager", label: "Manager" });
    expect(isAdminAuthorized(mockRequest({ authorization: "Bearer staff-token-1" }))).toBe(true);
  });

  it("authorizeMinRole grants super_admin any minimum role", () => {
    process.env.ADMIN_API_TOKEN = "super-secret";
    expect(
      authorizeMinRole(mockRequest({ authorization: "Bearer super-secret" }), "store_manager")
    ).not.toBe(null);
    expect(
      authorizeMinRole(mockRequest({ authorization: "Bearer super-secret" }), "inventory")
    ).not.toBe(null);
  });

  it("authorizeMinRole grants staff only at or above their role", () => {
    process.env.ADMIN_API_TOKEN = "super-secret";
    process.env.ADMIN_STAFF_TOKENS = JSON.stringify([
      { token: "sales-token", role: "sales", label: "Sales" },
      { token: "mgr-token", role: "store_manager", label: "Manager" },
    ]);
    expect(
      authorizeMinRole(mockRequest({ authorization: "Bearer sales-token" }), "sales")
    ).not.toBe(null);
    expect(
      authorizeMinRole(mockRequest({ authorization: "Bearer sales-token" }), "store_manager")
    ).toBe(null);
    expect(
      authorizeMinRole(mockRequest({ authorization: "Bearer mgr-token" }), "store_manager")
    ).not.toBe(null);
  });

  it("authorizeMinRole returns 401-style null when no token and 403-style null for denied role", () => {
    process.env.ADMIN_API_TOKEN = "super-secret";
    expect(authorizeMinRole(mockRequest({}), "store_manager")).toBe(null);
    expect(
      authorizeMinRole(
        mockRequest({ authorization: "Bearer wrong-token" }),
        "store_manager"
      )
    ).toBe(null);
  });

  it("ADMIN_STAFF_TOKENS does not grant access when malformed", () => {
    process.env.ADMIN_API_TOKEN = "super-secret";
    process.env.ADMIN_STAFF_TOKENS = "not-json";
    expect(
      isAdminAuthorized(mockRequest({ authorization: "Bearer anything" }))
    ).toBe(false);
    expect(
      authorizeMinRole(mockRequest({ authorization: "Bearer anything" }), "sales")
    ).toBe(null);
  });
});
