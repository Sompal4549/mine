import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";
import { formatINR, numberToIndianWords } from "@/lib/pricing";
import { calcInvoiceTotals, type InvoicePayload } from "@/lib/invoice-types";

function serverEnv(name: string, legacyName: string): string | undefined {
  return process.env[name] ?? process.env[legacyName];
}

function escapeHtml(text: string): string {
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

function createTransporter() {
  const host = serverEnv("SMTP_HOST", "NEXT_PUBLIC_SMTP_HOST")?.trim();
  const rawPort = parseInt((serverEnv("SMTP_PORT", "NEXT_PUBLIC_SMTP_PORT") || "587").trim(), 10);
  const port = Number.isFinite(rawPort) && rawPort > 0 && rawPort <= 65535 ? rawPort : 587;
  const secure = serverEnv("SMTP_SECURE", "NEXT_PUBLIC_SMTP_SECURE")?.trim() === "true";
  const user = serverEnv("SMTP_USER", "NEXT_PUBLIC_SMTP_USER")?.trim();
  // Strip spaces from Gmail App Passwords (Google displays them as "xxxx xxxx xxxx xxxx")
  const pass = serverEnv("SMTP_PASS", "NEXT_PUBLIC_SMTP_PASS")?.replace(/\s+/g, "");
  if (!host || !user || !pass) {
    throw new Error("SMTP credentials are not configured in environment variables.");
  }
  return nodemailer.createTransport({ host, port, secure, auth: { user, pass } });
}

/**
 * Outlook + Gmail + Print-identical HTML template.
 * Uses pure nested tables, explicit bgcolor attributes, inline styles, and
 * CID-embedded PNG logos so Outlook Desktop, Gmail, Apple Mail, and A4 PDF
 * render identically with zero blocked SVGs or broken flexbox.
 */
export function buildInvoiceEmailHtml(
  payload: InvoicePayload,
  opts?: { markSrc?: string; wordmarkSrc?: string }
): string {
  const totals = calcInvoiceTotals(payload);
  const isEstimate = payload.docType === "estimate";
  const docTitle = isEstimate ? "PRICE ESTIMATE / QUOTATION" : "TAX INVOICE";
  const markSrc = opts?.markSrc ?? "cid:ssj-logo-mark";
  const wordmarkSrc = opts?.wordmarkSrc ?? "cid:ssj-logo-wordmark";

  const rowsHtml = payload.items
    .map((item, idx) => {
      const l = totals.lineTotals[idx];
      const makingLabel =
        item.makingChargeType === "percent"
          ? `${item.makingChargeValue}%`
          : item.makingChargeType === "per_gram"
            ? `${formatINR(item.makingChargeValue)}/g`
            : "Flat";
      const bg = idx % 2 === 1 ? "#fdfaf4" : "#ffffff";
      return `
        <tr bgcolor="${bg}">
          <td width="28" align="left" valign="top" style="padding:10px 8px;border-bottom:1px solid #eadcc6;font-family:Arial,sans-serif;font-size:11px;color:#6e5245;">${idx + 1}</td>
          <td align="left" valign="top" style="padding:10px 8px;border-bottom:1px solid #eadcc6;font-family:Arial,sans-serif;font-size:11px;color:#241B19;">
            <strong>${escapeHtml(item.description)}${item.qty > 1 ? ` &times; ${item.qty}` : ""}</strong><br/>
            <span style="color:#826356;font-size:10px;">${item.sku ? `SKU: ${escapeHtml(item.sku)} &middot; ` : ""}HSN: ${escapeHtml(item.hsnCode)}${item.huid ? ` &middot; HUID: ${escapeHtml(item.huid)}` : ""}</span>
          </td>
          <td width="54" align="center" valign="top" style="padding:10px 6px;border-bottom:1px solid #eadcc6;font-family:Arial,sans-serif;font-size:11px;color:#590f1e;font-weight:bold;">${escapeHtml(item.purity)}</td>
          <td width="86" align="right" valign="top" style="padding:10px 6px;border-bottom:1px solid #eadcc6;font-family:Arial,sans-serif;font-size:11px;color:#241B19;">${item.grossWeight.toFixed(2)}g / <strong>${item.netWeight.toFixed(2)}g</strong></td>
          <td width="68" align="right" valign="top" style="padding:10px 6px;border-bottom:1px solid #eadcc6;font-family:Arial,sans-serif;font-size:11px;color:#241B19;">${formatINR(item.ratePerGram)}</td>
          <td width="72" align="right" valign="top" style="padding:10px 6px;border-bottom:1px solid #eadcc6;font-family:Arial,sans-serif;font-size:11px;color:#241B19;">${formatINR(l.making)}<br/><span style="font-size:9px;color:#826356;">(${makingLabel})</span></td>
          <td width="60" align="right" valign="top" style="padding:10px 6px;border-bottom:1px solid #eadcc6;font-family:Arial,sans-serif;font-size:11px;color:#241B19;">${formatINR(l.stoneValue)}</td>
          <td width="80" align="right" valign="top" style="padding:10px 8px;border-bottom:1px solid #eadcc6;font-family:Arial,sans-serif;font-size:11px;color:#590f1e;font-weight:bold;">${formatINR(l.lineTotal)}</td>
        </tr>`;
    })
    .join("");

  return `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${docTitle} - ${escapeHtml(payload.docNumber)}</title>
  <style>
    @page { size: A4; margin: 8mm; }
    @media print {
      body { background: #ffffff !important; padding: 0 !important; }
      * { -webkit-print-color-adjust: exact !important; print-color-adjust: exact !important; }
    }
  </style>
</head>
<body bgcolor="#f5efe4" style="margin:0;padding:20px;background-color:#f5efe4;color:#241B19;font-family:Arial,Helvetica,sans-serif;">
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" align="center" style="max-width:740px;margin:0 auto;border-collapse:collapse;background-color:#ffffff;border:2px solid #C6A15B;">
    <!-- HEADER -->
    <tr>
      <td bgcolor="#590f1e" style="background-color:#590f1e;padding:20px 24px;border-bottom:4px solid #C6A15B;">
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;">
          <tr>
            <td width="56" valign="middle" style="padding-right:12px;">
              <img src="${escapeHtml(markSrc)}" alt="SSJ" width="48" height="48" style="display:block;border:1px solid #C6A15B;background-color:#3f0915;" />
            </td>
            <td valign="middle" align="left">
              <img src="${escapeHtml(wordmarkSrc)}" alt="Shri Swami Jewellers" height="34" style="display:block;border:0;" />
              <div style="font-family:Arial,sans-serif;font-size:10px;letter-spacing:1.8px;text-transform:uppercase;color:#f3d297;margin-top:4px;">
                Legacy of Trust &amp; Craftsmanship &middot; Est. 1966
              </div>
            </td>
            <td valign="middle" align="right" style="font-family:Arial,sans-serif;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="right" style="border-collapse:collapse;">
                <tr>
                  <td bgcolor="#C6A15B" style="background-color:#C6A15B;color:#3a0813;font-size:10px;font-weight:bold;letter-spacing:1.4px;padding:6px 12px;text-transform:uppercase;">
                    ${docTitle}
                  </td>
                </tr>
              </table>
              <div style="clear:both;font-size:12px;font-weight:bold;color:#ffffff;padding-top:8px;">No: ${escapeHtml(payload.docNumber)}</div>
              <div style="font-size:10px;color:#f3d297;padding-top:2px;">Date: ${escapeHtml(payload.issueDate)}${isEstimate && payload.validUntil ? ` &middot; Valid till: ${escapeHtml(payload.validUntil)}` : ""}</div>
            </td>
          </tr>
        </table>
      </td>
    </tr>

    <!-- BODY -->
    <tr>
      <td style="padding:20px 24px;">
        <!-- SELLER & CUSTOMER -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#fbf6ee" style="border-collapse:collapse;background-color:#fbf6ee;border:1px solid #e6d5bb;">
          <tr>
            <td width="50%" valign="top" style="padding:12px 14px;border-right:1px solid #e6d5bb;font-family:Arial,sans-serif;font-size:11px;line-height:1.55;color:#241B19;">
              <div style="font-size:9px;text-transform:uppercase;letter-spacing:1.5px;color:#986530;font-weight:bold;margin-bottom:4px;">Sold By</div>
              <div style="font-family:Georgia,serif;font-size:14px;font-weight:bold;color:#590f1e;">${escapeHtml(payload.sellerName)}</div>
              <div>${escapeHtml(payload.sellerAddress)}</div>
              <div>GSTIN: <strong>${escapeHtml(payload.sellerGstin)}</strong></div>
              <div>BIS Licence: ${escapeHtml(payload.sellerBisLicense)}</div>
              <div>Ph: ${escapeHtml(payload.sellerPhone)}</div>
            </td>
            <td width="50%" valign="top" style="padding:12px 14px;font-family:Arial,sans-serif;font-size:11px;line-height:1.55;color:#241B19;">
              <div style="font-size:9px;text-transform:uppercase;letter-spacing:1.5px;color:#986530;font-weight:bold;margin-bottom:4px;">Bill To / Customer</div>
              <div style="font-family:Georgia,serif;font-size:14px;font-weight:bold;color:#590f1e;">${escapeHtml(payload.customerName || "Valued Customer")}</div>
              ${payload.customerAddress ? `<div>${escapeHtml(payload.customerAddress)}</div>` : ""}
              <div>Place of Supply: ${escapeHtml(payload.customerState)}</div>
              <div>${escapeHtml(payload.customerPhone || "—")}${payload.customerEmail ? ` &middot; ${escapeHtml(payload.customerEmail)}` : ""}</div>
              ${payload.customerPan ? `<div>PAN: <strong>${escapeHtml(payload.customerPan)}</strong></div>` : ""}${payload.customerGstin ? `<div>GSTIN: <strong>${escapeHtml(payload.customerGstin)}</strong></div>` : ""}
            </td>
          </tr>
        </table>

        <!-- ITEMS TABLE -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;margin-top:16px;border:1px solid #e6d5bb;">
          <thead>
            <tr bgcolor="#590f1e" style="background-color:#590f1e;color:#f7dca8;font-family:Arial,sans-serif;font-size:10px;text-transform:uppercase;letter-spacing:0.6px;">
              <th width="28" align="left" style="padding:9px 8px;color:#f7dca8;">#</th>
              <th align="left" style="padding:9px 8px;color:#f7dca8;">Description / HSN / HUID</th>
              <th width="54" align="center" style="padding:9px 6px;color:#f7dca8;">Purity</th>
              <th width="86" align="right" style="padding:9px 6px;color:#f7dca8;">Gross / Net</th>
              <th width="68" align="right" style="padding:9px 6px;color:#f7dca8;">Rate/g</th>
              <th width="72" align="right" style="padding:9px 6px;color:#f7dca8;">Making</th>
              <th width="60" align="right" style="padding:9px 6px;color:#f7dca8;">Stone</th>
              <th width="80" align="right" style="padding:9px 8px;color:#f7dca8;">Amount</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>

        <!-- TOTALS & AMOUNT IN WORDS -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;margin-top:16px;">
          <tr>
            <td width="54%" valign="top" style="padding-right:16px;font-family:Arial,sans-serif;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#fffaf0" style="border-collapse:collapse;background-color:#fffaf0;border:1px solid #e6d5bb;">
                <tr>
                  <td style="padding:10px 12px;">
                    <div style="font-size:9px;text-transform:uppercase;letter-spacing:1.3px;color:#986530;font-weight:bold;">Amount In Words</div>
                    <div style="font-family:Georgia,serif;font-size:13px;font-weight:bold;color:#590f1e;margin-top:4px;">${numberToIndianWords(totals.grandTotal)}</div>
                  </td>
                </tr>
              </table>
              <div style="font-size:11px;color:#6e5245;padding-top:10px;line-height:1.6;">
                <strong>Gross Wt:</strong> ${totals.totalGrossWeight.toFixed(2)} g &nbsp;|&nbsp; <strong>Net Wt:</strong> ${totals.totalNetWeight.toFixed(2)} g<br/>
                <strong>Payment Mode:</strong> ${escapeHtml(payload.paymentMode)}${payload.paymentRef ? ` (${escapeHtml(payload.paymentRef)})` : ""}<br/>
                <span style="color:#986530;">&#10003; BIS Hallmarked Purity Assurance &middot; HUID Verified</span>
              </div>
              ${totals.grandTotal >= 200000 && !payload.customerPan ? `<div style="margin-top:8px;padding:6px 10px;background-color:#fffbeb;border:1px solid #fcd34d;font-size:10px;color:#78350f;font-weight:bold;">PAN Card is mandatory for jewellery transactions of ₹2,00,000 or more (IT Rule 114B).</div>` : ""}
            </td>
            <td width="46%" valign="top">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" bgcolor="#fbf6ee" style="border-collapse:collapse;background-color:#fbf6ee;border:1px solid #e6d5bb;font-family:Arial,sans-serif;font-size:11px;">
                <tr>
                  <td style="padding:7px 12px;color:#6e5245;border-bottom:1px solid #efe1c8;">Taxable Subtotal</td>
                  <td align="right" style="padding:7px 12px;font-weight:bold;color:#241B19;border-bottom:1px solid #efe1c8;">${formatINR(totals.grossSubtotal)}</td>
                </tr>
                ${totals.discount > 0 ? `<tr><td style="padding:6px 12px;color:#166534;border-bottom:1px solid #efe1c8;">Discount</td><td align="right" style="padding:6px 12px;color:#166534;border-bottom:1px solid #efe1c8;">- ${formatINR(totals.discount)}</td></tr>` : ""}
                ${payload.supplyType === "intra" ? `
                  <tr><td style="padding:6px 12px;color:#6e5245;border-bottom:1px solid #efe1c8;">CGST (1.5%)</td><td align="right" style="padding:6px 12px;border-bottom:1px solid #efe1c8;">${formatINR(totals.cgst)}</td></tr>
                  <tr><td style="padding:6px 12px;color:#6e5245;border-bottom:1px solid #efe1c8;">SGST (1.5%)</td><td align="right" style="padding:6px 12px;border-bottom:1px solid #efe1c8;">${formatINR(totals.sgst)}</td></tr>
                ` : `
                  <tr><td style="padding:6px 12px;color:#6e5245;border-bottom:1px solid #efe1c8;">IGST (3.0%)</td><td align="right" style="padding:6px 12px;border-bottom:1px solid #efe1c8;">${formatINR(totals.igst)}</td></tr>
                `}
                ${totals.oldGoldDeduction > 0 ? `<tr><td style="padding:6px 12px;color:#991b1b;border-bottom:1px solid #efe1c8;">Old Gold Exchange (${payload.oldGoldWeight}g)</td><td align="right" style="padding:6px 12px;color:#991b1b;border-bottom:1px solid #efe1c8;">- ${formatINR(totals.oldGoldDeduction)}</td></tr>` : ""}
                <tr bgcolor="#590f1e" style="background-color:#590f1e;color:#f7dca8;">
                  <td style="padding:10px 12px;font-size:13px;font-weight:bold;color:#f7dca8;">${isEstimate ? "Estimated Total" : "Grand Total"}</td>
                  <td align="right" style="padding:10px 12px;font-size:13px;font-weight:bold;color:#f7dca8;">${formatINR(totals.grandTotal)}</td>
                </tr>
                ${totals.advancePaid > 0 ? `
                  <tr><td style="padding:6px 12px;color:#6e5245;border-bottom:1px solid #efe1c8;">Advance / Paid</td><td align="right" style="padding:6px 12px;border-bottom:1px solid #efe1c8;">${formatINR(totals.advancePaid)}</td></tr>
                  <tr><td style="padding:7px 12px;font-weight:bold;color:#590f1e;">Balance Due</td><td align="right" style="padding:7px 12px;font-weight:bold;color:#590f1e;">${formatINR(totals.balanceDue)}</td></tr>
                ` : ""}
              </table>
            </td>
          </tr>
        </table>

        <!-- FOOTER / SIGNATORY -->
        <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" style="border-collapse:collapse;margin-top:18px;border-top:1px dashed #d6bc93;">
          <tr>
            <td width="68%" valign="bottom" style="padding-top:12px;padding-right:16px;font-family:Arial,sans-serif;font-size:10px;line-height:1.5;color:#765548;">
              <strong style="color:#590f1e;">Terms &amp; Conditions:</strong> ${escapeHtml(payload.terms)}
              ${payload.notes ? `<br/><strong style="color:#590f1e;">Note:</strong> ${escapeHtml(payload.notes)}` : ""}
              <br/><span style="color:#986530;font-weight:bold;">Delhi NCR &middot; Chhapra &middot; Siwan</span>
              &nbsp;|&nbsp;<em>${isEstimate ? "Computer-generated price estimate (not a tax invoice)." : "Computer-generated GST Tax Invoice."}</em>
            </td>
            <td width="32%" align="right" valign="bottom" style="padding-top:12px;font-family:Arial,sans-serif;font-size:11px;color:#590f1e;">
              For <strong>${escapeHtml(payload.sellerName)}</strong><br/><br/><br/>
              <span style="display:inline-block;border-top:1px solid #986530;padding-top:4px;font-size:10px;color:#7a5b4e;">Authorized Signatory</span>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildLogoAttachments() {
  const pubDir = path.join(process.cwd(), "public");
  const attachments: Array<{ filename: string; path: string; cid: string }> = [];
  const markPath = path.join(pubDir, "brand-mark-logo.png");
  const wordPath = path.join(pubDir, "shri-swami-gold-logo.png");
  if (fs.existsSync(markPath)) attachments.push({ filename: "brand-mark.png", path: markPath, cid: "ssj-logo-mark" });
  if (fs.existsSync(wordPath)) attachments.push({ filename: "shri-swami-gold.png", path: wordPath, cid: "ssj-logo-wordmark" });
  return attachments;
}

export function buildAdminEstimateNotificationHtml(payload: InvoicePayload): string {
  const totals = calcInvoiceTotals(payload);
  const phoneDigits = (payload.customerPhone || "").replace(/\D/g, "");
  const waHref =
    phoneDigits.length >= 10
      ? `https://wa.me/${phoneDigits.length === 10 ? `91${phoneDigits}` : phoneDigits}?text=${encodeURIComponent(
          `Hello ${payload.customerName}, thank you for requesting estimate ${payload.docNumber} (${formatINR(totals.grandTotal)}) from Shri Swami Jewellers. How can we assist you?`
        )}`
      : "";
  const estimateHtml = buildInvoiceEmailHtml(payload);
  const leadBanner = `
  <table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" align="center" style="max-width:740px;margin:0 auto 14px auto;border-collapse:collapse;background-color:#fff8e8;border:2px solid #986530;">
    <tr>
      <td style="padding:14px 20px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.6;color:#241B19;">
        <div style="font-size:10px;font-weight:bold;letter-spacing:1.6px;text-transform:uppercase;color:#986530;">Admin Alert &middot; New Customer Estimate Request</div>
        <div style="font-family:Georgia,serif;font-size:18px;font-weight:bold;color:#590f1e;margin-top:4px;">${escapeHtml(payload.docNumber)} &mdash; ${formatINR(totals.grandTotal)}</div>
        <div style="margin-top:8px;">
          <strong>Customer:</strong> ${escapeHtml(payload.customerName)}<br/>
          <strong>Email:</strong> <a href="mailto:${escapeHtml(payload.customerEmail)}" style="color:#590f1e;">${escapeHtml(payload.customerEmail)}</a><br/>
          <strong>Phone:</strong> ${escapeHtml(payload.customerPhone || "—")}<br/>
          <strong>State / GST:</strong> ${escapeHtml(payload.customerState)} (${payload.supplyType === "intra" ? "CGST 1.5% + SGST 1.5%" : "IGST 3.0%"})<br/>
          <strong>Items:</strong> ${payload.items.length} line item(s) &middot; Total Net Wt: ${totals.totalNetWeight.toFixed(2)} g
        </div>
        <div style="margin-top:10px;">
          <a href="mailto:${escapeHtml(payload.customerEmail)}?subject=${encodeURIComponent(`Re: Price Estimate ${payload.docNumber}`)}" style="display:inline-block;background-color:#590f1e;color:#ffffff;text-decoration:none;font-size:11px;font-weight:bold;padding:7px 12px;margin-right:8px;">Reply to Customer</a>
          ${waHref ? `<a href="${escapeHtml(waHref)}" style="display:inline-block;background-color:#15803d;color:#ffffff;text-decoration:none;font-size:11px;font-weight:bold;padding:7px 12px;">Message on WhatsApp</a>` : ""}
        </div>
      </td>
    </tr>
  </table>`;

  return estimateHtml.replace(
    '<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" align="center" style="max-width:740px;margin:0 auto;border-collapse:collapse;background-color:#ffffff;border:2px solid #C6A15B;">',
    `${leadBanner}<table role="presentation" cellpadding="0" cellspacing="0" border="0" width="100%" align="center" style="max-width:740px;margin:0 auto;border-collapse:collapse;background-color:#ffffff;border:2px solid #C6A15B;">`
  );
}

export async function sendInvoiceOrEstimateEmail(payload: InvoicePayload, ccAdmin = true) {
  const transporter = createTransporter();
  const fromName = stripHeaderBreaks(serverEnv("SMTP_FROM_NAME", "NEXT_PUBLIC_SMTP_FROM_NAME") || "Shri Swami Jewellers");
  const fromEmail = stripHeaderBreaks(
    serverEnv("SMTP_FROM_EMAIL", "NEXT_PUBLIC_SMTP_FROM_EMAIL") || serverEnv("SMTP_USER", "NEXT_PUBLIC_SMTP_USER") || ""
  );
  const adminEmail = stripHeaderBreaks(serverEnv("ADMIN_EMAIL", "NEXT_PUBLIC_ADMIN_EMAIL") || "");
  const customerEmail = stripHeaderBreaks(payload.customerEmail);
  const docLabel = payload.docType === "estimate" ? "Price Estimate" : "Tax Invoice";
  const html = buildInvoiceEmailHtml(payload);
  const attachments = buildLogoAttachments();
  const shouldCcAdmin = Boolean(ccAdmin && adminEmail && adminEmail.toLowerCase() !== fromEmail.toLowerCase());

  const info = await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: customerEmail,
    ...(shouldCcAdmin ? { cc: adminEmail } : {}),
    subject: stripHeaderBreaks(`${docLabel} ${payload.docNumber} — Shri Swami Jewellers`),
    html,
    attachments,
  });

  return { messageId: info.messageId };
}

/**
 * Sends a dedicated Admin Alert email whenever a customer generates an estimate
 * from a product page or cart. Uses a distinct subject & Reply-To header so
 * Gmail/Outlook reliably deliver it to the admin inbox (even when ADMIN_EMAIL
 * matches SMTP_USER, where self-CC threads are otherwise collapsed into Sent).
 */
export async function sendAdminEstimateNotification(payload: InvoicePayload) {
  const adminEmail = stripHeaderBreaks(
    serverEnv("ADMIN_EMAIL", "NEXT_PUBLIC_ADMIN_EMAIL") || serverEnv("SMTP_USER", "NEXT_PUBLIC_SMTP_USER") || ""
  );
  if (!adminEmail) return { skipped: true as const };

  const transporter = createTransporter();
  const fromName = stripHeaderBreaks(serverEnv("SMTP_FROM_NAME", "NEXT_PUBLIC_SMTP_FROM_NAME") || "Shri Swami Jewellers");
  const fromEmail = stripHeaderBreaks(
    serverEnv("SMTP_FROM_EMAIL", "NEXT_PUBLIC_SMTP_FROM_EMAIL") || serverEnv("SMTP_USER", "NEXT_PUBLIC_SMTP_USER") || ""
  );
  const totals = calcInvoiceTotals(payload);

  const info = await transporter.sendMail({
    from: `"${fromName} Alerts" <${fromEmail}>`,
    to: adminEmail,
    replyTo: stripHeaderBreaks(payload.customerEmail),
    subject: stripHeaderBreaks(`[New Estimate] ${payload.docNumber} — ${payload.customerName} (${formatINR(totals.grandTotal)})`),
    html: buildAdminEstimateNotificationHtml(payload),
    attachments: buildLogoAttachments(),
  });

  return { messageId: info.messageId, skipped: false as const };
}
