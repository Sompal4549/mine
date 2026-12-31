import nodemailer from "nodemailer";

/**
 * Server-only env resolution. Prefers non-NEXT_PUBLIC names so secrets are
 * never inlined into the client bundle. Legacy NEXT_PUBLIC_* names are read
 * only as a fallback so existing deployments keep working until their env
 * vars are renamed. Never reference these values from client-side code.
 */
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
  return value.replace(/[\r\n]+/g, " ").trim();
}

function getTransporter() {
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

function getMailMeta() {
  const smtpUser = serverEnv("SMTP_USER", "NEXT_PUBLIC_SMTP_USER")?.trim();
  const fromName = stripHeaderBreaks(
    serverEnv("SMTP_FROM_NAME", "NEXT_PUBLIC_SMTP_FROM_NAME") || "Shri Swami Jewellers"
  );
  const fromEmail = stripHeaderBreaks(
    serverEnv("SMTP_FROM_EMAIL", "NEXT_PUBLIC_SMTP_FROM_EMAIL") || smtpUser || ""
  );
  const adminEmail = stripHeaderBreaks(
    serverEnv("ADMIN_EMAIL", "NEXT_PUBLIC_ADMIN_EMAIL") || smtpUser || ""
  );
  const adminMobile = (serverEnv("ADMIN_MOBILE", "NEXT_PUBLIC_ADMIN_MOBILE") || "").replace(/\D/g, "");
  return { fromName, fromEmail, adminEmail, adminMobile };
}

function waLink(phone: string, submissionId: string, prefix: string) {
  const digits = String(phone || "").replace(/\D/g, "");
  const normalized = digits.length === 10 ? `91${digits}` : digits;
  return `https://wa.me/${normalized}?text=${encodeURIComponent(
    `${prefix} submission ${submissionId}`
  )}`;
}

function mailtoLink(email: string) {
  return `mailto:${encodeURIComponent(String(email || "").trim())}`;
}

function telLink(phone: string) {
  const cleaned = String(phone || "").replace(/[^\d+]/g, "");
  return `tel:${cleaned}`;
}

export async function sendContactNotification(data: {
  name: string;
  email: string;
  phone: string;
  service: string;
  message: string;
  submissionId: string;
}) {
  const { fromName, fromEmail, adminEmail } = getMailMeta();
  const transporter = getTransporter();
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fafaf9;">
      <div style="background-color: #ffffff; border: 2px solid #c18a32; border-radius: 12px; padding: 24px;">
        <h2 style="color: #650d1b; font-family: Georgia, serif; margin-bottom: 16px;">New Contact Form Submission</h2>
        
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19; width: 120px;">Name:</td>
            <td style="padding: 8px 0; color: #65564e;">${escapeHtml(data.name)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19;">Email:</td>
            <td style="padding: 8px 0; color: #65564e;"><a href="${escapeHtml(mailtoLink(data.email))}" style="color: #c18a32;">${escapeHtml(data.email)}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19;">Phone:</td>
            <td style="padding: 8px 0; color: #65564e;"><a href="${escapeHtml(telLink(data.phone))}" style="color: #c18a32;">${escapeHtml(data.phone)}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19;">Service:</td>
            <td style="padding: 8px 0; color: #65564e;">${escapeHtml(data.service)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19; vertical-align: top;">Message:</td>
            <td style="padding: 8px 0; color: #65564e; white-space: pre-wrap;">${escapeHtml(data.message)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19;">Submission ID:</td>
            <td style="padding: 8px 0; color: #65564e; font-family: monospace; font-size: 12px;">${escapeHtml(data.submissionId)}</td>
          </tr>
        </table>

        <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #d8a84e; text-align: center;">
          <a href="${escapeHtml(waLink(data.phone, data.submissionId, "Hello Shri Swami Jewellers, regarding contact"))}"
             style="display: inline-block; background-color: #25d366; color: white; padding: 12px 24px; border-radius: 24px; text-decoration: none; font-weight: bold;">
            WhatsApp Customer (${escapeHtml(data.phone)})
          </a>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: adminEmail,
    replyTo: stripHeaderBreaks(data.email),
    subject: stripHeaderBreaks(`New Contact: ${data.name} - ${data.service}`),
    html,
  });
}

export async function sendEnquiryNotification(data: {
  name: string;
  email?: string;
  phone: string;
  service: string;
  message: string;
  imagePreview?: string | null;
  submissionId: string;
}) {
  const { fromName, fromEmail, adminEmail } = getMailMeta();
  const transporter = getTransporter();
  const html = `
    <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fafaf9;">
      <div style="background-color: #ffffff; border: 2px solid #c18a32; border-radius: 12px; padding: 24px;">
        <h2 style="color: #650d1b; font-family: Georgia, serif; margin-bottom: 16px;">New Enquiry Submission</h2>
        
        <table style="width: 100%; border-collapse: collapse;">
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19; width: 120px;">Name:</td>
            <td style="padding: 8px 0; color: #65564e;">${escapeHtml(data.name)}</td>
          </tr>
          ${data.email ? `
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19;">Email:</td>
            <td style="padding: 8px 0; color: #65564e;"><a href="${escapeHtml(mailtoLink(data.email))}" style="color: #c18a32;">${escapeHtml(data.email)}</a></td>
          </tr>` : ""}
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19;">Phone:</td>
            <td style="padding: 8px 0; color: #65564e;"><a href="${escapeHtml(telLink(data.phone))}" style="color: #c18a32;">${escapeHtml(data.phone)}</a></td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19;">Service:</td>
            <td style="padding: 8px 0; color: #65564e;">${escapeHtml(data.service)}</td>
          </tr>
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19; vertical-align: top;">Message:</td>
            <td style="padding: 8px 0; color: #65564e; white-space: pre-wrap;">${escapeHtml(data.message)}</td>
          </tr>
          ${data.imagePreview ? `
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19;">Attachment:</td>
            <td style="padding: 8px 0; color: #65564e;">Image attached (preview available in admin)</td>
          </tr>` : ""}
          <tr>
            <td style="padding: 8px 0; font-weight: bold; color: #241b19;">Submission ID:</td>
            <td style="padding: 8px 0; color: #65564e; font-family: monospace; font-size: 12px;">${escapeHtml(data.submissionId)}</td>
          </tr>
        </table>

        <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #d8a84e; text-align: center;">
          <a href="${escapeHtml(waLink(data.phone, data.submissionId, "Hello Shri Swami Jewellers, regarding enquiry"))}"
             style="display: inline-block; background-color: #25d366; color: white; padding: 12px 24px; border-radius: 24px; text-decoration: none; font-weight: bold;">
            WhatsApp Customer (${escapeHtml(data.phone)})
          </a>
        </div>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: adminEmail,
    ...(data.email ? { replyTo: stripHeaderBreaks(data.email) } : {}),
    subject: stripHeaderBreaks(`New Enquiry: ${data.name} - ${data.service}`),
    html,
  });
}

export async function sendContactConfirmation(data: {
  name: string;
  email: string;
  phone?: string;
  submissionId: string;
}) {
  const { fromName, fromEmail, adminMobile } = getMailMeta();
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: stripHeaderBreaks(data.email),
    subject: "We've received your message - Shri Swami Jewellers",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fafaf9;">
        <div style="background-color: #ffffff; border: 2px solid #c18a32; border-radius: 12px; padding: 24px;">
          <h2 style="color: #650d1b; font-family: Georgia, serif; margin-bottom: 16px;">Thank You, ${escapeHtml(data.name)}!</h2>
          <p style="color: #241b19;">We have received your message. Our team will contact you shortly.</p>
          ${data.phone ? `<p style="color: #65564e; font-size: 14px;">Your Phone: <strong>${escapeHtml(data.phone)}</strong></p>` : ""}
          ${adminMobile ? `<p style="color: #65564e; font-size: 14px;">Contact Us on WhatsApp / Call: <strong>+91 ${escapeHtml(adminMobile)}</strong></p>` : ""}
          <p style="color: #65564e; font-size: 13px;">Submission ID: ${escapeHtml(data.submissionId)}</p>
          <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #d8a84e; text-align: center;">
            ${adminMobile ? `
            <a href="${escapeHtml(waLink(adminMobile, data.submissionId, "Hello Shri Swami Jewellers, regarding submission"))}"
               style="display: inline-block; background-color: #25d366; color: white; padding: 12px 24px; border-radius: 24px; text-decoration: none; font-weight: bold; margin-right: 10px;">
              WhatsApp Us (+91 ${escapeHtml(adminMobile)})
            </a>
            <a href="${escapeHtml(telLink("+91" + adminMobile))}"
               style="display: inline-block; background-color: #c18a32; color: white; padding: 12px 24px; border-radius: 24px; text-decoration: none; font-weight: bold;">
              Call Us (+91 ${escapeHtml(adminMobile)})
            </a>` : ""}
          </div>
        </div>
      </div>
    `,
  });
}

export async function sendEnquiryConfirmation(data: {
  name: string;
  email?: string;
  phone?: string;
  service: string;
  submissionId: string;
}) {
  if (!data.email) return;
  const { fromName, fromEmail, adminMobile } = getMailMeta();
  const transporter = getTransporter();
  await transporter.sendMail({
    from: `"${fromName}" <${fromEmail}>`,
    to: stripHeaderBreaks(data.email),
    subject: "We've received your enquiry - Shri Swami Jewellers",
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; background-color: #fafaf9;">
        <div style="background-color: #ffffff; border: 2px solid #c18a32; border-radius: 12px; padding: 24px;">
          <h2 style="color: #650d1b; font-family: Georgia, serif; margin-bottom: 16px;">Thank You, ${escapeHtml(data.name)}!</h2>
          <p style="color: #241b19;">Your enquiry for <strong>${escapeHtml(data.service)}</strong> has been received. Our master artisans will connect with you shortly.</p>
          ${data.phone ? `<p style="color: #65564e; font-size: 14px;">Your Phone: <strong>${escapeHtml(data.phone)}</strong></p>` : ""}
          ${adminMobile ? `<p style="color: #65564e; font-size: 14px;">Contact Us on WhatsApp / Call: <strong>+91 ${escapeHtml(adminMobile)}</strong></p>` : ""}
          <p style="color: #65564e; font-size: 13px;">Submission ID: ${escapeHtml(data.submissionId)}</p>
          <div style="margin-top: 20px; padding-top: 16px; border-top: 1px solid #d8a84e; text-align: center;">
            ${adminMobile ? `
            <a href="${escapeHtml(waLink(adminMobile, data.submissionId, "Hello Shri Swami Jewellers, regarding enquiry"))}"
               style="display: inline-block; background-color: #25d366; color: white; padding: 12px 24px; border-radius: 24px; text-decoration: none; font-weight: bold; margin-right: 10px;">
              WhatsApp Us (+91 ${escapeHtml(adminMobile)})
            </a>
            <a href="${escapeHtml(telLink("+91" + adminMobile))}"
               style="display: inline-block; background-color: #c18a32; color: white; padding: 12px 24px; border-radius: 24px; text-decoration: none; font-weight: bold;">
              Call Us (+91 ${escapeHtml(adminMobile)})
            </a>` : ""}
          </div>
        </div>
      </div>
    `,
  });
}
