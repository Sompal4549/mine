import nodemailer from "nodemailer";
import { formatINR, numberToIndianWords } from "@/lib/pricing";
import type { StoredOrder } from "@/lib/ecommerce-store";

function serverEnv(name: string, legacyName: string): string | undefined {
  return process.env[name] ?? process.env[legacyName];
}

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

function getTransporter() {
  const host = serverEnv("SMTP_HOST", "NEXT_PUBLIC_SMTP_HOST")?.trim();
  const rawPort = parseInt((serverEnv("SMTP_PORT", "NEXT_PUBLIC_SMTP_PORT") || "587").trim(), 10);
  const port = Number.isFinite(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 587;
  const secure = serverEnv("SMTP_SECURE", "NEXT_PUBLIC_SMTP_SECURE")?.trim() === "true";
  const user = serverEnv("SMTP_USER", "NEXT_PUBLIC_SMTP_USER")?.trim();
  const pass = serverEnv("SMTP_PASS", "NEXT_PUBLIC_SMTP_PASS")?.replace(/\s+/g, "");
  if (!host || !user || !pass) {
    return null;
  }
  return nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
}

export function buildOrderConfirmationHtml(order: StoredOrder, isAdminAlert: boolean): string {
  const rowsHtml = order.items
    .map(
      (it) => `
      <tr>
        <td style="padding:8px;border-bottom:1px solid #eadcc6;font-size:12px;color:#241B19;">
          <strong>${escapeHtml(it.title)}</strong>${it.size ? ` (Size: ${escapeHtml(it.size)})` : ""}<br/>
          <span style="color:#7a5b4e;font-size:11px;">${escapeHtml(it.sku)} &middot; ${escapeHtml(it.purity)} &middot; ~${it.netWeight}g &times; ${it.qty}</span>
        </td>
        <td align="right" style="padding:8px;border-bottom:1px solid #eadcc6;font-size:12px;font-weight:bold;color:#590f1e;">${formatINR(it.lineSubtotal * it.qty)}</td>
      </tr>`
    )
    .join("");

  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://mine-eight-opal.vercel.app").replace(/\/$/, "");
  const trackUrl = `${siteUrl}/track-order?order=${encodeURIComponent(order.orderNumber)}`;

  return `<!DOCTYPE html>
<html>
<body style="margin:0;padding:16px;background-color:#fbf6ee;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" align="center" style="max-width:680px;margin:0 auto;background-color:#ffffff;border:2px solid #C6A15B;">
    <tr>
      <td style="background-color:#590f1e;padding:20px 24px;color:#f5d69e;">
        <div style="font-size:10px;letter-spacing:2px;text-transform:uppercase;font-weight:bold;">
          ${isAdminAlert ? "Admin Alert &middot; New Order Placed" : "Order Confirmation &middot; Shri Swami Jewellers"}
        </div>
        <div style="font-family:Georgia,serif;font-size:24px;font-weight:bold;color:#ffffff;margin-top:4px;">
          ${escapeHtml(order.orderNumber)}
        </div>
      </td>
    </tr>
    <tr>
      <td style="padding:20px 24px;color:#241B19;font-size:13px;line-height:1.6;">
        <p style="margin:0 0 12px 0;">
          ${
            isAdminAlert
              ? `<strong>${escapeHtml(order.customerName)}</strong> (${escapeHtml(order.customerPhone)}) placed a new order.`
              : `Thank you, <strong>${escapeHtml(order.customerName)}</strong>! We have received your order request. Our team will verify final hallmarked weight and confirm dispatch shortly.`
          }
        </p>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="margin:12px 0;background-color:#fffaf0;border:1px solid #eadcc6;">
          <tr>
            <td style="padding:10px 14px;font-size:12px;color:#58443b;">
              <strong>Payment:</strong> ${escapeHtml(order.paymentMethod.toUpperCase())} (${escapeHtml(order.paymentStatus.toUpperCase())})<br/>
              <strong>Address:</strong> ${escapeHtml(order.shippingAddress)}, ${escapeHtml(order.city)} - ${escapeHtml(order.pincode)}, ${escapeHtml(order.customerState)}<br/>
              ${order.giftWrap ? `<strong>Gift Box:</strong> Complimentary Maroon &amp; Gold Box${order.giftMessage ? ` &mdash; "${escapeHtml(order.giftMessage)}"` : ""}<br/>` : ""}
              ${order.couponCode ? `<strong>Coupon Applied:</strong> ${escapeHtml(order.couponCode)} (&minus;${formatINR(order.discount)})` : ""}
            </td>
          </tr>
        </table>
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;margin-top:12px;">
          ${rowsHtml}
          <tr>
            <td style="padding:8px;font-size:12px;color:#6e5245;">Taxable Subtotal</td>
            <td align="right" style="padding:8px;font-size:12px;color:#241B19;">${formatINR(order.taxableSubtotal)}</td>
          </tr>
          ${
            order.supplyType === "intra"
              ? `<tr><td style="padding:4px 8px;font-size:12px;color:#6e5245;">CGST (1.5%) + SGST (1.5%)</td><td align="right" style="padding:4px 8px;font-size:12px;">${formatINR(order.cgst + order.sgst)}</td></tr>`
              : `<tr><td style="padding:4px 8px;font-size:12px;color:#6e5245;">IGST (3%)</td><td align="right" style="padding:4px 8px;font-size:12px;">${formatINR(order.igst)}</td></tr>`
          }
          <tr>
            <td style="padding:10px 8px;border-top:2px solid #590f1e;font-size:15px;font-weight:bold;color:#590f1e;">Grand Total</td>
            <td align="right" style="padding:10px 8px;border-top:2px solid #590f1e;font-size:16px;font-weight:bold;color:#590f1e;">${formatINR(order.grandTotal)}</td>
          </tr>
        </table>
        <p style="font-size:11px;color:#7a5b4e;font-style:italic;margin:6px 0 18px 0;">${escapeHtml(numberToIndianWords(order.grandTotal))}</p>
        <div style="text-align:center;">
          <a href="${escapeHtml(trackUrl)}" style="display:inline-block;background-color:#590f1e;color:#f5d69e;text-decoration:none;padding:10px 22px;font-weight:bold;font-size:12px;border-radius:4px;">Track Order Status</a>
        </div>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendOrderEmails(order: StoredOrder): Promise<{ customerSent: boolean; adminSent: boolean }> {
  const transporter = getTransporter();
  if (!transporter) return { customerSent: false, adminSent: false };

  const fromName = stripHeaderBreaks(serverEnv("SMTP_FROM_NAME", "NEXT_PUBLIC_SMTP_FROM_NAME") || "Shri Swami Jewellers");
  const fromEmail = stripHeaderBreaks(
    serverEnv("SMTP_FROM_EMAIL", "NEXT_PUBLIC_SMTP_FROM_EMAIL") || serverEnv("SMTP_USER", "NEXT_PUBLIC_SMTP_USER") || ""
  );
  const adminEmail = stripHeaderBreaks(
    serverEnv("ADMIN_EMAIL", "NEXT_PUBLIC_ADMIN_EMAIL") || serverEnv("SMTP_USER", "NEXT_PUBLIC_SMTP_USER") || ""
  );

  let customerSent = false;
  let adminSent = false;

  if (order.customerEmail) {
    try {
      await transporter.sendMail({
        from: `"${fromName}" <${fromEmail}>`,
        to: stripHeaderBreaks(order.customerEmail),
        subject: stripHeaderBreaks(`Order Confirmed: ${order.orderNumber} — Shri Swami Jewellers`),
        html: buildOrderConfirmationHtml(order, false),
      });
      customerSent = true;
    } catch (err) {
      console.error("[order-email] Customer mail failed:", err);
    }
  }

  if (adminEmail) {
    try {
      await transporter.sendMail({
        from: `"${fromName} Orders" <${fromEmail}>`,
        to: adminEmail,
        ...(order.customerEmail ? { replyTo: stripHeaderBreaks(order.customerEmail) } : {}),
        subject: stripHeaderBreaks(`[New Order] ${order.orderNumber} — ${formatINR(order.grandTotal)} (${order.customerName})`),
        html: buildOrderConfirmationHtml(order, true),
      });
      adminSent = true;
    } catch (err) {
      console.error("[order-email] Admin alert mail failed:", err);
    }
  }

  return { customerSent, adminSent };
}
