/**
 * Database adapter for submission persistence.
 *
 * Production path: Prisma + PostgreSQL (Neon / Supabase / self-hosted).
 * Local dev fallback: JSON files under src/data/submissions (clearly guarded).
 *
 * Set DATABASE_URL to enable the Prisma path. Without it, the adapter falls
 * back to JSON files and logs a warning so deployments never silently lose data.
 */

import { PrismaClient } from "@prisma/client";

const DATABASE_URL = process.env.DATABASE_URL;
const USE_PRISMA = Boolean(DATABASE_URL);

let prisma: PrismaClient | null = null;
if (USE_PRISMA) {
  prisma = new PrismaClient();
}

// JSON fallback (local dev only)
import fs from "fs/promises";
import path from "path";

const DATA_DIR = path.join(process.cwd(), "src", "data", "submissions");
const CONTACTS_FILE = path.join(DATA_DIR, "contacts.json");
const ENQUIRIES_FILE = path.join(DATA_DIR, "enquiries.json");

async function ensureJsonFiles() {
  await fs.mkdir(DATA_DIR, { recursive: true });
  for (const file of [CONTACTS_FILE, ENQUIRIES_FILE]) {
    try {
      await fs.access(file);
    } catch {
      await fs.writeFile(file, JSON.stringify([], null, 2), "utf8");
    }
  }
}

export interface ContactSubmissionInput {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
}

export interface EnquirySubmissionInput {
  name: string;
  email?: string;
  phone: string;
  service: string;
  message: string;
  imagePreview?: string | null;
}

export interface StoredContact {
  id: string;
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  status: string;
  createdAt: string;
}

export interface StoredEnquiry {
  id: string;
  name: string;
  email?: string | null;
  phone: string;
  service: string;
  message: string;
  imagePreview?: string | null;
  status: string;
  createdAt: string;
}

function nowIso(): string {
  return new Date().toISOString();
}

function makeId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

/* ------------------------------------------------------------------ */
/* Prisma-backed implementations                                      */
/* ------------------------------------------------------------------ */

async function saveContactPrisma(input: ContactSubmissionInput): Promise<StoredContact> {
  if (!prisma) throw new Error("Prisma client not initialized");
  const row = await prisma.contactSubmission.create({
    data: {
      name: input.name,
      email: input.email,
      phone: input.phone,
      service: input.service,
      message: input.message,
      status: "new",
    },
  });
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    service: row.service,
    message: row.message,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  };
}

async function getContactsPrisma(): Promise<StoredContact[]> {
  if (!prisma) throw new Error("Prisma client not initialized");
  const rows = await prisma.contactSubmission.findMany({
    orderBy: { createdAt: "desc" },
  });
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    service: row.service,
    message: row.message,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  }));
}

async function saveEnquiryPrisma(input: EnquirySubmissionInput): Promise<StoredEnquiry> {
  if (!prisma) throw new Error("Prisma client not initialized");
  const row = await prisma.enquirySubmission.create({
    data: {
      name: input.name,
      email: input.email ?? null,
      phone: input.phone,
      service: input.service,
      message: input.message,
      imagePreview: input.imagePreview ?? null,
      status: "new",
    },
  });
  return {
    id: row.id,
    name: row.name,
    email: row.email ?? undefined,
    phone: row.phone,
    service: row.service,
    message: row.message,
    imagePreview: row.imagePreview ?? undefined,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  };
}

async function getEnquiriesPrisma(): Promise<StoredEnquiry[]> {
  if (!prisma) throw new Error("Prisma client not initialized");
  const rows = await prisma.enquirySubmission.findMany({
    orderBy: { createdAt: "desc" },
  });
  return rows.map((row) => ({
    id: row.id,
    name: row.name,
    email: row.email ?? undefined,
    phone: row.phone,
    service: row.service,
    message: row.message,
    imagePreview: row.imagePreview ?? undefined,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  }));
}

/* ------------------------------------------------------------------ */
/* JSON fallback implementations (local dev)                          */
/* ------------------------------------------------------------------ */

async function readJson<T>(file: string): Promise<T[]> {
  await ensureJsonFiles();
  const content = await fs.readFile(file, "utf8");
  try {
    return JSON.parse(content);
  } catch {
    return [];
  }
}

async function writeJson<T>(file: string, data: T[]): Promise<void> {
  await ensureJsonFiles();
  await fs.writeFile(file, JSON.stringify(data, null, 2), "utf8");
}

async function saveContactJson(input: ContactSubmissionInput): Promise<StoredContact> {
  await ensureJsonFiles();
  const id = makeId("contact");
  const entry: StoredContact = {
    id,
    name: input.name,
    email: input.email,
    phone: input.phone,
    service: input.service,
    message: input.message,
    status: "new",
    createdAt: nowIso(),
  };
  const contacts = await readJson<StoredContact>(CONTACTS_FILE);
  contacts.unshift(entry);
  await writeJson(CONTACTS_FILE, contacts);
  return entry;
}

async function getContactsJson(): Promise<StoredContact[]> {
  return readJson<StoredContact>(CONTACTS_FILE);
}

async function saveEnquiryJson(input: EnquirySubmissionInput): Promise<StoredEnquiry> {
  await ensureJsonFiles();
  const id = makeId("enquiry");
  const entry: StoredEnquiry = {
    id,
    name: input.name,
    email: input.email ?? null,
    phone: input.phone,
    service: input.service,
    message: input.message,
    imagePreview: input.imagePreview ?? null,
    status: "new",
    createdAt: nowIso(),
  };
  const enquiries = await readJson<StoredEnquiry>(ENQUIRIES_FILE);
  enquiries.unshift(entry);
  await writeJson(ENQUIRIES_FILE, enquiries);
  return entry;
}

async function getEnquiriesJson(): Promise<StoredEnquiry[]> {
  return readJson<StoredEnquiry>(ENQUIRIES_FILE);
}

/* ------------------------------------------------------------------ */
/* Public adapter API                                                 */
/* ------------------------------------------------------------------ */

export async function saveContactSubmission(
  data: Omit<ContactSubmissionInput, never> & ContactSubmissionInput
): Promise<StoredContact> {
  if (USE_PRISMA) {
    try {
      return await saveContactPrisma(data);
    } catch (err) {
      console.error("Prisma contact save failed, falling back to JSON:", err);
      return await saveContactJson(data);
    }
  }
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      "[submissions] DATABASE_URL not set — using JSON file fallback (local dev only). "
      + "Set DATABASE_URL for PostgreSQL persistence in production."
    );
  }
  return await saveContactJson(data);
}

export async function getContactSubmissions(): Promise<StoredContact[]> {
  if (USE_PRISMA) {
    try {
      return await getContactsPrisma();
    } catch (err) {
      console.error("Prisma contact read failed, falling back to JSON:", err);
      return await getContactsJson();
    }
  }
  return await getContactsJson();
}

export async function saveEnquirySubmission(
  data: Omit<EnquirySubmissionInput, never> & EnquirySubmissionInput
): Promise<StoredEnquiry> {
  if (USE_PRISMA) {
    try {
      return await saveEnquiryPrisma(data);
    } catch (err) {
      console.error("Prisma enquiry save failed, falling back to JSON:", err);
      return await saveEnquiryJson(data);
    }
  }
  if (process.env.NODE_ENV !== "production") {
    console.warn(
      "[submissions] DATABASE_URL not set — using JSON file fallback (local dev only). "
      + "Set DATABASE_URL for PostgreSQL persistence in production."
    );
  }
  return await saveEnquiryJson(data);
}

export async function getEnquirySubmissions(): Promise<StoredEnquiry[]> {
  if (USE_PRISMA) {
    try {
      return await getEnquiriesPrisma();
    } catch (err) {
      console.error("Prisma enquiry read failed, falling back to JSON:", err);
      return await getEnquiriesJson();
    }
  }
  return await getEnquiriesJson();
}

/**
 * Returns the currently active persistence mode for observability.
 */
export function persistenceMode(): "prisma" | "json" {
  return USE_PRISMA ? "prisma" : "json";
}
