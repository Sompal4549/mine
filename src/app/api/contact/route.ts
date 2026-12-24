import { NextRequest, NextResponse } from "next/server";
import { prepareContactPhoto } from "@/lib/contact-photo";
import { saveContactSubmission, getContactSubmissions } from "@/lib/submissions";
import { sendContactNotification, sendContactConfirmation } from "@/lib/mailer";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  sanitizeName,
  sanitizeEmail,
  sanitizePhone,
  sanitizeService,
  sanitizeMessage,
  validateEmail,
  validatePhone,
} from "@/lib/validation";

const RATE_LIMIT = { limit: 10, windowMs: 60_000 }; // 10 submissions per minute per IP

export async function POST(request: NextRequest) {
  try {
    const rate = await checkRateLimit(`contact:${clientIp(request.headers)}`, RATE_LIMIT.limit, RATE_LIMIT.windowMs);
    if (!rate.success) {
      return NextResponse.json(
        {
          success: false,
          error: `Too many requests. Please wait ${rate.retryAfterSeconds} seconds before trying again.`,
        },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
      );
    }

    const body = await request.json();
    const { name, email, phone, service, message } = body;

    // Sanitize inputs
    const cleanName = sanitizeName(name);
    const cleanEmail = sanitizeEmail(email);
    const cleanPhone = sanitizePhone(phone);
    const cleanService = sanitizeService(service);
    const cleanMessage = sanitizeMessage(message);

    // Validate inputs
    if (!cleanName) {
      return NextResponse.json(
        { success: false, error: "Name is required." },
        { status: 400 }
      );
    }

    if (!cleanEmail || !validateEmail(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!cleanPhone || !validatePhone(cleanPhone)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid phone number (at least 8 digits)." },
        { status: 400 }
      );
    }

    if (!cleanMessage) {
      return NextResponse.json(
        { success: false, error: "Message is required." },
        { status: 400 }
      );
    }

    let imagePreview: string | null;
    try {
      imagePreview = await prepareContactPhoto(body.imagePreview);
    } catch {
      return NextResponse.json(
        { success: false, error: "Upload a valid JPG, PNG or WebP photo up to 5 MB and 50 megapixels." },
        { status: 400 }
      );
    }

    const submission = await saveContactSubmission({
      imagePreview,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      service: cleanService || "General Enquiry",
      message: cleanMessage,
    });

    try {
      await sendContactNotification({
        name: submission.name,
        email: submission.email,
        phone: submission.phone,
        service: submission.service,
        message: submission.message,
        submissionId: submission.id,
      });
    } catch (emailError) {
      console.error("Failed to send contact notification email:", emailError);
    }

    try {
      await sendContactConfirmation({
        name: submission.name,
        email: submission.email,
        phone: submission.phone,
        submissionId: submission.id,
      });
    } catch (emailError) {
      console.error("Failed to send contact confirmation email to user:", emailError);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Thank you for reaching out to Shri Swami Jewellers. We have received your message and will contact you shortly.",
        data: {
          id: submission.id,
          createdAt: submission.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error processing contact form submission:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error. Please try again later or contact us directly on WhatsApp." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ success: false, error: "Not found." }, { status: 404 });
  }
  try {
    const submissions = await getContactSubmissions();
    return NextResponse.json({
      success: true,
      count: submissions.length,
      data: submissions,
    });
  } catch (error) {
    console.error("Error fetching contact submissions:", error);
    return NextResponse.json(
      { success: false, error: "Failed to retrieve contact submissions." },
      { status: 500 }
    );
  }
}
