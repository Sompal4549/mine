import { NextRequest, NextResponse } from "next/server";
import { saveEnquirySubmission, getEnquirySubmissions } from "@/lib/submissions";
import { sendEnquiryNotification, sendEnquiryConfirmation } from "@/lib/mailer";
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

const RATE_LIMIT = { limit: 8, windowMs: 60_000 }; // 8 enquiries per minute per IP
const MAX_IMAGE_PREVIEW_BYTES = 1_400_000; // base64 length cap ≈ 1MB raw image

export async function POST(request: NextRequest) {
  try {
    const rate = await checkRateLimit(`enquiry:${clientIp(request.headers)}`, RATE_LIMIT.limit, RATE_LIMIT.windowMs);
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
    const { name, email, phone, service, message, imagePreview } = body;

    // Sanitize inputs
    const cleanName = sanitizeName(name);
    const cleanEmail = sanitizeEmail(email);
    const cleanPhone = sanitizePhone(phone);
    const cleanService = sanitizeService(service);
    const cleanMessage = sanitizeMessage(message);

    // Validate required fields
    if (!cleanName) {
      return NextResponse.json(
        { success: false, error: "Name is required." },
        { status: 400 }
      );
    }

    if (!cleanPhone || !validatePhone(cleanPhone)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid phone number (at least 8 digits)." },
        { status: 400 }
      );
    }

    if (cleanEmail && !validateEmail(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    if (!cleanMessage) {
      return NextResponse.json(
        { success: false, error: "Please provide your message or requirement." },
        { status: 400 }
      );
    }

    // Reference image preview: only small data-URL images are accepted.
    let safeImagePreview: string | null = null;
    if (imagePreview) {
      if (typeof imagePreview !== "string") {
        return NextResponse.json(
          { success: false, error: "Invalid image upload." },
          { status: 400 }
        );
      }
      const dataUrlMatch = imagePreview.match(/^data:image\/(png|jpe?g|webp);base64,[A-Za-z0-9+/=]+$/);
      if (!dataUrlMatch || imagePreview.length > MAX_IMAGE_PREVIEW_BYTES) {
        return NextResponse.json(
          {
            success: false,
            error: "Image must be a PNG, JPEG or WebP under 1MB.",
          },
          { status: 400 }
        );
      }
      safeImagePreview = imagePreview;
    }

    const submission = await saveEnquirySubmission({
      name: cleanName,
      email: cleanEmail ? cleanEmail : undefined,
      phone: cleanPhone,
      service: cleanService || "Custom Jewellery Design",
      message: cleanMessage,
      imagePreview: safeImagePreview,
    });

    try {
      await sendEnquiryNotification({
        name: submission.name,
        email: submission.email ?? undefined,
        phone: submission.phone,
        service: submission.service,
        message: submission.message,
        imagePreview: submission.imagePreview,
        submissionId: submission.id,
      });
    } catch (emailError) {
      console.error("Failed to send enquiry notification email:", emailError);
    }

    try {
      await sendEnquiryConfirmation({
        name: submission.name,
        email: submission.email ?? undefined,
        phone: submission.phone,
        service: submission.service,
        submissionId: submission.id,
      });
    } catch (emailError) {
      console.error("Failed to send enquiry confirmation email to user:", emailError);
    }

    return NextResponse.json(
      {
        success: true,
        message: "Your enquiry has been received successfully. Our master artisans will connect with you shortly.",
        data: {
          id: submission.id,
          createdAt: submission.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error processing enquiry submission:", error);
    return NextResponse.json(
      { success: false, error: "Internal server error. Please try again later or reach out directly on WhatsApp." },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ success: false, error: "Not found." }, { status: 404 });
  }
  try {
    const submissions = await getEnquirySubmissions();
    return NextResponse.json({
      success: true,
      count: submissions.length,
      data: submissions,
    });
  } catch (error) {
    console.error("Error fetching enquiry submissions:", error);
    return NextResponse.json(
      { success: false, error: "Failed to retrieve enquiry submissions." },
      { status: 500 }
    );
  }
}
