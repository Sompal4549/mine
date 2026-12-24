/**
 * Input sanitization utilities for API routes.
 * Prevents XSS and injection in stored form submissions without stripping
 * legitimate user content.
 */

const MAX_NAME_LENGTH = 120;
const MAX_SERVICE_LENGTH = 100;
const MAX_MESSAGE_LENGTH = 2000;
const MAX_EMAIL_LENGTH = 254;
const MAX_PHONE_LENGTH = 30;

/** Strip HTML tags and normalize whitespace. */
export function sanitizeString(value: string, maxLength: number): string {
  if (typeof value !== "string") return "";
  let cleaned = value
    .replace(/<script\b[^>]*>[\s\S]*?<\/script\s*>/gi, "")
    .replace(/<[^>]*>/g, "") // strip HTML tags
    .replace(/[&\u00A0]/g, " ") // neutralize entities / nbsp
    .replace(/\s+/g, " ") // collapse whitespace
    .trim();
  if (cleaned.length > maxLength) cleaned = cleaned.slice(0, maxLength);
  return cleaned;
}

export function sanitizeName(value: unknown): string {
  return sanitizeString(String(value ?? ""), MAX_NAME_LENGTH);
}

export function sanitizeEmail(value: unknown): string {
  return sanitizeString(String(value ?? ""), MAX_EMAIL_LENGTH).toLowerCase();
}

export function sanitizePhone(value: unknown): string {
  // Keep only digits, plus, spaces, and dashes
  return String(value ?? "").replace(/[^0-9+\s-]/g, "").trim().slice(0, MAX_PHONE_LENGTH);
}

export function sanitizeService(value: unknown): string {
  return sanitizeString(String(value ?? ""), MAX_SERVICE_LENGTH);
}

export function sanitizeMessage(value: unknown): string {
  return sanitizeString(String(value ?? ""), MAX_MESSAGE_LENGTH);
}

export function validateEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function validatePhone(value: string): boolean {
  const clean = value.replace(/[\s()-]/g, "");
  return /^\+?\d{8,}$/.test(clean);
}
