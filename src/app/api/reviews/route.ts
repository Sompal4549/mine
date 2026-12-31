import { randomInt } from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, clientIp } from "@/lib/rate-limit";
import { sanitizeName, sanitizeString } from "@/lib/validation";
import { addReview, getMergedCatalog, listApprovedReviews } from "@/lib/ecommerce-store";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const productId = (searchParams.get("productId") || "").trim();
  const reviews = await listApprovedReviews(productId || undefined);
  const avgRating =
    reviews.length > 0
      ? Number((reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(1))
      : 0;
  return NextResponse.json({ reviews, count: reviews.length, averageRating: avgRating });
}

export async function POST(request: NextRequest) {
  const rate = await checkRateLimit(`review:${clientIp(request.headers)}`, 5, 60_000);
  if (!rate.success) {
    return NextResponse.json(
      { error: `Too many review submissions. Wait ${rate.retryAfterSeconds}s.` },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      productId?: string;
      authorName?: string;
      rating?: number;
      title?: string;
      comment?: string;
    };

    const productId = sanitizeString(String(body.productId || ""), 80);
    const authorName = sanitizeName(body.authorName);
    const rating = Math.round(Number(body.rating));
    const title = sanitizeString(String(body.title || ""), 100);
    const comment = sanitizeString(String(body.comment || ""), 800);

    if (!productId || !authorName || !comment || !Number.isFinite(rating) || rating < 1 || rating > 5) {
      return NextResponse.json(
        { error: "Product, name, rating (1-5), and comment are required." },
        { status: 400 }
      );
    }

    const catalog = await getMergedCatalog(false);
    if (!catalog.items.some((item) => item.id === productId)) {
      return NextResponse.json({ error: "This product is no longer available for review." }, { status: 404 });
    }

    const review = await addReview({
      id: `rev_${Date.now()}_${randomInt(100, 999)}`,
      productId,
      authorName,
      rating,
      title: title || `${rating}-star feedback`,
      comment,
      status: "pending",
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({
      success: true,
      message: "Thank you! Your review has been submitted and will appear once approved by our team.",
      reviewId: review.id,
    }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not submit review." }, { status: 500 });
  }
}
