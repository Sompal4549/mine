import nodemailer from "nodemailer";
import { getActivePartners, type Partner } from "@/lib/partners";
import { formatINR } from "@/lib/pricing";
import type { StoredOrder } from "@/lib/ecommerce-store";

function escapeHtml(text: unknown): string {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function stripHeaderBreaks(value: string): string {
  return String(value ?? "").replace(/[\r\n]+/g, " ").trim();
}

export interface MatchedPartner {
  partnerId: string;
  partnerName: string;
  partnerCity: string;
  partnerEmail: string;
  partnerPhone: string;
  matchReason: string;
  /** True when the matched partner has no direct email, so the order copy falls back to admin. */
  fallbackToAdmin?: boolean;
}

function fallbackEmailForPartner(p: Partner): string {
  const hay = `${p.id} ${p.name} ${p.city}`.toLowerCase();
  if (p.email?.trim()) return p.email.trim();
  if (hay.includes("delhi") || hay.includes("nagli") || hay.includes("basu")) {
    return process.env.PARTNER_EMAIL_DELHI?.trim() || "";
  }
  if (hay.includes("mairwa") || hay.includes("janki")) {
    return process.env.PARTNER_EMAIL_MAIRWA?.trim() || "";
  }
  if (hay.includes("siwan") || hay.includes("hasanpura") || hay.includes("nari")) {
    return process.env.PARTNER_EMAIL_SIWAN?.trim() || "";
  }
  if (hay.includes("chhapra") || hay.includes("saran") || hay.includes("poonam")) {
    return process.env.PARTNER_EMAIL_CHHAPRA?.trim() || "";
  }
  return "";
}

/**
 * Pure matching function: selects the nearest Regional Showroom partner based
 * on customer pincode, city, and state.
 */
export function matchPartnerFromList(
  partners: Partner[],
  location: { city: string; state: string; pincode: string }
): MatchedPartner | null {
  const showrooms = partners.filter((p) => p.active && p.category === "Regional Showroom");
  if (showrooms.length === 0) return null;

  const city = (location.city || "").toLowerCase();
  const state = (location.state || "").toLowerCase();
  const pin = (location.pincode || "").replace(/\D/g, "");

  const toResult = (p: Partner, matchReason: string): MatchedPartner => {
    const partnerEmail = fallbackEmailForPartner(p);
    const fallbackToAdmin = !partnerEmail;
    return {
      partnerId: p.id,
      partnerName: p.name,
      partnerCity: p.city,
      partnerEmail,
      partnerPhone: p.phone || "",
      matchReason: fallbackToAdmin
        ? `${matchReason} · no direct partner email (order copy falls back to admin)`
        : matchReason,
      fallbackToAdmin,
    };
  };

  // 1. Exact configured pincode prefix match
  for (const p of showrooms) {
    if (Array.isArray(p.servicePincodes) && pin.length >= 3) {
      if (p.servicePincodes.some((prefix) => pin.startsWith(prefix.trim()))) {
        return toResult(p, `Matched service PIN prefix (${pin})`);
      }
    }
  }

  // 2. Specific town/city keywords
  const rules: Array<{ keys: string[]; pinPrefixes: string[]; match: RegExp; reason: string }> = [
    { keys: ["mairwa"], pinPrefixes: ["841239"], match: /mairwa|janki/i, reason: "Matched Mairwa region" },
    { keys: ["siwan", "hasanpura"], pinPrefixes: ["841226", "841236", "8412"], match: /siwan|hasanpura|nari/i, reason: "Matched Siwan region" },
    { keys: ["chhapra", "chapra", "saran", "ekma", "tekniwas"], pinPrefixes: ["8413", "841208", "8412"], match: /chhapra|tekniwas|poonam|saran/i, reason: "Matched Chhapra / Saran region" },
    { keys: ["delhi", "noida", "gurgaon", "gurugram", "faridabad", "ghaziabad", "ncr"], pinPrefixes: ["11", "12", "20"], match: /delhi|nagli|basu/i, reason: "Matched Delhi NCR region" },
  ];

  for (const rule of rules) {
    const cityHit = rule.keys.some((k) => city.includes(k));
    if (cityHit) {
      const found = showrooms.find((p) => rule.match.test(`${p.id} ${p.name} ${p.city}`));
      if (found) return toResult(found, rule.reason);
    }
  }

  // 3. Pincode heuristic
  for (const rule of rules) {
    if (pin && rule.pinPrefixes.some((pf) => pin.startsWith(pf))) {
      const found = showrooms.find((p) => rule.match.test(`${p.id} ${p.name} ${p.city}`));
      if (found) return toResult(found, `${rule.reason} via PIN ${pin}`);
    }
  }

  // 4. State fallback
  if (state.includes("bihar")) {
    const biharPartner = showrooms.find((p) => /chhapra|siwan|mairwa/i.test(p.city));
    if (biharPartner) return toResult(biharPartner, "Matched Bihar regional showroom");
  }
  if (state.includes("delhi") || state.includes("haryana") || state.includes("uttar pradesh")) {
    const ncrPartner = showrooms.find((p) => /delhi/i.test(p.city));
    if (ncrPartner) return toResult(ncrPartner, "Matched Delhi NCR regional showroom");
  }

  return toResult(showrooms[0], "Default head-office regional routing");
}

export async function findNearestPartner(location: {
  city: string;
  state: string;
  pincode: string;
}): Promise<MatchedPartner | null> {
  const partners = await getActivePartners();
  return matchPartnerFromList(partners, location);
}

export async function sendPartnerOrderEmail(
  order: StoredOrder,
  partner: MatchedPartner
): Promise<{ sent: boolean; recipient?: string }> {
  const recipient = stripHeaderBreaks(
    partner.partnerEmail || process.env.ADMIN_EMAIL || process.env.SMTP_USER || ""
  );
  const host = (process.env.SMTP_HOST || process.env.NEXT_PUBLIC_SMTP_HOST)?.trim();
  const user = (process.env.SMTP_USER || process.env.NEXT_PUBLIC_SMTP_USER)?.trim();
  const pass = (process.env.SMTP_PASS || process.env.NEXT_PUBLIC_SMTP_PASS)?.replace(/\s+/g, "");
  if (!recipient || !host || !user || !pass) return { sent: false };

  const rawPort = parseInt((process.env.SMTP_PORT || process.env.NEXT_PUBLIC_SMTP_PORT || "587").trim(), 10);
  const port = Number.isFinite(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 587;
  const secure = (process.env.SMTP_SECURE || process.env.NEXT_PUBLIC_SMTP_SECURE)?.trim() === "true";
  const fromEmail = stripHeaderBreaks(
    process.env.SMTP_FROM_EMAIL || process.env.NEXT_PUBLIC_SMTP_FROM_EMAIL || user
  );

  const itemsHtml = order.items
    .map(
      (i) =>
        `<tr><td style="padding:6px 8px;border-bottom:1px solid #eadcc6;font-size:12px;">${escapeHtml(i.title)} (${escapeHtml(i.sku)}, ${escapeHtml(i.purity)}${i.size ? `, Size ${escapeHtml(i.size)}` : ""}) × ${i.qty}</td><td align="right" style="padding:6px 8px;border-bottom:1px solid #eadcc6;font-size:12px;font-weight:bold;">${formatINR(i.lineSubtotal * i.qty)}</td></tr>`
    )
    .join("");

  const transporter = nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
  await transporter.sendMail({
    from: `"Shri Swami Partner Desk" <${fromEmail}>`,
    to: recipient,
    ...(order.customerEmail ? { replyTo: stripHeaderBreaks(order.customerEmail) } : {}),
    subject: stripHeaderBreaks(
      `[Partner Order Assigned] ${order.orderNumber} — ${order.city} (${partner.partnerName})`
    ),
    html: `<!DOCTYPE html><html><body style="margin:0;padding:16px;background:#fbf6ee;font-family:Arial,sans-serif;">
      <table role="presentation" width="100%" style="max-width:640px;margin:0 auto;background:#ffffff;border:2px solid #C6A15B;border-collapse:collapse;">
        <tr><td style="background:#590f1e;color:#f5d69e;padding:16px 20px;">
          <div style="font-size:10px;letter-spacing:1.8px;text-transform:uppercase;font-weight:bold;">Regional Partner Assignment</div>
          <div style="font-family:Georgia,serif;font-size:22px;color:#fff;font-weight:bold;margin-top:4px;">${escapeHtml(order.orderNumber)}</div>
        </td></tr>
        <tr><td style="padding:18px 20px;font-size:13px;color:#241B19;line-height:1.5;">
          <p><strong>Assigned Partner:</strong> ${escapeHtml(partner.partnerName)} (${escapeHtml(partner.partnerCity)})<br/>
          <strong>Routing Reason:</strong> ${escapeHtml(partner.matchReason)}</p>
          <p><strong>Customer:</strong> ${escapeHtml(order.customerName)}<br/>
          <strong>Phone:</strong> ${escapeHtml(order.customerPhone)}<br/>
          <strong>Email:</strong> ${escapeHtml(order.customerEmail)}<br/>
          <strong>Delivery Address:</strong> ${escapeHtml(order.shippingAddress)}, ${escapeHtml(order.city)} - ${escapeHtml(order.pincode)}, ${escapeHtml(order.customerState)}</p>
          <table width="100%" style="border-collapse:collapse;margin-top:10px;">${itemsHtml}
            <tr><td style="padding:10px 8px;font-weight:bold;color:#590f1e;">Estimated Grand Total (incl. GST)</td><td align="right" style="padding:10px 8px;font-weight:bold;color:#590f1e;font-size:15px;">${formatINR(order.grandTotal)}</td></tr>
          </table>
          <p style="font-size:11px;color:#7a5b4e;margin-top:12px;">Please contact the customer to confirm exact hallmarked weight, HUID, and delivery/pickup schedule.</p>
        </td></tr>
      </table>
    </body></html>`,
  });

  return { sent: true, recipient };
}
