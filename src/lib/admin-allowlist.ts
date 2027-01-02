import fs from "fs/promises";
import path from "path";
import type { AdminRole } from "@/lib/admin-auth";

const ALLOWLIST_FILE = path.join(process.cwd(), ".local-data", "admin-emails.json");

export const DEFAULT_SUPER_ADMIN_EMAIL = "somfrontenddeveloper@gmail.com";

export interface AllowedAdminEntry {
  email: string;
  role: AdminRole;
  addedBy?: string;
  addedAt: string;
}

const VALID_ROLES: AdminRole[] = [
  "super_admin",
  "store_manager",
  "sales",
  "accountant",
  "inventory",
];

export function getSuperAdminEmail(): string {
  return (process.env.SUPER_ADMIN_EMAIL?.trim() || DEFAULT_SUPER_ADMIN_EMAIL).toLowerCase();
}

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isSuperAdminEmail(raw: string): boolean {
  return normalizeEmail(raw) === getSuperAdminEmail();
}

function parseEnvAllowedEmails(): AllowedAdminEntry[] {
  const raw = process.env.ADMIN_ALLOWED_EMAILS?.trim();
  if (!raw) return [];
  return raw
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const [emailPart, rolePart] = part.split(":").map((s) => s.trim());
      const role = VALID_ROLES.includes(rolePart as AdminRole)
        ? (rolePart as AdminRole)
        : "store_manager";
      return {
        email: normalizeEmail(emailPart),
        role: emailPart.toLowerCase() === getSuperAdminEmail() ? "super_admin" : role,
        addedBy: "env",
        addedAt: "",
      };
    })
    .filter((entry) => entry.email.includes("@"));
}

async function readLocalAllowlist(): Promise<AllowedAdminEntry[]> {
  try {
    const raw = await fs.readFile(ALLOWLIST_FILE, "utf8");
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is AllowedAdminEntry =>
        Boolean(item && typeof item.email === "string" && item.email.includes("@"))
    );
  } catch {
    return [];
  }
}

async function writeLocalAllowlist(entries: AllowedAdminEntry[]): Promise<void> {
  await fs.mkdir(path.dirname(ALLOWLIST_FILE), { recursive: true });
  await fs.writeFile(ALLOWLIST_FILE, JSON.stringify(entries, null, 2), "utf8");
}

export async function listAllowedAdmins(): Promise<AllowedAdminEntry[]> {
  const superEmail = getSuperAdminEmail();
  const byEmail = new Map<string, AllowedAdminEntry>();

  byEmail.set(superEmail, {
    email: superEmail,
    role: "super_admin",
    addedBy: "system",
    addedAt: "",
  });

  for (const entry of parseEnvAllowedEmails()) {
    if (!byEmail.has(entry.email)) byEmail.set(entry.email, entry);
  }

  for (const entry of await readLocalAllowlist()) {
    const email = normalizeEmail(entry.email);
    if (email === superEmail) continue;
    byEmail.set(email, {
      ...entry,
      email,
      role: VALID_ROLES.includes(entry.role) ? entry.role : "store_manager",
    });
  }

  return Array.from(byEmail.values());
}

export async function getAdminRoleByEmail(rawEmail: string): Promise<AdminRole | null> {
  const email = normalizeEmail(rawEmail);
  if (!email.includes("@")) return null;
  if (email === getSuperAdminEmail()) return "super_admin";
  const all = await listAllowedAdmins();
  return all.find((entry) => entry.email === email)?.role ?? null;
}

export async function addAllowedAdmin(params: {
  email: string;
  role?: AdminRole;
  addedBy?: string;
}): Promise<AllowedAdminEntry> {
  const email = normalizeEmail(params.email);
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new Error("Please enter a valid Gmail/email address.");
  }
  const role: AdminRole =
    email === getSuperAdminEmail()
      ? "super_admin"
      : params.role && VALID_ROLES.includes(params.role)
        ? params.role
        : "store_manager";

  const existing = await readLocalAllowlist();
  const next: AllowedAdminEntry[] = existing.filter((e) => normalizeEmail(e.email) !== email);
  const entry: AllowedAdminEntry = {
    email,
    role,
    addedBy: params.addedBy || getSuperAdminEmail(),
    addedAt: new Date().toISOString(),
  };
  if (email !== getSuperAdminEmail()) {
    next.push(entry);
    await writeLocalAllowlist(next);
  }
  return entry;
}

export async function removeAllowedAdmin(rawEmail: string): Promise<{ removed: boolean; reason?: string }> {
  const email = normalizeEmail(rawEmail);
  if (email === getSuperAdminEmail()) {
    return { removed: false, reason: "The Super Admin email cannot be removed." };
  }
  const existing = await readLocalAllowlist();
  const next = existing.filter((e) => normalizeEmail(e.email) !== email);
  if (next.length === existing.length) {
    return { removed: false, reason: "Email not found in removable allowlist (env-configured emails must be removed in Vercel env)." };
  }
  await writeLocalAllowlist(next);
  return { removed: true };
}
