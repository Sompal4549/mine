/**
 * Unified e-commerce persistence layer for Orders, Catalog overrides,
 * Invoice/Estimate history, Coupons, and Customer Product Reviews.
 *
 * Local dev: Atomic JSON persistence in `.local-data/` (serialized via in-process
 * write queue so concurrent API requests never clobber files).
 * Production: When DATABASE_URL is configured, Orders and InvoiceRecords also
 * persist to PostgreSQL via Prisma (schema.prisma already defines those models).
 */

import fs from "fs/promises";
import { timingSafeEqual } from "crypto";
import path from "path";
import galleryData from "@/data/gallery.json";
import { DEFAULT_COUPONS, type CouponRecord, normalizeCouponCode } from "@/lib/coupons";
import type { InvoicePayload } from "@/lib/invoice-types";
import { prisma as sharedPrisma } from "@/lib/prisma";

const USE_PRISMA = Boolean(process.env.DATABASE_URL);
const LOCAL_DIR = path.join(process.cwd(), ".local-data");

const ORDERS_FILE = path.join(LOCAL_DIR, "orders.json");
const INVOICES_FILE = path.join(LOCAL_DIR, "invoices.json");
const COUPONS_FILE = path.join(LOCAL_DIR, "coupons.json");
const REVIEWS_FILE = path.join(LOCAL_DIR, "reviews.json");
const CATALOG_OVERRIDES_FILE = path.join(LOCAL_DIR, "catalog-overrides.json");
const LEADS_FILE = path.join(LOCAL_DIR, "leads.json");

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "crafting"
  | "hallmarking"
  | "shipped"
  | "delivered"
  | "cancelled";

export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";
export type PaymentMethod = "razorpay" | "bank_transfer" | "cod" | "whatsapp";

export interface OrderTimelineEvent {
  status: string;
  note: string;
  at: string;
}

export interface StoredOrderItem {
  productId: string;
  title: string;
  sku: string;
  purity: string;
  hsnCode: string;
  size?: string;
  qty: number;
  grossWeight: number;
  lessStoneWeight: number;
  netWeight: number;
  ratePerGram: number;
  makingChargeType: "percent" | "per_gram" | "flat";
  makingChargeValue: number;
  makingAmount: number;
  stoneValue: number;
  lineSubtotal: number;
  image?: string;
}

export interface StoredOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customerPan?: string;
  customerGstin?: string;
  shippingAddress: string;
  city: string;
  pincode: string;
  customerState: string;
  supplyType: "intra" | "inter";
  items: StoredOrderItem[];
  metalTotal: number;
  makingTotal: number;
  stoneTotal: number;
  subtotalBeforeDiscount: number;
  couponCode?: string;
  discount: number;
  taxableSubtotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  grandTotal: number;
  giftWrap: boolean;
  giftMessage?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  status: OrderStatus;
  courierName?: string;
  trackingNumber?: string;
  notes?: string;
  /** Browser secret used to authorize payment actions for this order. */
  accessToken?: string;
  isLiveRates: boolean;
  timeline: OrderTimelineEvent[];
  createdAt: string;
  updatedAt: string;
}

export function isOrderAccessAuthorized(order: StoredOrder, candidate: unknown): boolean {
  if (typeof candidate !== "string" || !order.accessToken || candidate.length !== order.accessToken.length) {
    return false;
  }
  return timingSafeEqual(Buffer.from(candidate), Buffer.from(order.accessToken));
}

export interface StoredInvoiceRecord {
  id: string;
  docType: "invoice" | "estimate";
  docNumber: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  supplyType: "intra" | "inter";
  grandTotal: number;
  source: "admin" | "customer_web" | "order";
  orderNumber?: string;
  messageId?: string;
  payload: InvoicePayload;
  createdAt: string;
}

export interface StoredReview {
  id: string;
  productId: string;
  authorName: string;
  rating: number;
  title: string;
  comment: string;
  status: "pending" | "approved" | "rejected";
  verifiedOrder?: boolean;
  createdAt: string;
}

export interface StoredLead {
  id: string;
  name: string;
  givenName?: string;
  familyName?: string;
  email: string;
  emailVerified?: boolean;
  googleSub?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  locale?: string;
  avatarUrl?: string;
  provider: "google" | "email" | "mobile_app";
  source: "web_google_signin" | "mobile_google_signin" | "mobile_email_signin";
  location?: string;
  signInCount: number;
  lastSignedInAt: string;
  createdAt: string;
}

export interface CatalogItem {
  id: string;
  title: string;
  category: string;
  tags: string[];
  image: string;
  description: string;
  standImage?: string;
  modelImage?: string;
  realImage?: string;
  stockQty?: number;
  isActive?: boolean;
  purity?: string;
  customWeightGrams?: number;
}

interface CatalogOverridesFile {
  updatedAt: string;
  overrides: Record<string, Partial<CatalogItem>>;
  added: CatalogItem[];
  deletedIds: string[];
}

const writeQueues = new Map<string, Promise<unknown>>();

function serializeWrite<T>(key: string, fn: () => Promise<T>): Promise<T> {
  const prev = writeQueues.get(key) ?? Promise.resolve();
  const next = prev.then(fn, fn);
  writeQueues.set(key, next.catch(() => undefined));
  return next;
}

async function readJsonFile<T>(file: string, fallback: T): Promise<T> {
  try {
    const raw = await fs.readFile(file, "utf8");
    return JSON.parse(raw) as T;
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code === "ENOENT") return fallback;
    throw err;
  }
}

async function writeJsonAtomic<T>(file: string, data: T): Promise<void> {
  await fs.mkdir(path.dirname(file), { recursive: true, mode: 0o700 });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(tmp, JSON.stringify(data, null, 2), { encoding: "utf8", mode: 0o600 });
  await fs.rename(tmp, file);
}

/* ------------------------------ Orders ------------------------------ */

export async function listOrders(): Promise<StoredOrder[]> {
  return readJsonFile<StoredOrder[]>(ORDERS_FILE, []);
}

export async function getOrderByNumber(orderNumber: string): Promise<StoredOrder | null> {
  const target = orderNumber.trim().toUpperCase();
  const orders = await listOrders();
  return orders.find((o) => o.orderNumber.toUpperCase() === target) ?? null;
}

export async function createOrder(order: StoredOrder): Promise<StoredOrder> {
  const saved = await serializeWrite(ORDERS_FILE, async () => {
    const orders = await readJsonFile<StoredOrder[]>(ORDERS_FILE, []);
    orders.unshift(order);
    await writeJsonAtomic(ORDERS_FILE, orders);
    return order;
  });

  if (USE_PRISMA) {
    try {
      const customer = await sharedPrisma.customer.upsert({
        where: { phone: order.customerPhone },
        update: {
          name: order.customerName,
          email: order.customerEmail || undefined,
          pan: order.customerPan || undefined,
          gstin: order.customerGstin || undefined,
          address: `${order.shippingAddress}, ${order.city} - ${order.pincode}`,
          state: order.customerState,
        },
        create: {
          name: order.customerName,
          email: order.customerEmail || null,
          phone: order.customerPhone,
          pan: order.customerPan || null,
          gstin: order.customerGstin || null,
          address: `${order.shippingAddress}, ${order.city} - ${order.pincode}`,
          state: order.customerState,
        },
      });

      for (const item of order.items) {
        await sharedPrisma.product.upsert({
          where: { id: item.productId },
          update: {},
          create: {
            id: item.productId,
            sku: item.sku,
            title: item.title,
            category: "jewellery",
            purity: item.purity,
            metalType: item.purity.toLowerCase().includes("silver") ? "silver" : "gold",
            hsnCode: item.hsnCode,
            grossWeight: item.grossWeight,
            lessStoneWeight: item.lessStoneWeight,
            netWeight: item.netWeight,
            makingType: item.makingChargeType,
            makingValue: item.makingChargeValue,
            stoneValue: item.stoneValue,
            image: item.image || "",
            description: item.title,
          },
        });
      }

      await sharedPrisma.order.create({
        data: {
          id: order.id,
          orderNumber: order.orderNumber,
          customerId: customer.id,
          status: order.status,
          supplyType: order.supplyType,
          subtotal: order.taxableSubtotal,
          cgst: order.cgst,
          sgst: order.sgst,
          igst: order.igst,
          discount: order.discount,
          grandTotal: order.grandTotal,
          giftWrap: order.giftWrap,
          giftMessage: order.giftMessage ?? null,
          paymentProvider: order.paymentMethod,
          razorpayOrderId: order.razorpayOrderId ?? null,
          razorpayPaymentId: order.razorpayPaymentId ?? null,
          paymentStatus: order.paymentStatus,
          notes: order.notes ?? null,
          items: {
            create: order.items.map((it) => ({
              productId: it.productId,
              title: it.title,
              sku: it.sku,
              purity: it.purity,
              size: it.size ?? null,
              qty: it.qty,
              netWeight: it.netWeight,
              ratePerGram: it.ratePerGram,
              makingAmount: it.makingAmount,
              stoneValue: it.stoneValue,
              lineSubtotal: it.lineSubtotal,
            })),
          },
        },
      });
    } catch (err) {
      console.error("[ecommerce-store] Prisma order sync skipped (JSON saved):", err);
    }
  }

  return saved;
}

export async function updateOrder(
  orderNumber: string,
  patch: Partial<
    Pick<
      StoredOrder,
      | "status"
      | "paymentStatus"
      | "razorpayOrderId"
      | "razorpayPaymentId"
      | "courierName"
      | "trackingNumber"
      | "notes"
    >
  >,
  timelineNote?: string
): Promise<StoredOrder | null> {
  const target = orderNumber.trim().toUpperCase();
  const updated = await serializeWrite(ORDERS_FILE, async () => {
    const orders = await readJsonFile<StoredOrder[]>(ORDERS_FILE, []);
    const idx = orders.findIndex((o) => o.orderNumber.toUpperCase() === target);
    if (idx === -1) return null;

    const current = orders[idx];
    const now = new Date().toISOString();
    const next: StoredOrder = {
      ...current,
      ...patch,
      updatedAt: now,
      timeline: timelineNote
        ? [...current.timeline, { status: patch.status ?? current.status, note: timelineNote, at: now }]
        : current.timeline,
    };
    orders[idx] = next;
    await writeJsonAtomic(ORDERS_FILE, orders);
    return next;
  });

  if (updated && USE_PRISMA) {
    try {
      await sharedPrisma.order.update({
        where: { orderNumber: updated.orderNumber },
        data: {
          status: updated.status,
          paymentStatus: updated.paymentStatus,
          razorpayOrderId: updated.razorpayOrderId ?? null,
          razorpayPaymentId: updated.razorpayPaymentId ?? null,
          notes: updated.notes ?? null,
        },
      });
    } catch (err) {
      console.error("[ecommerce-store] Prisma order update skipped:", err);
    }
  }

  return updated;
}

/* ------------------------- Invoice History -------------------------- */

export async function listInvoiceRecords(): Promise<StoredInvoiceRecord[]> {
  return readJsonFile<StoredInvoiceRecord[]>(INVOICES_FILE, []);
}

export async function recordInvoice(entry: StoredInvoiceRecord): Promise<StoredInvoiceRecord> {
  return serializeWrite(INVOICES_FILE, async () => {
    const rows = await readJsonFile<StoredInvoiceRecord[]>(INVOICES_FILE, []);
    rows.unshift(entry);
    await writeJsonAtomic(INVOICES_FILE, rows.slice(0, 500));
    return entry;
  });
}

/* ----------------------------- Coupons ------------------------------ */

export async function listCoupons(): Promise<CouponRecord[]> {
  const existing = await readJsonFile<CouponRecord[] | null>(COUPONS_FILE, null);
  if (existing === null) {
    return DEFAULT_COUPONS;
  }
  return existing;
}

export async function saveCoupons(coupons: CouponRecord[]): Promise<CouponRecord[]> {
  return serializeWrite(COUPONS_FILE, async () => {
    await writeJsonAtomic(COUPONS_FILE, coupons);
    return coupons;
  });
}

export async function incrementCouponUsage(rawCode: string): Promise<void> {
  const code = normalizeCouponCode(rawCode);
  if (!code) return;
  await serializeWrite(COUPONS_FILE, async () => {
    const existing = (await readJsonFile<CouponRecord[] | null>(COUPONS_FILE, null)) ?? [...DEFAULT_COUPONS];
    const idx = existing.findIndex((c) => c.code.toUpperCase() === code);
    if (idx !== -1) {
      existing[idx] = { ...existing[idx], usedCount: (existing[idx].usedCount || 0) + 1 };
      await writeJsonAtomic(COUPONS_FILE, existing);
    }
  });
}

/* ----------------------------- Reviews ------------------------------ */

export async function listAllReviews(): Promise<StoredReview[]> {
  return readJsonFile<StoredReview[]>(REVIEWS_FILE, []);
}

export async function listApprovedReviews(productId?: string): Promise<StoredReview[]> {
  const rows = await listAllReviews();
  return rows.filter(
    (r) => r.status === "approved" && (!productId || r.productId === productId)
  );
}

export async function addReview(review: StoredReview): Promise<StoredReview> {
  return serializeWrite(REVIEWS_FILE, async () => {
    const rows = await readJsonFile<StoredReview[]>(REVIEWS_FILE, []);
    rows.unshift(review);
    await writeJsonAtomic(REVIEWS_FILE, rows.slice(0, 1000));
    return review;
  });
}

export async function moderateReview(
  id: string,
  status: "approved" | "rejected" | "pending"
): Promise<StoredReview | null> {
  return serializeWrite(REVIEWS_FILE, async () => {
    const rows = await readJsonFile<StoredReview[]>(REVIEWS_FILE, []);
    const idx = rows.findIndex((r) => r.id === id);
    if (idx === -1) return null;
    rows[idx] = { ...rows[idx], status };
    await writeJsonAtomic(REVIEWS_FILE, rows);
    return rows[idx];
  });
}

export async function deleteReview(id: string): Promise<boolean> {
  return serializeWrite(REVIEWS_FILE, async () => {
    const rows = await readJsonFile<StoredReview[]>(REVIEWS_FILE, []);
    const next = rows.filter((r) => r.id !== id);
    if (next.length === rows.length) return false;
    await writeJsonAtomic(REVIEWS_FILE, next);
    return true;
  });
}

/* ------------------------ Catalog Overrides ------------------------- */

const EMPTY_OVERRIDES: CatalogOverridesFile = {
  updatedAt: "1970-01-01T00:00:00.000Z",
  overrides: {},
  added: [],
  deletedIds: [],
};

export async function getMergedCatalog(includeInactive = false): Promise<{
  categories: typeof galleryData.categories;
  items: CatalogItem[];
  updatedAt: string;
}> {
  const ov = await readJsonFile<CatalogOverridesFile>(CATALOG_OVERRIDES_FILE, EMPTY_OVERRIDES);
  const deleted = new Set(ov.deletedIds || []);

  const baseItems: CatalogItem[] = (galleryData.items as CatalogItem[])
    .filter((it) => !deleted.has(it.id))
    .map((it) => {
      const patch = ov.overrides?.[it.id];
      return {
        stockQty: 3,
        isActive: true,
        ...it,
        ...(patch || {}),
        id: it.id,
      };
    });

  const addedItems: CatalogItem[] = (ov.added || [])
    .filter((it) => !deleted.has(it.id))
    .map((it) => ({
      stockQty: 3,
      isActive: true,
      ...it,
    }));

  const merged = [...addedItems, ...baseItems].filter(
    (it) => includeInactive || it.isActive !== false
  );

  return {
    categories: galleryData.categories,
    items: merged,
    updatedAt: ov.updatedAt === "1970-01-01T00:00:00.000Z" ? new Date().toISOString() : ov.updatedAt,
  };
}

export async function upsertCatalogProduct(
  item: CatalogItem,
  isNew: boolean
): Promise<CatalogItem> {
  return serializeWrite(CATALOG_OVERRIDES_FILE, async () => {
    const ov = await readJsonFile<CatalogOverridesFile>(CATALOG_OVERRIDES_FILE, {
      ...EMPTY_OVERRIDES,
      overrides: {},
      added: [],
      deletedIds: [],
    });

    const isBase = galleryData.items.some((b) => b.id === item.id);
    if (isNew && !isBase) {
      const existingIdx = ov.added.findIndex((a) => a.id === item.id);
      if (existingIdx >= 0) {
        ov.added[existingIdx] = item;
      } else {
        ov.added.unshift(item);
      }
      ov.deletedIds = ov.deletedIds.filter((id) => id !== item.id);
    } else if (isBase) {
      ov.overrides[item.id] = { ...(ov.overrides[item.id] || {}), ...item };
      ov.deletedIds = ov.deletedIds.filter((id) => id !== item.id);
    } else {
      const existingIdx = ov.added.findIndex((a) => a.id === item.id);
      if (existingIdx === -1) {
        ov.added.unshift(item);
      } else {
        ov.added[existingIdx] = { ...ov.added[existingIdx], ...item };
      }
    }

    ov.updatedAt = new Date().toISOString();
    await writeJsonAtomic(CATALOG_OVERRIDES_FILE, ov);
    return item;
  });
}

export async function deleteCatalogProduct(id: string): Promise<boolean> {
  return serializeWrite(CATALOG_OVERRIDES_FILE, async () => {
    const ov = await readJsonFile<CatalogOverridesFile>(CATALOG_OVERRIDES_FILE, {
      ...EMPTY_OVERRIDES,
      overrides: {},
      added: [],
      deletedIds: [],
    });
    const isBase = galleryData.items.some((b) => b.id === id);
    const wasAdded = ov.added.some((a) => a.id === id);
    if (!isBase && !wasAdded) return false;

    ov.added = ov.added.filter((a) => a.id !== id);
    delete ov.overrides[id];
    if (isBase && !ov.deletedIds.includes(id)) {
      ov.deletedIds.push(id);
    }
    ov.updatedAt = new Date().toISOString();
    await writeJsonAtomic(CATALOG_OVERRIDES_FILE, ov);
    return true;
  });
}

export async function decrementStockForOrder(items: Array<{ productId: string; qty: number }>): Promise<void> {
  await serializeWrite(CATALOG_OVERRIDES_FILE, async () => {
    const ov = await readJsonFile<CatalogOverridesFile>(CATALOG_OVERRIDES_FILE, {
      ...EMPTY_OVERRIDES,
      overrides: {},
      added: [],
      deletedIds: [],
    });
    for (const line of items) {
      const isBase = galleryData.items.some((b) => b.id === line.productId);
      if (isBase) {
        const cur = ov.overrides[line.productId]?.stockQty ?? 3;
        ov.overrides[line.productId] = {
          ...(ov.overrides[line.productId] || {}),
          stockQty: Math.max(0, cur - line.qty),
        };
      } else {
        const idx = ov.added.findIndex((a) => a.id === line.productId);
        if (idx >= 0) {
          ov.added[idx] = {
            ...ov.added[idx],
            stockQty: Math.max(0, (ov.added[idx].stockQty ?? 3) - line.qty),
          };
        }
      }
    }
    ov.updatedAt = new Date().toISOString();
    await writeJsonAtomic(CATALOG_OVERRIDES_FILE, ov);
  });
}

export function ecommercePersistenceMode(): "prisma+json" | "json" {
  return USE_PRISMA ? "prisma+json" : "json";
}

/* ------------------------------ Leads ------------------------------- */

export async function listLeads(): Promise<StoredLead[]> {
  return readJsonFile<StoredLead[]>(LEADS_FILE, []);
}

export async function upsertLead(input: {
  name: string;
  givenName?: string;
  familyName?: string;
  email: string;
  emailVerified?: boolean;
  googleSub?: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
  locale?: string;
  avatarUrl?: string;
  provider: StoredLead["provider"];
  source: StoredLead["source"];
  location?: string;
}): Promise<StoredLead> {
  const email = input.email.trim().toLowerCase();
  const now = new Date().toISOString();

  const saved = await serializeWrite(LEADS_FILE, async () => {
    const rows = await readJsonFile<StoredLead[]>(LEADS_FILE, []);
    const idx = rows.findIndex((r) => r.email.toLowerCase() === email);
    if (idx >= 0) {
      const prev = rows[idx];
      const updated: StoredLead = {
        ...prev,
        name: input.name.trim() || prev.name,
        givenName: input.givenName?.trim() || prev.givenName,
        familyName: input.familyName?.trim() || prev.familyName,
        emailVerified: input.emailVerified ?? prev.emailVerified,
        googleSub: input.googleSub?.trim() || prev.googleSub,
        phone: input.phone?.trim() || prev.phone,
        address: input.address?.trim() || prev.address,
        city: input.city?.trim() || prev.city,
        state: input.state?.trim() || prev.state,
        postalCode: input.postalCode?.trim() || prev.postalCode,
        country: input.country?.trim() || prev.country,
        locale: input.locale?.trim() || prev.locale,
        avatarUrl: input.avatarUrl?.trim() || prev.avatarUrl,
        location: input.location?.trim() || prev.location,
        signInCount: (prev.signInCount || 1) + 1,
        lastSignedInAt: now,
      };
      rows[idx] = updated;
      await writeJsonAtomic(LEADS_FILE, rows);
      return updated;
    }

    const created: StoredLead = {
      id: `lead_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      name: input.name.trim() || email.split("@")[0],
      ...(input.givenName?.trim() ? { givenName: input.givenName.trim() } : {}),
      ...(input.familyName?.trim() ? { familyName: input.familyName.trim() } : {}),
      email,
      ...(typeof input.emailVerified === "boolean" ? { emailVerified: input.emailVerified } : {}),
      ...(input.googleSub?.trim() ? { googleSub: input.googleSub.trim() } : {}),
      ...(input.phone?.trim() ? { phone: input.phone.trim() } : {}),
      ...(input.address?.trim() ? { address: input.address.trim() } : {}),
      ...(input.city?.trim() ? { city: input.city.trim() } : {}),
      ...(input.state?.trim() ? { state: input.state.trim() } : {}),
      ...(input.postalCode?.trim() ? { postalCode: input.postalCode.trim() } : {}),
      ...(input.country?.trim() ? { country: input.country.trim() } : {}),
      ...(input.locale?.trim() ? { locale: input.locale.trim() } : {}),
      ...(input.avatarUrl?.trim() ? { avatarUrl: input.avatarUrl.trim() } : {}),
      provider: input.provider,
      source: input.source,
      ...(input.location?.trim() ? { location: input.location.trim() } : {}),
      signInCount: 1,
      lastSignedInAt: now,
      createdAt: now,
    };
    rows.unshift(created);
    await writeJsonAtomic(LEADS_FILE, rows.slice(0, 2000));
    return created;
  });

  if (USE_PRISMA) {
    try {
      await sharedPrisma.customer.upsert({
        where: { email },
        update: {
          name: saved.name,
          ...(saved.phone ? { phone: saved.phone } : {}),
          ...(saved.address ? { address: saved.address } : {}),
          ...(saved.state ? { state: saved.state } : {}),
        },
        create: {
          name: saved.name,
          email,
          phone: saved.phone || `lead-${saved.id}`,
          address: saved.address || null,
          state: saved.state || null,
        },
      });
    } catch (err) {
      console.error("[ecommerce-store] Prisma lead sync skipped:", err);
    }
  }

  return saved;
}
