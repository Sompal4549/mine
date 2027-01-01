/** @jest-environment node */
import fs from "fs/promises";
import path from "path";
import {
  pruneFcmTokens,
  registerFcmToken,
  getFirebaseAccessToken,
} from "@/lib/fcm";

jest.mock("crypto", () => {
  const actual = jest.requireActual("crypto");
  return {
    ...actual,
    createSign: jest.fn(() => ({
      update: jest.fn().mockReturnThis(),
      sign: jest.fn().mockReturnValue("fakesignature"),
    })),
  };
});

const TOKENS_FILE = path.join(process.cwd(), ".local-data", "fcm-tokens.json");

describe("fcm", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
    jest.restoreAllMocks();
  });

  afterEach(async () => {
    try {
      await fs.rm(TOKENS_FILE, { force: true });
    } catch {
      // ignore
    }
  });

  it("verifies the exact FCM OAuth2 JWT bearer grant type string", async () => {
    process.env.FIREBASE_PROJECT_ID = "proj";
    process.env.FIREBASE_CLIENT_EMAIL = "sa@proj.iam.gserviceaccount.com";
    process.env.FIREBASE_PRIVATE_KEY = "-----BEGIN PRIVATE KEY-----\nfake\n-----END PRIVATE KEY-----\n";

    const mockFetch = jest.fn(async () => ({
      ok: true,
      json: async () => ({ access_token: "at", expires_in: 3600 }),
    }));
    (globalThis as any).fetch = mockFetch;

    await getFirebaseAccessToken();

    expect(mockFetch).toHaveBeenCalledTimes(1);
    const body = (mockFetch.mock.calls[0] as any)[1]?.body as string;
    const params = new URLSearchParams(body);
    expect(params.get("grant_type")).toBe(
      "urn:ietf:params:oauth:grant-type:jwt-bearer"
    );
    expect(params.get("grant_type")).not.toBe(
      "urn:ietf:params:oauth:grant-manager:jwt-bearer"
    );
  });

  it("prunes dead FCM tokens and keeps live ones", async () => {
    await registerFcmToken({
      token: "live-token-1",
      role: "customer",
      platform: "android",
    });
    await registerFcmToken({
      token: "live-token-2",
      role: "admin",
      platform: "ios",
    });
    await registerFcmToken({
      token: "dead-token",
      role: "customer",
      platform: "web",
    });

    await pruneFcmTokens(["dead-token", "missing-token"]);

    const raw = await fs.readFile(TOKENS_FILE, "utf8");
    const rows = JSON.parse(raw) as Array<{ token: string }>;
    expect(rows.map((r) => r.token).sort()).toEqual(["live-token-1", "live-token-2"]);
  });

  it("pruneFcmTokens is a no-op when no dead tokens provided", async () => {
    await registerFcmToken({
      token: "keep-token",
      role: "customer",
      platform: "android",
    });
    await pruneFcmTokens([]);
    const raw = await fs.readFile(TOKENS_FILE, "utf8");
    const rows = JSON.parse(raw) as Array<{ token: string }>;
    expect(rows.map((r) => r.token)).toEqual(["keep-token"]);
  });
});
