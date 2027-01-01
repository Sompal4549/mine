import { createSign } from "crypto";
import fs from "fs/promises";
import path from "path";
import { prisma as sharedPrisma } from "@/lib/prisma";

const USE_PRISMA = Boolean(process.env.DATABASE_URL);
const USE_PRISMA_PROD = USE_PRISMA && process.env.NODE_ENV === "production";
const LOCAL_DIR = path.join(process.cwd(), ".local-data");
const TOKENS_FILE = path.join(LOCAL_DIR, "fcm-tokens.json");
const NOTIFS_FILE = path.join(LOCAL_DIR, "notifications.json");
const ALERTS_FILE = path.join(LOCAL_DIR, "rate-alerts.json");

export interface FcmTokenRecord {
  token: string;
  role: "customer" | "admin";
  userEmail?: string;
  city?: string;
  platform: "android" | "ios" | "web";
  updatedAt: string;
}

export interface StoredNotification {
  id: string;
  title: string;
  body: string;
  kind: "order" | "offer" | "rate_alert" | "broadcast";
  targetRole: "all" | "customer" | "admin";
  targetEmail?: string;
  deepLink?: string;
  createdAt: string;
}

export interface RateAlertRecord {
  id: string;
  email: string;
  phone?: string;
  purity: "24K" | "22K" | "18K" | "925";
  targetPrice: number;
  active: boolean;
  createdAt: string;
}

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await fs.readFile(file, "utf8")) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw err;
  }
}

async function writeJson<T>(file: string, data: T): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  const tmp = `${file}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), { encoding: "utf8", mode: 0o600 });
  await fs.rename(tmp, file);
}

export function isFirebaseConfigured(): boolean {
  return Boolean(
    process.env.FIREBASE_PROJECT_ID?.trim() &&
      process.env.FIREBASE_CLIENT_EMAIL?.trim() &&
      process.env.FIREBASE_PRIVATE_KEY?.trim()
  );
}

let cachedAccessToken: { token: string; exp: number } | null = null;

export async function getFirebaseAccessToken(): Promise<string | null> {
  const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL?.trim();
  const privateKey = process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, "\n").trim();
  if (!projectId || !clientEmail || !privateKey) return null;

  const now = Math.floor(Date.now() / 1000);
  if (cachedAccessToken && cachedAccessToken.exp > now + 60) {
    return cachedAccessToken.token;
  }

  const header = Buffer.from(JSON.stringify({ alg: "RS256", typ: "JWT" })).toString("base64url");
  const claim = Buffer.from(
    JSON.stringify({
      iss: clientEmail,
      scope: "https://www.googleapis.com/auth/firebase.messaging",
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    })
  ).toString("base64url");

  const signer = createSign("RSA-SHA256");
  signer.update(`${header}.${claim}`);
  const sig = signer.sign(privateKey, "base64url");
  const jwt = `${header}.${claim}.${sig}`;

  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }).toString(),
    signal: AbortSignal.timeout(6000),
  });

  if (!res.ok) return null;
  const data = (await res.json()) as { access_token?: string; expires_in?: number };
  if (!data.access_token) return null;
  cachedAccessToken = { token: data.access_token, exp: now + (data.expires_in || 3500) };
  return data.access_token;
}

/* ----------------------------- FCM Tokens ----------------------------- */

export async function registerFcmToken(input: Omit<FcmTokenRecord, "updatedAt">): Promise<void> {
  const now = new Date().toISOString();
  if (USE_PRISMA_PROD) {
    await (sharedPrisma as any).fcmToken.upsert({
      where: { token: input.token },
      update: {
        role: input.role,
        userEmail: input.userEmail ?? null,
        city: input.city ?? null,
        platform: input.platform,
        updatedAt: now,
      },
      create: {
        token: input.token,
        role: input.role,
        userEmail: input.userEmail ?? null,
        city: input.city ?? null,
        platform: input.platform,
        updatedAt: now,
      },
    });
    return;
  }

  const rows = await readJson<FcmTokenRecord[]>(TOKENS_FILE, []);
  const rec: FcmTokenRecord = { ...input, updatedAt: now };
  const idx = rows.findIndex((r) => r.token === input.token);
  if (idx >= 0) {
    rows[idx] = rec;
  } else {
    rows.unshift(rec);
  }
  await writeJson(TOKENS_FILE, rows.slice(0, 2000));
}

export async function pruneFcmTokens(tokens: string[]): Promise<void> {
  if (tokens.length === 0) return;
  const dead = new Set(tokens.map((t) => t.trim()).filter(Boolean));
  if (dead.size === 0) return;

  if (USE_PRISMA_PROD) {
    await (sharedPrisma as any).fcmToken.deleteMany({
      where: { token: { in: Array.from(dead) } },
    });
    return;
  }

  const rows = await readJson<FcmTokenRecord[]>(TOKENS_FILE, []);
  const next = rows.filter((r) => !dead.has(r.token));
  if (next.length === rows.length) return;
  await writeJson(TOKENS_FILE, next);
}

/* ---------------------------- Notifications --------------------------- */

export async function listNotifications(email?: string): Promise<StoredNotification[]> {
  if (USE_PRISMA_PROD) {
    const rows = await (sharedPrisma as any).notificationRecord.findMany({
      where: email ? { targetEmail: email } : {},
      orderBy: { createdAt: "desc" },
      take: 50,
    });
    return rows.map((r: any) => ({
      id: r.id,
      title: r.title,
      body: r.body,
      kind: r.kind,
      targetRole: r.targetRole,
      ...(r.targetEmail ? { targetEmail: r.targetEmail } : {}),
      ...(r.deepLink ? { deepLink: r.deepLink } : {}),
      createdAt: r.createdAt.toISOString(),
    }));
  }

  const rows = await readJson<StoredNotification[]>(NOTIFS_FILE, []);
  return rows
    .filter((n) => !n.targetEmail || (email && n.targetEmail.toLowerCase() === email.toLowerCase()))
    .slice(0, 50);
}

export async function saveAndPushNotification(params: {
  title: string;
  body: string;
  kind: StoredNotification["kind"];
  targetRole: StoredNotification["targetRole"];
  targetEmail?: string;
  deepLink?: string;
}): Promise<{ id: string; pushed: number; firebaseConfigured: boolean }> {
  const record: StoredNotification = {
    id: `notif_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    title: params.title,
    body: params.body,
    kind: params.kind,
    targetRole: params.targetRole,
    ...(params.targetEmail ? { targetEmail: params.targetEmail.toLowerCase() } : {}),
    ...(params.deepLink ? { deepLink: params.deepLink } : {}),
    createdAt: new Date().toISOString(),
  };

  if (USE_PRISMA_PROD) {
    await (sharedPrisma as any).notificationRecord.create({
      data: {
        id: record.id,
        title: record.title,
        body: record.body,
        kind: record.kind,
        targetRole: record.targetRole,
        targetEmail: record.targetEmail ?? null,
        deepLink: record.deepLink ?? null,
        createdAt: new Date(record.createdAt),
      },
    });
  } else {
    const existing = await readJson<StoredNotification[]>(NOTIFS_FILE, []);
    existing.unshift(record);
    await writeJson(NOTIFS_FILE, existing.slice(0, 200));
  }

  if (!isFirebaseConfigured()) {
    return { id: record.id, pushed: 0, firebaseConfigured: false };
  }

  try {
    const accessToken = await getFirebaseAccessToken();
    const projectId = process.env.FIREBASE_PROJECT_ID?.trim();
    if (!accessToken || !projectId) {
      return { id: record.id, pushed: 0, firebaseConfigured: false };
    }

    let tokens: FcmTokenRecord[];
    if (USE_PRISMA_PROD) {
      const dbTokens = await (sharedPrisma as any).fcmToken.findMany({});
      tokens = dbTokens.map((t: any) => ({
        token: t.token,
        role: t.role,
        userEmail: t.userEmail ?? undefined,
        city: t.city ?? undefined,
        platform: t.platform,
        updatedAt: t.updatedAt.toISOString(),
      }));
    } else {
      tokens = await readJson<FcmTokenRecord[]>(TOKENS_FILE, []);
    }

    const targets = tokens.filter((t) => {
      if (params.targetEmail && t.userEmail?.toLowerCase() !== params.targetEmail.toLowerCase()) {
        return false;
      }
      if (params.targetRole !== "all" && t.role !== params.targetRole) return false;
      return true;
    });

    let pushed = 0;
    const deadTokens: string[] = [];
    await Promise.allSettled(
      targets.slice(0, 100).map(async (target) => {
        let res: Response;
        try {
          res = await fetch(
            `https://fcm.googleapis.com/v1/projects/${projectId}/messages:send`,
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify({
                message: {
                  token: target.token,
                  notification: { title: params.title, body: params.body },
                  data: {
                    kind: params.kind,
                    ...(params.deepLink ? { deepLink: params.deepLink } : {}),
                  },
                },
              }),
              signal: AbortSignal.timeout(5000),
            }
          );
        } catch {
          return;
        }
        if (res.ok) {
          pushed += 1;
          return;
        }
        if (res.status === 404) {
          deadTokens.push(target.token);
          return;
        }
        try {
          const body = (await res.json()) as { error?: { code?: string; message?: string } };
          const code = String(body?.error?.code || "").toUpperCase();
          if (code === "UNREGISTERED" || code === "INVALID_ARGUMENT") {
            deadTokens.push(target.token);
          }
        } catch {
          // Non-JSON error body; not enough evidence to prune.
        }
      })
    );
    if (deadTokens.length > 0) {
      await pruneFcmTokens(deadTokens).catch(() => undefined);
    }
    return { id: record.id, pushed, firebaseConfigured: true };
  } catch (err) {
    console.error("[fcm] Push send skipped:", err);
    return { id: record.id, pushed: 0, firebaseConfigured: true };
  }
}

/* ----------------------------- Rate Alerts ---------------------------- */

export async function listRateAlerts(): Promise<RateAlertRecord[]> {
  if (USE_PRISMA_PROD) {
    const rows = await (sharedPrisma as any).rateAlert.findMany({
      orderBy: { createdAt: "desc" },
    });
    return rows.map((r: any) => ({
      id: r.id,
      email: r.email,
      ...(r.phone ? { phone: r.phone } : {}),
      purity: r.purity,
      targetPrice: r.targetPrice,
      active: r.active,
      createdAt: r.createdAt.toISOString(),
    }));
  }
  return readJson<RateAlertRecord[]>(ALERTS_FILE, []);
}

export async function addRateAlert(input: Omit<RateAlertRecord, "id" | "active" | "createdAt">): Promise<RateAlertRecord> {
  if (USE_PRISMA_PROD) {
    const created = await (sharedPrisma as any).rateAlert.create({
      data: {
        email: input.email.toLowerCase().trim(),
        phone: input.phone ?? null,
        purity: input.purity,
        targetPrice: Math.round(input.targetPrice),
        active: true,
        createdAt: new Date(),
      },
    });
    return {
      id: created.id,
      email: created.email,
      ...(created.phone ? { phone: created.phone } : {}),
      purity: created.purity,
      targetPrice: created.targetPrice,
      active: created.active,
      createdAt: created.createdAt.toISOString(),
    };
  }

  const rows = await readJson<RateAlertRecord[]>(ALERTS_FILE, []);
  const rec: RateAlertRecord = {
    id: `alert_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    email: input.email.toLowerCase().trim(),
    ...(input.phone ? { phone: input.phone } : {}),
    purity: input.purity,
    targetPrice: Math.round(input.targetPrice),
    active: true,
    createdAt: new Date().toISOString(),
  };
  rows.unshift(rec);
  await writeJson(ALERTS_FILE, rows.slice(0, 1000));
  return rec;
}
