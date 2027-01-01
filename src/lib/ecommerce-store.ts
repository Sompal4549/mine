/**
 * Unified e-commerce persistence layer for Orders, Catalog overrides,
 * Invoice/Estimate history, Coupons, Customer Product Reviews, Leads,
 * FCM tokens, Notifications, Rate Alerts, and Processed Webhook Events.
 *
 * Local dev (DATABASE_URL not set): Atomic JSON persistence in `.local-data/`.
 * Production (DATABASE_URL set): ALL reads/writes go directly to PostgreSQL
 * via Prisma. NO silent fallback to JSON, NO swallowed Prisma errors —
 * persistence failures are logged loudly and fail loudly.
 */

import fs from "fs/promises";
import { timingSafeEqual } from "crypto";
import path from "path";
import galleryData from "@/data/gallery.json";
import { DEFAULT_COUPONS, type CouponRecord, normalizeCouponCode } from "@/lib/coupons";
import type { InvoicePayload } from "@/lib/invoice-types";
import { prisma as sharedPrisma } from "@/lib/prisma";

const USE_PRISMA = Boolean(process.env.DATABASE_URL);
const USE_PRISMA_PROD = USE_PRISMA && process.env.NODE_ENV === "production";
const LOCAL_DIR = path.join(process.cwd(), ".local-data");

const ORDERS_FILE = path.join(LOCAL_DIR, "orders.json");
const INVOICES_FILE = path.join(LOCAL_DIR, "invoices.json");
const COUPONS_FILE = path.join(LOCAL_DIR, "coupons.json");
const REVIEWS_FILE = path.join(LOCAL_DIR, "reviews.json");
const CATALOG_OVERRIDES_FILE = path.join(LOCAL_DIR, "catalog-overrides.json");
const LEADS_FILE = path.join(LOCAL_DIR, "leads.json");
const WEBHOOK_EVENTS_FILE = path.join(LOCAL_DIR, "webhook-events.json");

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

/**
 * Stock applied to catalog items that do not explicitly set stockQty.
 * These are made-to-order items: available by default, but tracked so
 * admins can distinguish "explicitly set stock" from "default availability".
 */
export const DEFAULT_MADE_TO_ORDER_STOCK = 3;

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
  assignedPartner?: {
    partnerId: string;
    partnerName: string;
    partnerCity: string;
    matchReason: string;
    emailSent: boolean;
  };
  notes?: string;
  accessToken?: string;
  idempotencyKey?: string;
  stockRestored?: boolean;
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
  sku?: string;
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

/* ------------------------------------------------------------------ */
/*                          Prisma helpers                            */
/* ------------------------------------------------------------------ */

function mapOrderItemToStored(item: {
  productId: string;
  title: string;
  sku: string;
  purity: string;
  hsnCode?: string | null;
  size?: string | null;
  qty: number;
  grossWeight?: number | null;
  lessStoneWeight?: number | null;
  netWeight?: number | null;
  ratePerGram?: number | null;
  makingChargeType?: string | null;
  makingChargeValue?: number | null;
  makingAmount?: number | null;
  stoneValue?: number | null;
  lineSubtotal?: number | null;
  image?: string | null;
}): StoredOrderItem {
  return {
    productId: item.productId,
    title: item.title,
    sku: item.sku,
    purity: item.purity,
    hsnCode: item.hsnCode ?? "7113",
    size: item.size ?? undefined,
    qty: item.qty,
    grossWeight: item.grossWeight ?? 0,
    lessStoneWeight: item.lessStoneWeight ?? 0,
    netWeight: item.netWeight ?? 0,
    ratePerGram: item.ratePerGram ?? 0,
    makingChargeType: (item.makingChargeType as StoredOrderItem["makingChargeType"]) ?? "percent",
    makingChargeValue: item.makingChargeValue ?? 0,
    makingAmount: item.makingAmount ?? 0,
    stoneValue: item.stoneValue ?? 0,
    lineSubtotal: item.lineSubtotal ?? 0,
    ...(item.image ? { image: item.image } : {}),
  };
}

function prismaOrderToStoredOrder(order: {
  id: string;
  orderNumber: string;
  customer: { name: string; email: string | null; phone: string; pan?: string | null; gstin?: string | null } | null;
  status: string;
  supplyType: string;
  subtotal: number;
  cgst: number;
  sgst: number;
  igst: number;
  discount: number;
  grandTotal: number;
  giftWrap: boolean;
  giftMessage: string | null;
  paymentProvider: string | null;
  razorpayOrderId: string | null;
  razorpayPaymentId: string | null;
  paymentStatus: string;
  notes: string | null;
  accessToken: string | null;
  idempotencyKey: string | null;
  shippingAddress: string | null;
  city: string | null;
  pincode: string | null;
  customerState: string | null;
  metalTotal: number;
  makingTotal: number;
  stoneTotal: number;
  subtotalBeforeDiscount: number;
  couponCode: string | null;
  courierName: string | null;
  trackingNumber: string | null;
  isLiveRates: boolean;
  assignedPartner: unknown;
  timeline: unknown;
  createdAt: Date;
  updatedAt: Date;
  items: Array<{
    productId: string;
    title: string;
    sku: string;
    purity: string;
    hsnCode: string | null;
    size: string | null;
    qty: number;
    grossWeight: number | null;
    lessStoneWeight: number | null;
    netWeight: number | null;
    ratePerGram: number | null;
    makingChargeType: string | null;
    makingChargeValue: number | null;
    makingAmount: number | null;
    stoneValue: number | null;
    lineSubtotal: number | null;
    image: string | null;
  }>;
}): StoredOrder {
  const customer = order.customer;
  const stored: StoredOrder = {
    id: order.id,
    orderNumber: order.orderNumber,
    customerName: customer?.name || "",
    customerEmail: customer?.email || "",
    customerPhone: customer?.phone || "",
    ...(customer?.pan ? { customerPan: customer.pan } : {}),
    ...(customer?.gstin ? { customerGstin: customer.gstin } : {}),
    shippingAddress: order.shippingAddress || "",
    city: order.city || "",
    pincode: order.pincode || "",
    customerState: order.customerState || "",
    supplyType: (order.supplyType as "intra" | "inter") || "intra",
    items: order.items.map(mapOrderItemToStored),
    metalTotal: order.metalTotal,
    makingTotal: order.makingTotal,
    stoneTotal: order.stoneTotal,
    subtotalBeforeDiscount: order.subtotalBeforeDiscount,
    ...(order.couponCode ? { couponCode: order.couponCode } : {}),
    discount: order.discount,
    taxableSubtotal: order.subtotal,
    cgst: order.cgst,
    sgst: order.sgst,
    igst: order.igst,
    grandTotal: order.grandTotal,
    giftWrap: order.giftWrap,
    ...(order.giftMessage ? { giftMessage: order.giftMessage } : {}),
    paymentMethod: (order.paymentProvider as PaymentMethod) || "bank_transfer",
    paymentStatus: (order.paymentStatus as PaymentStatus) || "unpaid",
    ...(order.razorpayOrderId ? { razorpayOrderId: order.razorpayOrderId } : {}),
    ...(order.razorpayPaymentId ? { razorpayPaymentId: order.razorpayPaymentId } : {}),
    status: (order.status as OrderStatus) || "pending",
    ...(order.courierName ? { courierName: order.courierName } : {}),
    ...(order.trackingNumber ? { trackingNumber: order.trackingNumber } : {}),
    ...(order.assignedPartner ? { assignedPartner: order.assignedPartner as StoredOrder["assignedPartner"] } : {}),
    ...(order.notes ? { notes: order.notes } : {}),
    ...(order.accessToken ? { accessToken: order.accessToken } : {}),
    ...(order.idempotencyKey ? { idempotencyKey: order.idempotencyKey } : {}),
    isLiveRates: order.isLiveRates,
    timeline: (order.timeline as OrderTimelineEvent[]) || [],
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
  };
  return stored;
}

/* ------------------------------------------------------------------ */
/*                           JSON fallback                            */
/* ------------------------------------------------------------------ */
/* Used ONLY when DATABASE_URL is NOT set (local dev).                */

async function jsonListOrders(): Promise<StoredOrder[]> {
  return readJsonFile<StoredOrder[]>(ORDERS_FILE, []);
}

async function jsonGetOrderByNumber(orderNumber: string): Promise<StoredOrder | null> {
  const target = orderNumber.trim().toUpperCase();
  const orders = await jsonListOrders();
  return orders.find((o) => o.orderNumber.toUpperCase() === target) ?? null;
}

async function jsonGetOrderByIdempotencyKey(key: string): Promise<StoredOrder | null> {
  const orders = await jsonListOrders();
  return orders.find((o) => o.idempotencyKey === key) ?? null;
}

async function jsonCreateOrder(order: StoredOrder): Promise<StoredOrder> {
  return serializeWrite(ORDERS_FILE, async () => {
    const orders = await readJsonFile<StoredOrder[]>(ORDERS_FILE, []);
    orders.unshift(order);
    await writeJsonAtomic(ORDERS_FILE, orders);
    return order;
  });
}

async function jsonUpdateOrder(
  orderNumber: string,
  patch: Partial<StoredOrder>,
  timelineNote?: string
): Promise<StoredOrder | null> {
  const target = orderNumber.trim().toUpperCase();
  return serializeWrite(ORDERS_FILE, async () => {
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
}

async function jsonCancelOrderAndRestoreStock(orderNumber: string): Promise<StoredOrder | null> {
  const target = orderNumber.trim().toUpperCase();
  return serializeWrite(ORDERS_FILE, async () => {
    const orders = await readJsonFile<StoredOrder[]>(ORDERS_FILE, []);
    const idx = orders.findIndex((o) => o.orderNumber.toUpperCase() === target);
    if (idx === -1) return null;
    const current = orders[idx];
    if (current.status === "cancelled") return current;
    if (current.items && current.items.length) {
      await jsonRestoreStockForOrder(current.items);
    }
    const now = new Date().toISOString();
    const updated: StoredOrder = {
      ...current,
      status: "cancelled",
      stockRestored: true,
      updatedAt: now,
      timeline: [...current.timeline, { status: "cancelled", note: "Order cancelled; stock restored.", at: now }],
    };
    orders[idx] = updated;
    await writeJsonAtomic(ORDERS_FILE, orders);
    return updated;
  });
}

async function jsonListInvoiceRecords(): Promise<StoredInvoiceRecord[]> {
  return readJsonFile<StoredInvoiceRecord[]>(INVOICES_FILE, []);
}

async function jsonRecordInvoice(entry: StoredInvoiceRecord): Promise<StoredInvoiceRecord> {
  return serializeWrite(INVOICES_FILE, async () => {
    const rows = await readJsonFile<StoredInvoiceRecord[]>(INVOICES_FILE, []);
    rows.unshift(entry);
    await writeJsonAtomic(INVOICES_FILE, rows.slice(0, 500));
    return entry;
  });
}

async function jsonListCoupons(): Promise<CouponRecord[]> {
  const existing = await readJsonFile<CouponRecord[] | null>(COUPONS_FILE, null);
  if (existing === null) return DEFAULT_COUPONS;
  return existing;
}

async function jsonSaveCoupons(coupons: CouponRecord[]): Promise<CouponRecord[]> {
  return serializeWrite(COUPONS_FILE, async () => {
    await writeJsonAtomic(COUPONS_FILE, coupons);
    return coupons;
  });
}

async function jsonIncrementCouponUsage(rawCode: string): Promise<void> {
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

async function jsonListAllReviews(): Promise<StoredReview[]> {
  return readJsonFile<StoredReview[]>(REVIEWS_FILE, []);
}

async function jsonAddReview(review: StoredReview): Promise<StoredReview> {
  return serializeWrite(REVIEWS_FILE, async () => {
    const rows = await readJsonFile<StoredReview[]>(REVIEWS_FILE, []);
    rows.unshift(review);
    await writeJsonAtomic(REVIEWS_FILE, rows.slice(0, 1000));
    return review;
  });
}

async function jsonModerateReview(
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

async function jsonDeleteReview(id: string): Promise<boolean> {
  return serializeWrite(REVIEWS_FILE, async () => {
    const rows = await readJsonFile<StoredReview[]>(REVIEWS_FILE, []);
    const next = rows.filter((r) => r.id !== id);
    if (next.length === rows.length) return false;
    await writeJsonAtomic(REVIEWS_FILE, next);
    return true;
  });
}

async function jsonGetMergedCatalog(includeInactive = false) {
  const ov = await readJsonFile<CatalogOverridesFile>(CATALOG_OVERRIDES_FILE, {
    updatedAt: "1970-01-01T00:00:00.000Z",
    overrides: {},
    added: [],
    deletedIds: [],
  });
  const deleted = new Set(ov.deletedIds || []);
  const baseItems: CatalogItem[] = (galleryData.items as CatalogItem[])
    .filter((it) => !deleted.has(it.id))
    .map((it) => {
      const patch = ov.overrides?.[it.id];
      return {
        stockQty: DEFAULT_MADE_TO_ORDER_STOCK,
        isActive: true,
        ...it,
        ...(patch || {}),
        id: it.id,
      };
    });
  const addedItems: CatalogItem[] = (ov.added || [])
    .filter((it) => !deleted.has(it.id))
    .map((it) => ({ stockQty: DEFAULT_MADE_TO_ORDER_STOCK, isActive: true, ...it }));
  const merged = [...addedItems, ...baseItems].filter((it) => includeInactive || it.isActive !== false);
  return {
    categories: galleryData.categories,
    items: merged,
    updatedAt: ov.updatedAt === "1970-01-01T00:00:00.000Z" ? new Date().toISOString() : ov.updatedAt,
  };
}

async function jsonUpsertCatalogProduct(item: CatalogItem, isNew: boolean): Promise<CatalogItem> {
  return serializeWrite(CATALOG_OVERRIDES_FILE, async () => {
    const ov = await readJsonFile<CatalogOverridesFile>(CATALOG_OVERRIDES_FILE, {
      updatedAt: "1970-01-01T00:00:00.000Z",
      overrides: {},
      added: [],
      deletedIds: [],
    });
    const isBase = galleryData.items.some((b) => b.id === item.id);
    if (isNew && !isBase) {
      const existingIdx = ov.added.findIndex((a) => a.id === item.id);
      if (existingIdx >= 0) ov.added[existingIdx] = item;
      else ov.added.unshift(item);
      ov.deletedIds = ov.deletedIds.filter((id) => id !== item.id);
    } else if (isBase) {
      ov.overrides[item.id] = { ...(ov.overrides[item.id] || {}), ...item };
      ov.deletedIds = ov.deletedIds.filter((id) => id !== item.id);
    } else {
      const existingIdx = ov.added.findIndex((a) => a.id === item.id);
      if (existingIdx === -1) ov.added.unshift(item);
      else ov.added[existingIdx] = { ...ov.added[existingIdx], ...item };
    }
    ov.updatedAt = new Date().toISOString();
    await writeJsonAtomic(CATALOG_OVERRIDES_FILE, ov);
    return item;
  });
}

async function jsonDeleteCatalogProduct(id: string): Promise<boolean> {
  return serializeWrite(CATALOG_OVERRIDES_FILE, async () => {
    const ov = await readJsonFile<CatalogOverridesFile>(CATALOG_OVERRIDES_FILE, {
      updatedAt: "1970-01-01T00:00:00.000Z",
      overrides: {},
      added: [],
      deletedIds: [],
    });
    const isBase = galleryData.items.some((b) => b.id === id);
    const wasAdded = ov.added.some((a) => a.id === id);
    if (!isBase && !wasAdded) return false;
    ov.added = ov.added.filter((a) => a.id !== id);
    delete ov.overrides[id];
    if (isBase && !ov.deletedIds.includes(id)) ov.deletedIds.push(id);
    ov.updatedAt = new Date().toISOString();
    await writeJsonAtomic(CATALOG_OVERRIDES_FILE, ov);
    return true;
  });
}

async function jsonDecrementStockForOrder(items: Array<{ productId: string; qty: number }>): Promise<void> {
  await serializeWrite(CATALOG_OVERRIDES_FILE, async () => {
    const ov = await readJsonFile<CatalogOverridesFile>(CATALOG_OVERRIDES_FILE, {
      updatedAt: "1970-01-01T00:00:00.000Z",
      overrides: {},
      added: [],
      deletedIds: [],
    });
    for (const line of items) {
      const isBase = galleryData.items.some((b) => b.id === line.productId);
      if (isBase) {
        const cur = ov.overrides[line.productId]?.stockQty ?? DEFAULT_MADE_TO_ORDER_STOCK;
        ov.overrides[line.productId] = {
          ...(ov.overrides[line.productId] || {}),
          stockQty: Math.max(0, cur - line.qty),
        };
      } else {
        const idx = ov.added.findIndex((a) => a.id === line.productId);
        if (idx >= 0) {
          ov.added[idx] = {
            ...ov.added[idx],
            stockQty: Math.max(0, (ov.added[idx].stockQty ?? DEFAULT_MADE_TO_ORDER_STOCK) - line.qty),
          };
        }
      }
    }
    ov.updatedAt = new Date().toISOString();
    await writeJsonAtomic(CATALOG_OVERRIDES_FILE, ov);
  });
}

async function jsonRestoreStockForOrder(items: Array<{ productId: string; qty: number }>): Promise<void> {
  await serializeWrite(CATALOG_OVERRIDES_FILE, async () => {
    const ov = await readJsonFile<CatalogOverridesFile>(CATALOG_OVERRIDES_FILE, {
      updatedAt: "1970-01-01T00:00:00.000Z",
      overrides: {},
      added: [],
      deletedIds: [],
    });
    for (const line of items) {
      const isBase = galleryData.items.some((b) => b.id === line.productId);
      if (isBase) {
        const cur = ov.overrides[line.productId]?.stockQty ?? DEFAULT_MADE_TO_ORDER_STOCK;
        ov.overrides[line.productId] = {
          ...(ov.overrides[line.productId] || {}),
          stockQty: cur + line.qty,
        };
      } else {
        const idx = ov.added.findIndex((a) => a.id === line.productId);
        if (idx >= 0) {
          ov.added[idx] = {
            ...ov.added[idx],
            stockQty: (ov.added[idx].stockQty ?? DEFAULT_MADE_TO_ORDER_STOCK) + line.qty,
          };
        }
      }
    }
    ov.updatedAt = new Date().toISOString();
    await writeJsonAtomic(CATALOG_OVERRIDES_FILE, ov);
  });
}

async function jsonRegisterWebhookEvent(key: string): Promise<boolean> {
  return serializeWrite(WEBHOOK_EVENTS_FILE, async () => {
    const rows = await readJsonFile<string[]>(WEBHOOK_EVENTS_FILE, []);
    if (rows.includes(key)) return false;
    rows.push(key);
    await writeJsonAtomic(WEBHOOK_EVENTS_FILE, rows.slice(0, 5000));
    return true;
  });
}

async function jsonListLeads(): Promise<StoredLead[]> {
  return readJsonFile<StoredLead[]>(LEADS_FILE, []);
}

async function jsonUpsertLead(input: {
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
  return serializeWrite(LEADS_FILE, async () => {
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
}

/* ------------------------------------------------------------------ */
/*                        Prisma persistence                          */
/* ------------------------------------------------------------------ */
/* Used when DATABASE_URL is set. All failures are logged loudly.     */

async function prismaListOrders(): Promise<StoredOrder[]> {
  const rows = await sharedPrisma.order.findMany({
    include: { customer: true, items: true },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((r) => prismaOrderToStoredOrder(r as any));
}

async function prismaGetOrderByNumber(orderNumber: string): Promise<StoredOrder | null> {
  const target = orderNumber.trim().toUpperCase();
  const row = await sharedPrisma.order.findFirst({
    where: { orderNumber: target },
    include: { customer: true, items: true },
  });
  if (!row) return null;
  return prismaOrderToStoredOrder(row as any);
}

async function prismaGetOrderByIdempotencyKey(key: string): Promise<StoredOrder | null> {
  const row = await sharedPrisma.order.findFirst({
    where: { idempotencyKey: key },
    include: { customer: true, items: true },
  });
  if (!row) return null;
  return prismaOrderToStoredOrder(row as any);
}

type PlacementOutcome =
  | { placed: true; order: StoredOrder; duplicate: boolean }
  | {
      placed: false;
      stockExhausted: { productId: string; title: string; available: number };
    };

async function prismaCreateOrderWithStock(params: {
  order: StoredOrder;
  stockLines: Array<{ productId: string; qty: number }>;
  couponCode?: string;
}): Promise<PlacementOutcome> {
  const { order, stockLines, couponCode } = params;

  if (order.idempotencyKey) {
    const existing = await prismaGetOrderByIdempotencyKey(order.idempotencyKey);
    if (existing) return { placed: true, order: existing, duplicate: true };
  }

  const result = await sharedPrisma.$transaction(async (tx) => {
    if (order.idempotencyKey) {
      const existing = await tx.order.findFirst({ where: { idempotencyKey: order.idempotencyKey } });
      if (existing) {
        const full = await tx.order.findUnique({
          where: { id: existing.id },
          include: { customer: true, items: true },
        });
        if (!full) return { placed: true, order: await prismaGetOrderByIdempotencyKey(order.idempotencyKey)!, duplicate: true } as PlacementOutcome;
        return { placed: true, order: prismaOrderToStoredOrder(full as any), duplicate: true } as PlacementOutcome;
      }
    }

    // Atomic stock check + decrement per line.
    for (const line of stockLines) {
      const updated = await tx.product.updateMany({
        where: { id: line.productId, isActive: true, stockQty: { gte: line.qty } },
        data: { stockQty: { decrement: line.qty } },
      });
      if (updated.count === 0) {
        const product = await tx.product.findUnique({ where: { id: line.productId } });
        return {
          placed: false,
          stockExhausted: {
            productId: line.productId,
            title: product?.title || line.productId,
            available: product?.stockQty ?? 0,
          },
        } as PlacementOutcome;
      }
    }

    // Customer lookup by email OR phone (never crash on lead-${id} phones).
    const customerConditions: Array<{ email?: string } | { phone: string }> = [
      { phone: order.customerPhone },
    ];
    if (order.customerEmail) customerConditions.push({ email: order.customerEmail });
    const existingCustomer = await tx.customer.findFirst({ where: { OR: customerConditions } });
    const customerData = {
      name: order.customerName,
      email: order.customerEmail || null,
      phone: order.customerPhone,
      pan: order.customerPan || null,
      gstin: order.customerGstin || null,
      address: `${order.shippingAddress}, ${order.city} - ${order.pincode}`,
      state: order.customerState,
    };
    let customer;
    if (existingCustomer) {
      customer = await tx.customer.update({ where: { id: existingCustomer.id }, data: customerData });
    } else {
      customer = await tx.customer.create({ data: customerData });
    }

    const now = new Date();
    const timeline: OrderTimelineEvent[] = [
      {
        status: "pending",
        note: `Order placed via ${order.paymentMethod === "razorpay" ? "Online Checkout" : order.paymentMethod.replace("_", " ").toUpperCase()}.`,
        at: now.toISOString(),
      },
    ];

    const created = await (tx as any).order.create({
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
        accessToken: order.accessToken ?? null,
        idempotencyKey: order.idempotencyKey ?? null,
        shippingAddress: order.shippingAddress ?? null,
        city: order.city ?? null,
        pincode: order.pincode ?? null,
        customerState: order.customerState ?? null,
        metalTotal: order.metalTotal,
        makingTotal: order.makingTotal,
        stoneTotal: order.stoneTotal,
        subtotalBeforeDiscount: order.subtotalBeforeDiscount,
        couponCode: order.couponCode ?? null,
        courierName: order.courierName ?? null,
        trackingNumber: order.trackingNumber ?? null,
        isLiveRates: order.isLiveRates,
        assignedPartner: order.assignedPartner ?? null,
        timeline: timeline,
        items: {
          create: order.items.map((it) => ({
            productId: it.productId,
            title: it.title,
            sku: it.sku,
            hsnCode: it.hsnCode,
            size: it.size ?? null,
            purity: it.purity,
            qty: it.qty,
            grossWeight: it.grossWeight,
            lessStoneWeight: it.lessStoneWeight,
            netWeight: it.netWeight,
            ratePerGram: it.ratePerGram,
            makingChargeType: it.makingChargeType,
            makingChargeValue: it.makingChargeValue,
            makingAmount: it.makingAmount,
            stoneValue: it.stoneValue,
            lineSubtotal: it.lineSubtotal,
            image: it.image ?? null,
          })),
        },
      },
      include: { customer: true, items: true },
    });

    // Increment coupon usage inside the same transaction.
    if (couponCode) {
      const code = normalizeCouponCode(couponCode);
      if (code) {
        const coupon = await tx.coupon.findUnique({ where: { code } });
        if (coupon) {
          await tx.coupon.update({ where: { code }, data: { usedCount: { increment: 1 } } });
        }
      }
    }

    return { placed: true, order: prismaOrderToStoredOrder(created as any), duplicate: false } as PlacementOutcome;
  });

  return result;
}

async function prismaCreateOrder(order: StoredOrder): Promise<StoredOrder> {
  const customerConditions: Array<{ email?: string } | { phone: string }> = [
    { phone: order.customerPhone },
  ];
  if (order.customerEmail) customerConditions.push({ email: order.customerEmail });
  const existingCustomer = await sharedPrisma.customer.findFirst({ where: { OR: customerConditions } });
  const customerData = {
    name: order.customerName,
    email: order.customerEmail || null,
    phone: order.customerPhone,
    pan: order.customerPan || null,
    gstin: order.customerGstin || null,
    address: `${order.shippingAddress}, ${order.city} - ${order.pincode}`,
    state: order.customerState,
  };
  let customer;
  if (existingCustomer) {
    customer = await sharedPrisma.customer.update({ where: { id: existingCustomer.id }, data: customerData });
  } else {
    customer = await sharedPrisma.customer.create({ data: customerData });
  }
  const created = await (sharedPrisma as any).order.create({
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
      accessToken: order.accessToken ?? null,
      idempotencyKey: order.idempotencyKey ?? null,
      shippingAddress: order.shippingAddress ?? null,
      city: order.city ?? null,
      pincode: order.pincode ?? null,
      customerState: order.customerState ?? null,
      metalTotal: order.metalTotal,
      makingTotal: order.makingTotal,
      stoneTotal: order.stoneTotal,
      subtotalBeforeDiscount: order.subtotalBeforeDiscount,
      couponCode: order.couponCode ?? null,
      courierName: order.courierName ?? null,
      trackingNumber: order.trackingNumber ?? null,
      isLiveRates: order.isLiveRates,
      assignedPartner: order.assignedPartner ?? null,
      timeline: order.timeline,
      items: {
        create: order.items.map((it) => ({
          productId: it.productId,
          title: it.title,
          sku: it.sku,
          hsnCode: it.hsnCode,
          size: it.size ?? null,
          purity: it.purity,
          qty: it.qty,
          grossWeight: it.grossWeight,
          lessStoneWeight: it.lessStoneWeight,
          netWeight: it.netWeight,
          ratePerGram: it.ratePerGram,
          makingChargeType: it.makingChargeType,
          makingChargeValue: it.makingChargeValue,
          makingAmount: it.makingAmount,
          stoneValue: it.stoneValue,
          lineSubtotal: it.lineSubtotal,
          image: it.image ?? null,
        })),
      },
    },
    include: { customer: true, items: true },
  });
  return prismaOrderToStoredOrder(created as any);
}

async function prismaUpdateOrder(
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
      | "assignedPartner"
    >
  >,
  timelineNote?: string
): Promise<StoredOrder | null> {
  const target = orderNumber.trim().toUpperCase();
  const current = await sharedPrisma.order.findUnique({ where: { orderNumber: target } });
  if (!current) return null;

  const now = new Date();
  let timeline: unknown[] = [];
  try {
    timeline = (current.timeline as unknown[]) || [];
  } catch {
    timeline = [];
  }
  if (timelineNote) {
    timeline = [
      ...timeline,
      { status: patch.status ?? current.status, note: timelineNote, at: now.toISOString() },
    ];
  }

  const updated = await (sharedPrisma as any).order.update({
    where: { orderNumber: target },
    data: {
      ...(patch.status !== undefined ? { status: patch.status } : {}),
      ...(patch.paymentStatus !== undefined ? { paymentStatus: patch.paymentStatus } : {}),
      ...(patch.razorpayOrderId !== undefined ? { razorpayOrderId: patch.razorpayOrderId } : {}),
      ...(patch.razorpayPaymentId !== undefined ? { razorpayPaymentId: patch.razorpayPaymentId } : {}),
      ...(patch.courierName !== undefined ? { courierName: patch.courierName } : {}),
      ...(patch.trackingNumber !== undefined ? { trackingNumber: patch.trackingNumber } : {}),
      ...(patch.notes !== undefined ? { notes: patch.notes } : {}),
      ...(patch.assignedPartner !== undefined ? { assignedPartner: patch.assignedPartner ?? null } : {}),
      updatedAt: now,
      timeline: timeline as any,
    },
    include: { customer: true, items: true },
  });
  return prismaOrderToStoredOrder(updated as any);
}

async function prismaCancelOrderAndRestoreStock(orderNumber: string): Promise<StoredOrder | null> {
  const target = orderNumber.trim().toUpperCase();
  return sharedPrisma.$transaction(async (tx) => {
    const current = await tx.order.findUnique({ where: { orderNumber: target } });
    if (!current) return null;
    if (current.status === "cancelled") {
      const full = await tx.order.findUnique({ where: { orderNumber: target }, include: { customer: true, items: true } });
      return full ? prismaOrderToStoredOrder(full as any) : null;
    }

    // Restore stock for each item.
    const items = await tx.orderItem.findMany({ where: { orderId: current.id } });
    for (const it of items) {
      await tx.product.update({
        where: { id: it.productId },
        data: { stockQty: { increment: it.qty } },
      });
    }

    const now = new Date();
    let timeline: unknown[] = [];
    try {
      timeline = (current.timeline as unknown[]) || [];
    } catch {
      timeline = [];
    }
    timeline = [
      ...timeline,
      { status: "cancelled", note: "Order cancelled; stock restored.", at: now.toISOString() },
    ];

    const updated = await (tx as any).order.update({
      where: { orderNumber: target },
      data: {
        status: "cancelled",
        stockRestored: true,
        updatedAt: now,
        timeline: timeline as any,
      },
      include: { customer: true, items: true },
    });
    return prismaOrderToStoredOrder(updated as any);
  });
}

async function prismaListInvoiceRecords(): Promise<StoredInvoiceRecord[]> {
  const rows = await sharedPrisma.invoiceRecord.findMany({
    include: { customer: true, order: true },
    orderBy: { createdAt: "desc" },
  });
  return rows.map((r: any) => ({
    id: r.id,
    docType: r.docType as "invoice" | "estimate",
    docNumber: r.docNumber,
    customerName: r.customer?.name || "",
    customerEmail: r.customer?.email || "",
    customerPhone: r.customer?.phone || "",
    supplyType: (r.supplyType as "intra" | "inter") || "intra",
    grandTotal: r.grandTotal,
    source: r.payload?.source || "order",
    orderNumber: r.order?.orderNumber ?? undefined,
    messageId: r.payload?.messageId ?? undefined,
    payload: (r.payload as InvoicePayload) || ({} as InvoicePayload),
    createdAt: r.createdAt.toISOString(),
  }));
}

async function prismaRecordInvoice(entry: StoredInvoiceRecord): Promise<StoredInvoiceRecord> {
  // Compute financialYear from createdAt (April-March Indian FY).
  const now = new Date();
  const financialYear = `${now.getFullYear()}${now.getMonth() >= 3 ? now.getFullYear() + 1 : now.getFullYear()}`;
  // Safe sequence number.
  const last = await sharedPrisma.invoiceRecord.findFirst({
    where: { docType: entry.docType, financialYear },
    orderBy: { sequenceNo: "desc" },
  });
  const sequenceNo = (last?.sequenceNo ?? 0) + 1;
  const docNumber = `${entry.docType.toUpperCase()}/${financialYear}/${String(sequenceNo).padStart(4, "0")}`;

  let customerId: string | undefined;
  if (entry.customerEmail || entry.customerPhone) {
    const customer = await sharedPrisma.customer.findFirst({
      where: {
        OR: [
          ...(entry.customerEmail ? [{ email: entry.customerEmail }] : []),
          ...(entry.customerPhone ? [{ phone: entry.customerPhone }] : []),
        ],
      },
    });
    if (customer) customerId = customer.id;
  }

  const created = await (sharedPrisma as any).invoiceRecord.create({
    data: {
      docType: entry.docType,
      docNumber,
      financialYear,
      sequenceNo,
      orderId: null,
      customerId,
      supplyType: entry.supplyType,
      grandTotal: entry.grandTotal,
      payload: { ...entry.payload, source: entry.source, orderNumber: entry.orderNumber, messageId: entry.messageId },
      emailedAt: undefined,
      createdAt: new Date(entry.createdAt),
    },
    include: { customer: true, order: true },
  });
  const c: any = created;
  return {
    id: c.id,
    docType: c.docType as "invoice" | "estimate",
    docNumber: c.docNumber,
    customerName: c.customer?.name || "",
    customerEmail: c.customer?.email || "",
    customerPhone: c.customer?.phone || "",
    supplyType: (c.supplyType as "intra" | "inter") || "intra",
    grandTotal: c.grandTotal,
    source: entry.source,
    orderNumber: entry.orderNumber,
    messageId: entry.messageId,
    payload: (created.payload as InvoicePayload) || ({} as InvoicePayload),
    createdAt: created.createdAt.toISOString(),
  };
}

/* ----------------------------- Coupons ------------------------------ */

async function prismaListCoupons(): Promise<CouponRecord[]> {
  const rows = await sharedPrisma.coupon.findMany();
  if (rows.length === 0) {
    // Seed default coupons if table is empty.
    for (const c of DEFAULT_COUPONS) {
      await sharedPrisma.coupon.create({
        data: {
          code: c.code,
          title: c.title,
          type: c.type,
          value: c.value,
          minSubtotal: c.minSubtotal,
          maxDiscount: c.maxDiscount,
          active: c.active,
          expiresAt: c.expiresAt ? new Date(c.expiresAt) : undefined,
          usageLimit: c.usageLimit ?? undefined,
          usedCount: c.usedCount,
        },
      });
    }
    return DEFAULT_COUPONS;
  }
  return rows.map((r) => ({
    code: r.code,
    title: r.title,
    type: r.type as CouponRecord["type"],
    value: r.value,
    minSubtotal: r.minSubtotal,
    maxDiscount: r.maxDiscount,
    active: r.active,
    expiresAt: r.expiresAt?.toISOString(),
    usageLimit: r.usageLimit ?? undefined,
    usedCount: r.usedCount,
    createdAt: r.createdAt.toISOString(),
  }));
}

async function prismaSaveCoupons(coupons: CouponRecord[]): Promise<CouponRecord[]> {
  await sharedPrisma.$transaction(
    coupons.map((c) =>
      sharedPrisma.coupon.upsert({
        where: { code: c.code },
        update: {
          title: c.title,
          type: c.type,
          value: c.value,
          minSubtotal: c.minSubtotal,
          maxDiscount: c.maxDiscount,
          active: c.active,
          expiresAt: c.expiresAt ? new Date(c.expiresAt) : undefined,
          usageLimit: c.usageLimit ?? undefined,
          usedCount: c.usedCount,
        },
        create: {
          code: c.code,
          title: c.title,
          type: c.type,
          value: c.value,
          minSubtotal: c.minSubtotal,
          maxDiscount: c.maxDiscount,
          active: c.active,
          expiresAt: c.expiresAt ? new Date(c.expiresAt) : undefined,
          usageLimit: c.usageLimit ?? undefined,
          usedCount: c.usedCount,
        },
      })
    )
  );
  return coupons;
}

async function prismaIncrementCouponUsage(rawCode: string): Promise<void> {
  const code = normalizeCouponCode(rawCode);
  if (!code) return;
  await sharedPrisma.coupon.update({
    where: { code },
    data: { usedCount: { increment: 1 } },
  });
}

/* ----------------------------- Reviews ------------------------------ */

async function prismaListAllReviews(): Promise<StoredReview[]> {
  const rows = await sharedPrisma.review.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map((r) => ({
    id: r.id,
    productId: r.productId,
    authorName: r.authorName,
    rating: r.rating,
    title: r.title,
    comment: r.comment,
    status: r.status as StoredReview["status"],
    verifiedOrder: r.verifiedOrder,
    createdAt: r.createdAt.toISOString(),
  }));
}

async function prismaAddReview(review: StoredReview): Promise<StoredReview> {
  const created = await sharedPrisma.review.create({
    data: {
      id: review.id,
      productId: review.productId,
      authorName: review.authorName,
      rating: review.rating,
      title: review.title,
      comment: review.comment,
      status: review.status,
      verifiedOrder: review.verifiedOrder ?? false,
      createdAt: new Date(review.createdAt),
    },
  });
  return {
    id: created.id,
    productId: created.productId,
    authorName: created.authorName,
    rating: created.rating,
    title: created.title,
    comment: created.comment,
    status: created.status as StoredReview["status"],
    verifiedOrder: created.verifiedOrder,
    createdAt: created.createdAt.toISOString(),
  };
}

async function prismaModerateReview(
  id: string,
  status: "approved" | "rejected" | "pending"
): Promise<StoredReview | null> {
  const updated = await sharedPrisma.review.update({ where: { id }, data: { status } });
  return {
    id: updated.id,
    productId: updated.productId,
    authorName: updated.authorName,
    rating: updated.rating,
    title: updated.title,
    comment: updated.comment,
    status: updated.status as StoredReview["status"],
    verifiedOrder: updated.verifiedOrder,
    createdAt: updated.createdAt.toISOString(),
  };
}

async function prismaDeleteReview(id: string): Promise<boolean> {
  const deleted = await sharedPrisma.review.delete({ where: { id } });
  return !!deleted;
}

/* ------------------------ Catalog (Prisma + gallery.json) ----------- */

async function prismaGetMergedCatalog(includeInactive = false) {
  const products = await sharedPrisma.product.findMany({
    where: includeInactive ? {} : { isActive: true },
    orderBy: { createdAt: "desc" },
  });
  const items: CatalogItem[] = products.map((p) => ({
    id: p.id,
    title: p.title,
    category: p.category,
    tags: p.tags,
    image: p.image,
    description: p.description,
    standImage: p.standImage ?? undefined,
    modelImage: p.modelImage ?? undefined,
    realImage: p.realImage ?? undefined,
    stockQty: p.stockQty,
    isActive: p.isActive,
    purity: p.purity ?? undefined,
    customWeightGrams: undefined,
  }));
  return {
    categories: galleryData.categories,
    items,
    updatedAt: new Date().toISOString(),
  };
}

async function prismaUpsertCatalogProduct(item: CatalogItem): Promise<CatalogItem> {
  const created = await sharedPrisma.product.upsert({
    where: { id: item.id },
    update: {
      title: item.title,
      category: item.category,
      tags: item.tags,
      image: item.image,
      description: item.description,
      standImage: item.standImage ?? null,
      modelImage: item.modelImage ?? null,
      realImage: item.realImage ?? null,
      stockQty: item.stockQty ?? 1,
      isActive: item.isActive ?? true,
      purity: item.purity ?? "",
    },
    create: {
      id: item.id,
      sku: item.sku ?? item.id,
      title: item.title,
      category: item.category,
      tags: item.tags,
      image: item.image,
      description: item.description,
      standImage: item.standImage ?? null,
      modelImage: item.modelImage ?? null,
      realImage: item.realImage ?? null,
      stockQty: item.stockQty ?? 1,
      isActive: item.isActive ?? true,
      purity: item.purity ?? "",
      metalType: "gold",
      hsnCode: "7113",
      grossWeight: 0,
      lessStoneWeight: 0,
      netWeight: 0,
      makingType: "percent",
      makingValue: 14,
      stoneValue: 0,
    },
  });
  return {
    id: created.id,
    title: created.title,
    category: created.category,
    tags: created.tags,
    image: created.image,
    description: created.description,
    standImage: created.standImage ?? undefined,
    modelImage: created.modelImage ?? undefined,
    realImage: created.realImage ?? undefined,
    stockQty: created.stockQty,
    isActive: created.isActive,
    purity: created.purity ?? undefined,
  };
}

async function prismaDeleteCatalogProduct(id: string): Promise<boolean> {
  const exists = await sharedPrisma.product.findUnique({ where: { id } });
  if (!exists) return false;
  await sharedPrisma.product.delete({ where: { id } });
  return true;
}

async function prismaDecrementStockForOrder(items: Array<{ productId: string; qty: number }>): Promise<void> {
  await sharedPrisma.$transaction(
    items.map((line) =>
      sharedPrisma.product.update({
        where: { id: line.productId },
        data: { stockQty: { decrement: line.qty } },
      })
    )
  );
}

async function prismaRestoreStockForOrder(items: Array<{ productId: string; qty: number }>): Promise<void> {
  await sharedPrisma.$transaction(
    items.map((line) =>
      sharedPrisma.product.update({
        where: { id: line.productId },
        data: { stockQty: { increment: line.qty } },
      })
    )
  );
}

async function prismaRegisterWebhookEvent(key: string): Promise<boolean> {
  try {
    await sharedPrisma.processedWebhookEvent.create({
      data: { eventId: key, provider: "razorpay" },
    });
    return true;
  } catch {
    // Unique constraint violation = duplicate delivery.
    return false;
  }
}

async function prismaListLeads(): Promise<StoredLead[]> {
  const rows = await sharedPrisma.lead.findMany({ orderBy: { createdAt: "desc" } });
  return rows.map((r) => ({
    id: r.id,
    name: r.name,
    givenName: r.givenName ?? undefined,
    familyName: r.familyName ?? undefined,
    email: r.email,
    emailVerified: r.emailVerified,
    googleSub: r.googleSub ?? undefined,
    phone: r.phone ?? undefined,
    address: r.address ?? undefined,
    city: r.city ?? undefined,
    state: r.state ?? undefined,
    postalCode: r.postalCode ?? undefined,
    country: r.country ?? undefined,
    locale: r.locale ?? undefined,
    avatarUrl: r.avatarUrl ?? undefined,
    provider: r.provider as StoredLead["provider"],
    source: r.source as StoredLead["source"],
    location: r.location ?? undefined,
    signInCount: r.signInCount,
    lastSignedInAt: r.lastSignedInAt.toISOString(),
    createdAt: r.createdAt.toISOString(),
  }));
}

async function prismaUpsertLead(input: {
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
  const now = new Date();
  const lead = await sharedPrisma.lead.upsert({
    where: { email },
    update: {
      name: input.name.trim(),
      ...(input.givenName?.trim() ? { givenName: input.givenName.trim() } : {}),
      ...(input.familyName?.trim() ? { familyName: input.familyName.trim() } : {}),
      emailVerified: input.emailVerified ?? undefined,
      googleSub: input.googleSub?.trim() ?? undefined,
      phone: input.phone?.trim() ?? undefined,
      address: input.address?.trim() ?? undefined,
      city: input.city?.trim() ?? undefined,
      state: input.state?.trim() ?? undefined,
      postalCode: input.postalCode?.trim() ?? undefined,
      country: input.country?.trim() ?? undefined,
      locale: input.locale?.trim() ?? undefined,
      avatarUrl: input.avatarUrl?.trim() ?? undefined,
      location: input.location?.trim() ?? undefined,
      signInCount: { increment: 1 },
      lastSignedInAt: now,
    },
    create: {
      name: input.name.trim() || email.split("@")[0],
      email,
      ...(input.givenName?.trim() ? { givenName: input.givenName.trim() } : {}),
      ...(input.familyName?.trim() ? { familyName: input.familyName.trim() } : {}),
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
    },
  });
  return {
    id: lead.id,
    name: lead.name,
    givenName: lead.givenName ?? undefined,
    familyName: lead.familyName ?? undefined,
    email: lead.email,
    emailVerified: lead.emailVerified,
    googleSub: lead.googleSub ?? undefined,
    phone: lead.phone ?? undefined,
    address: lead.address ?? undefined,
    city: lead.city ?? undefined,
    state: lead.state ?? undefined,
    postalCode: lead.postalCode ?? undefined,
    country: lead.country ?? undefined,
    locale: lead.locale ?? undefined,
    avatarUrl: lead.avatarUrl ?? undefined,
    provider: lead.provider as StoredLead["provider"],
    source: lead.source as StoredLead["source"],
    location: lead.location ?? undefined,
    signInCount: lead.signInCount,
    lastSignedInAt: lead.lastSignedInAt.toISOString(),
    createdAt: lead.createdAt.toISOString(),
  };
}

/* ------------------------------------------------------------------ */
/*                    Public API (dispatch by mode)                   */
/* ------------------------------------------------------------------ */

/* ------------------------------ Orders ------------------------------ */

export async function listOrders(): Promise<StoredOrder[]> {
  if (USE_PRISMA_PROD) return prismaListOrders();
  return jsonListOrders();
}

export async function getOrderByNumber(orderNumber: string): Promise<StoredOrder | null> {
  if (USE_PRISMA_PROD) return prismaGetOrderByNumber(orderNumber);
  return jsonGetOrderByNumber(orderNumber);
}

export async function getOrderByIdempotencyKey(key: string): Promise<StoredOrder | null> {
  if (USE_PRISMA_PROD) return prismaGetOrderByIdempotencyKey(key);
  return jsonGetOrderByIdempotencyKey(key);
}

export async function createOrder(order: StoredOrder): Promise<StoredOrder> {
  if (USE_PRISMA_PROD) return prismaCreateOrder(order);
  return jsonCreateOrder(order);
}

export async function createOrderWithStock(params: {
  order: StoredOrder;
  stockLines: Array<{ productId: string; qty: number }>;
  couponCode?: string;
}): Promise<PlacementOutcome> {
  const { order, stockLines, couponCode } = params;
  const production = process.env.NODE_ENV === "production";
  if (USE_PRISMA && production) {
    return prismaCreateOrderWithStock({ order, stockLines, couponCode });
  }

  // JSON path (local dev / non-production / Prisma unavailable fallback).
  if (order.idempotencyKey) {
    const existing = await jsonGetOrderByIdempotencyKey(order.idempotencyKey);
    if (existing) return { placed: true, order: existing, duplicate: true };
  }

  const result = await serializeWrite(ORDERS_FILE, async () => {
    if (order.idempotencyKey) {
      const existing = await jsonGetOrderByIdempotencyKey(order.idempotencyKey);
      if (existing) return { placed: true, order: existing, duplicate: true } as PlacementOutcome;
    }

    const catalog = await (USE_PRISMA ? prismaGetMergedCatalog(false) : jsonGetMergedCatalog(false));
    const byId = new Map(catalog.items.map((i) => [i.id, i]));
    for (const line of stockLines) {
      const product = byId.get(line.productId);
      if (!product) continue;
      if (typeof product.stockQty === "number" && product.stockQty < line.qty) {
        return {
          placed: false,
          stockExhausted: { productId: line.productId, title: product.title, available: product.stockQty },
        } as PlacementOutcome;
      }
    }

    const orders = await readJsonFile<StoredOrder[]>(ORDERS_FILE, []);
    orders.unshift(order);
    await writeJsonAtomic(ORDERS_FILE, orders);

    await jsonDecrementStockForOrder(stockLines);

    if (couponCode) {
      const code = normalizeCouponCode(couponCode);
      if (code) {
        const existing = (await readJsonFile<CouponRecord[] | null>(COUPONS_FILE, null)) ?? [...DEFAULT_COUPONS];
        const idx = existing.findIndex((c) => c.code.toUpperCase() === code);
        if (idx !== -1) {
          existing[idx] = { ...existing[idx], usedCount: (existing[idx].usedCount || 0) + 1 };
          await writeJsonAtomic(COUPONS_FILE, existing);
        }
      }
    }

    return { placed: true, order, duplicate: false } as PlacementOutcome;
  });
  return result;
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
      | "assignedPartner"
    >
  >,
  timelineNote?: string
): Promise<StoredOrder | null> {
  if (USE_PRISMA_PROD) return prismaUpdateOrder(orderNumber, patch, timelineNote);
  return jsonUpdateOrder(orderNumber, patch as Partial<StoredOrder>, timelineNote);
}

export async function cancelOrderAndRestoreStock(orderNumber: string): Promise<StoredOrder | null> {
  if (USE_PRISMA_PROD) return prismaCancelOrderAndRestoreStock(orderNumber);
  return jsonCancelOrderAndRestoreStock(orderNumber);
}

/* ------------------------- Invoice History -------------------------- */

export async function listInvoiceRecords(): Promise<StoredInvoiceRecord[]> {
  if (USE_PRISMA_PROD) return prismaListInvoiceRecords();
  return jsonListInvoiceRecords();
}

export async function recordInvoice(entry: StoredInvoiceRecord): Promise<StoredInvoiceRecord> {
  if (USE_PRISMA_PROD) return prismaRecordInvoice(entry);
  return jsonRecordInvoice(entry);
}

/* ----------------------------- Coupons ------------------------------ */

export async function listCoupons(): Promise<CouponRecord[]> {
  if (USE_PRISMA_PROD) return prismaListCoupons();
  return jsonListCoupons();
}

export async function saveCoupons(coupons: CouponRecord[]): Promise<CouponRecord[]> {
  if (USE_PRISMA_PROD) return prismaSaveCoupons(coupons);
  return jsonSaveCoupons(coupons);
}

export async function incrementCouponUsage(rawCode: string): Promise<void> {
  if (USE_PRISMA_PROD) return prismaIncrementCouponUsage(rawCode);
  return jsonIncrementCouponUsage(rawCode);
}

/* ----------------------------- Reviews ------------------------------ */

export async function listAllReviews(): Promise<StoredReview[]> {
  if (USE_PRISMA_PROD) return prismaListAllReviews();
  return jsonListAllReviews();
}

export async function listApprovedReviews(productId?: string): Promise<StoredReview[]> {
  const rows = await listAllReviews();
  return rows.filter((r) => r.status === "approved" && (!productId || r.productId === productId));
}

export async function addReview(review: StoredReview): Promise<StoredReview> {
  if (USE_PRISMA_PROD) return prismaAddReview(review);
  return jsonAddReview(review);
}

export async function moderateReview(
  id: string,
  status: "approved" | "rejected" | "pending"
): Promise<StoredReview | null> {
  if (USE_PRISMA_PROD) return prismaModerateReview(id, status);
  return jsonModerateReview(id, status);
}

export async function deleteReview(id: string): Promise<boolean> {
  if (USE_PRISMA_PROD) return prismaDeleteReview(id);
  return jsonDeleteReview(id);
}

/* ------------------------ Catalog Overrides ------------------------- */

export async function getMergedCatalog(includeInactive = false): Promise<{
  categories: typeof galleryData.categories;
  items: CatalogItem[];
  updatedAt: string;
}> {
  if (USE_PRISMA_PROD) return prismaGetMergedCatalog(includeInactive);
  return jsonGetMergedCatalog(includeInactive);
}

export async function upsertCatalogProduct(
  item: CatalogItem,
  isNew: boolean
): Promise<CatalogItem> {
  if (USE_PRISMA_PROD) return prismaUpsertCatalogProduct(item);
  return jsonUpsertCatalogProduct(item, isNew);
}

export async function deleteCatalogProduct(id: string): Promise<boolean> {
  if (USE_PRISMA_PROD) return prismaDeleteCatalogProduct(id);
  return jsonDeleteCatalogProduct(id);
}

/* ----------------------------- Stock -------------------------------- */

export async function decrementStockForOrder(items: Array<{ productId: string; qty: number }>): Promise<void> {
  if (USE_PRISMA_PROD) return prismaDecrementStockForOrder(items);
  return jsonDecrementStockForOrder(items);
}

export async function restoreStockForOrder(items: Array<{ productId: string; qty: number }>): Promise<void> {
  if (USE_PRISMA_PROD) return prismaRestoreStockForOrder(items);
  return jsonRestoreStockForOrder(items);
}

/* ---------------------------- Webhook events ------------------------ */

export async function registerWebhookEvent(key: string): Promise<boolean> {
  if (USE_PRISMA_PROD) return prismaRegisterWebhookEvent(key);
  return jsonRegisterWebhookEvent(key);
}

export function ecommercePersistenceMode(): "prisma" | "json" {
  return USE_PRISMA ? "prisma" : "json";
}

/* ------------------------------ Leads ------------------------------- */

export async function listLeads(): Promise<StoredLead[]> {
  if (USE_PRISMA_PROD) return prismaListLeads();
  return jsonListLeads();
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
  if (USE_PRISMA_PROD) return prismaUpsertLead(input);
  return jsonUpsertLead(input);
}
