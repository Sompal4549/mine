import type { MetalPurity } from "@/lib/pricing";

export type DocumentType = "invoice" | "estimate";
export type SupplyType = "intra" | "inter"; // intra = CGST 1.5% + SGST 1.5%, inter = IGST 3%

export interface InvoiceLineItem {
  id: string;
  description: string;
  sku: string;
  hsnCode: string;
  purity: MetalPurity;
  huid: string;
  grossWeight: number;
  lessStoneWeight: number;
  netWeight: number;
  ratePerGram: number;
  makingChargeType: "percent" | "per_gram" | "flat";
  makingChargeValue: number;
  stoneValue: number;
  qty: number;
}

export interface InvoiceBranch {
  id: string;
  label: string;
  address: string;
  state: string;
  stateCode: string;
  phone: string;
  email: string;
  gstin: string;
  bisLicense: string;
}

const PLACEHOLDER_GSTINS = new Set(["07AAAAA0000A1Z5", "10AAAAA0000A1Z5"]);
const PLACEHOLDER_BIS = new Set(["CM/L-8400001234", "CM/L-5100001234"]);

export function isPlaceholderCompliance(gstin: string, bisLicense: string): boolean {
  const g = (gstin || "").trim().toUpperCase();
  const b = (bisLicense || "").trim().toUpperCase();
  return !g || !b || PLACEHOLDER_GSTINS.has(g) || PLACEHOLDER_BIS.has(b);
}

const DEFAULT_PHONE = process.env.NEXT_PUBLIC_STORE_PHONE || "+91 85953 55297";
const DEFAULT_EMAIL = process.env.NEXT_PUBLIC_STORE_EMAIL || "somfrontenddeveloper@gmail.com";

export const STORE_BRANCHES: InvoiceBranch[] = [
  {
    id: "delhi",
    label: "Delhi NCR Showroom",
    address: "Delhi NCR, India (Doorstep & Showroom Service)",
    state: "Delhi",
    stateCode: "07",
    phone: DEFAULT_PHONE,
    email: DEFAULT_EMAIL,
    gstin: process.env.NEXT_PUBLIC_STORE_GSTIN_DELHI || "07AAAAA0000A1Z5",
    bisLicense: process.env.NEXT_PUBLIC_STORE_BIS_DELHI || "CM/L-8400001234",
  },
  {
    id: "chhapra",
    label: "Chhapra Heritage Branch",
    address: "Shitalpur, Ekma, Saran (Chhapra), Bihar - 841208",
    state: "Bihar",
    stateCode: "10",
    phone: DEFAULT_PHONE,
    email: DEFAULT_EMAIL,
    gstin: process.env.NEXT_PUBLIC_STORE_GSTIN_BIHAR || "10AAAAA0000A1Z5",
    bisLicense: process.env.NEXT_PUBLIC_STORE_BIS_BIHAR || "CM/L-5100001234",
  },
  {
    id: "siwan",
    label: "Siwan Service Desk",
    address: "Siwan, Bihar - 841226",
    state: "Bihar",
    stateCode: "10",
    phone: DEFAULT_PHONE,
    email: DEFAULT_EMAIL,
    gstin: process.env.NEXT_PUBLIC_STORE_GSTIN_BIHAR || "10AAAAA0000A1Z5",
    bisLicense: process.env.NEXT_PUBLIC_STORE_BIS_BIHAR || "CM/L-5100001234",
  },
];

export const INDIAN_STATES = [
  "Delhi (07)",
  "Bihar (10)",
  "Uttar Pradesh (09)",
  "Haryana (06)",
  "Jharkhand (20)",
  "West Bengal (19)",
  "Maharashtra (27)",
  "Rajasthan (08)",
  "Punjab (03)",
  "Gujarat (24)",
  "Karnataka (29)",
  "Tamil Nadu (33)",
  "Telangana (36)",
  "Madhya Pradesh (23)",
  "Assam (18)",
  "Odisha (21)",
  "Other State",
];

export interface InvoicePayload {
  docType: DocumentType;
  docNumber: string;
  issueDate: string;
  validUntil: string;
  supplyType: SupplyType;
  branchId: string;
  sellerName: string;
  sellerAddress: string;
  sellerState: string;
  sellerGstin: string;
  sellerBisLicense: string;
  sellerPhone: string;
  sellerEmail: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  customerAddress: string;
  customerState: string;
  customerPan: string;
  customerGstin: string;
  items: InvoiceLineItem[];
  discount: number;
  oldGoldWeight: number;
  oldGoldPurity: string;
  oldGoldDeduction: number;
  paymentMode: string;
  paymentRef: string;
  advancePaid: number;
  notes: string;
  terms: string;
}

export function calcLineItem(item: InvoiceLineItem) {
  const net = Math.max(0, Math.round((item.netWeight || 0) * 1000) / 1000);
  const qty = Math.max(1, Math.round(item.qty || 1));
  const metalValue = Math.round(net * (item.ratePerGram || 0));
  let making = 0;
  if (item.makingChargeType === "percent") {
    making = Math.round((metalValue * (item.makingChargeValue || 0)) / 100);
  } else if (item.makingChargeType === "per_gram") {
    making = Math.round(net * (item.makingChargeValue || 0));
  } else {
    making = Math.round(item.makingChargeValue || 0);
  }
  const stoneValue = Math.round(item.stoneValue || 0);
  const unitTotal = metalValue + making + stoneValue;
  const lineTotal = unitTotal * qty;
  return { metalValue, making, stoneValue, unitTotal, lineTotal, qty };
}

export function calcInvoiceTotals(payload: Pick<InvoicePayload, "items" | "discount" | "oldGoldDeduction" | "supplyType" | "advancePaid">) {
  const lineTotals = payload.items.map(calcLineItem);
  const grossSubtotal = lineTotals.reduce((acc, l) => acc + l.lineTotal, 0);
  const totalMetalValue = lineTotals.reduce((acc, l) => acc + l.metalValue * l.qty, 0);
  const totalMaking = lineTotals.reduce((acc, l) => acc + l.making * l.qty, 0);
  const totalStone = lineTotals.reduce((acc, l) => acc + l.stoneValue * l.qty, 0);
  const discount = Math.max(0, Math.round(payload.discount || 0));
  const taxableValue = Math.max(0, grossSubtotal - discount);

  const cgst = payload.supplyType === "intra" ? Math.round(taxableValue * 0.015) : 0;
  const sgst = payload.supplyType === "intra" ? Math.round(taxableValue * 0.015) : 0;
  const igst = payload.supplyType === "inter" ? Math.round(taxableValue * 0.03) : 0;
  const totalGst = cgst + sgst + igst;

  const totalBeforeExchange = taxableValue + totalGst;
  const oldGoldDeduction = Math.max(0, Math.round(payload.oldGoldDeduction || 0));
  const grandTotal = Math.max(0, totalBeforeExchange - oldGoldDeduction);
  const advancePaid = Math.max(0, Math.round(payload.advancePaid || 0));
  const balanceDue = Math.max(0, grandTotal - advancePaid);

  const totalGrossWeight = Math.round(payload.items.reduce((acc, i) => acc + (i.grossWeight || 0) * Math.max(1, i.qty || 1), 0) * 1000) / 1000;
  const totalNetWeight = Math.round(payload.items.reduce((acc, i) => acc + (i.netWeight || 0) * Math.max(1, i.qty || 1), 0) * 1000) / 1000;

  return {
    lineTotals,
    grossSubtotal,
    totalMetalValue,
    totalMaking,
    totalStone,
    discount,
    taxableValue,
    cgst,
    sgst,
    igst,
    totalGst,
    totalBeforeExchange,
    oldGoldDeduction,
    grandTotal,
    advancePaid,
    balanceDue,
    totalGrossWeight,
    totalNetWeight,
  };
}
