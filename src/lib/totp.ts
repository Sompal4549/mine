import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

const TOTP_FILE = path.join(process.cwd(), ".local-data", "admin-totp.json");
const BASE32_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";

interface TotpRecord {
  email: string;
  secret: string;
  enabled: boolean;
  updatedAt: string;
}

export function base32Encode(buf: Buffer): string {
  let bits = 0;
  let value = 0;
  let output = "";
  for (let i = 0; i < buf.length; i++) {
    value = (value << 8) | buf[i];
    bits += 8;
    while (bits >= 5) {
      output += BASE32_ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += BASE32_ALPHABET[(value << (5 - bits)) & 31];
  }
  return output;
}

export function base32Decode(input: string): Buffer {
  const clean = input.toUpperCase().replace(/[^A-Z2-7]/g, "");
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (let i = 0; i < clean.length; i++) {
    const idx = BASE32_ALPHABET.indexOf(clean[i]);
    if (idx === -1) continue;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return Buffer.from(out);
}

export function generateTotpSecret(): string {
  return base32Encode(crypto.randomBytes(20));
}

export function buildOtpAuthUri(email: string, secret: string): string {
  const issuer = "Shri Swami Jewellers Admin";
  const label = encodeURIComponent(`${issuer}:${email}`);
  return `otpauth://totp/${label}?secret=${secret}&issuer=${encodeURIComponent(issuer)}&digits=6&period=30`;
}

export function computeTotpCode(secret: string, timeStepCounter: number): string {
  const key = base32Decode(secret);
  const counterBuf = Buffer.alloc(8);
  counterBuf.writeUInt32BE(Math.floor(timeStepCounter / 0x100000000), 0);
  counterBuf.writeUInt32BE(timeStepCounter >>> 0, 4);

  const hmac = crypto.createHmac("sha1", key).update(counterBuf).digest();
  const offset = hmac[hmac.length - 1] & 0x0f;
  const code =
    ((hmac[offset] & 0x7f) << 24) |
    ((hmac[offset + 1] & 0xff) << 16) |
    ((hmac[offset + 2] & 0xff) << 8) |
    (hmac[offset + 3] & 0xff);

  return String(code % 1_000_000).padStart(6, "0");
}

export function verifyTotpCode(secret: string, code: string, window = 1): boolean {
  const clean = code.replace(/\D/g, "");
  if (clean.length !== 6) return false;
  const currentStep = Math.floor(Date.now() / 1000 / 30);
  for (let delta = -window; delta <= window; delta++) {
    const expected = computeTotpCode(secret, currentStep + delta);
    if (
      expected.length === clean.length &&
      crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(clean))
    ) {
      return true;
    }
  }
  return false;
}

async function readStore(): Promise<Record<string, TotpRecord>> {
  try {
    const raw = await fs.readFile(TOTP_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

async function writeStore(data: Record<string, TotpRecord>): Promise<void> {
  await fs.mkdir(path.dirname(TOTP_FILE), { recursive: true });
  await fs.writeFile(TOTP_FILE, JSON.stringify(data, null, 2), "utf8");
}

export async function getOrCreateTotpRecord(email: string): Promise<TotpRecord> {
  const key = email.trim().toLowerCase();
  const store = await readStore();
  if (store[key]) return store[key];
  const rec: TotpRecord = {
    email: key,
    secret: generateTotpSecret(),
    enabled: false,
    updatedAt: new Date().toISOString(),
  };
  store[key] = rec;
  await writeStore(store);
  return rec;
}

export async function enableTotpRecord(email: string): Promise<TotpRecord> {
  const key = email.trim().toLowerCase();
  const store = await readStore();
  const rec = store[key] ?? (await getOrCreateTotpRecord(key));
  rec.enabled = true;
  rec.updatedAt = new Date().toISOString();
  store[key] = rec;
  await writeStore(store);
  return rec;
}
