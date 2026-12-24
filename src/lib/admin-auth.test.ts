/** @jest-environment node */
import { isAdminAuthorized } from "@/lib/admin-auth";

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
