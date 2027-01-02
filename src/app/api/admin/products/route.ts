import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  deleteCatalogProduct,
  getMergedCatalog,
  upsertCatalogProduct,
  type CatalogItem,
} from "@/lib/ecommerce-store";
import { sanitizeString } from "@/lib/validation";
import { saveAndPushNotification } from "@/lib/fcm";

function isAllowedProductImage(src: string): boolean {
  if (src.startsWith("/") || src.startsWith("https://")) return true;
  if (/^data:image\/(jpeg|jpg|png|webp);base64,/i.test(src) && src.length <= 1_400_000) {
    return true;
  }
  return false;
}

function sanitizeSlug(raw: string): string {
  return raw
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 64);
}

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const q = (searchParams.get("q") || "").trim().toLowerCase();
  const cat = (searchParams.get("category") || "").trim().toLowerCase();

  const catalog = await getMergedCatalog(true);
  let items = catalog.items;
  if (cat && cat !== "all") {
    items = items.filter((i) => i.category.toLowerCase() === cat);
  }
  if (q) {
    items = items.filter(
      (i) =>
        i.id.toLowerCase().includes(q) ||
        i.title.toLowerCase().includes(q) ||
        i.category.toLowerCase().includes(q)
    );
  }
  return NextResponse.json({ categories: catalog.categories, items, total: items.length });
}

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as Partial<CatalogItem>;
    const title = sanitizeString(String(body.title || ""), 120);
    const category = sanitizeSlug(String(body.category || "rings")) || "rings";
    const id = sanitizeSlug(String(body.id || title)) || `custom-${Date.now()}`;
    const image = String(body.image || "").trim();
    const description = sanitizeString(String(body.description || ""), 600);

    if (!title || !image) {
      return NextResponse.json({ error: "Title and image URL are required." }, { status: 400 });
    }
    if (!isAllowedProductImage(image)) {
      return NextResponse.json(
        { error: "Image must be a relative /path, https:// URL, or uploaded photo (< 1 MB)." },
        { status: 400 }
      );
    }

    const stockQty = Math.max(0, Math.min(999, Math.round(Number(body.stockQty ?? 1))));
    const tags = Array.isArray(body.tags)
      ? body.tags.map((t) => sanitizeSlug(String(t))).filter(Boolean).slice(0, 12)
      : [category, "women"];

    const saved = await upsertCatalogProduct(
      {
        id,
        title,
        category,
        tags,
        image,
        description: description || `${title} handcrafted by Shri Swami Jewellers.`,
        standImage: body.standImage?.trim() || undefined,
        modelImage: body.modelImage?.trim() || undefined,
        realImage: body.realImage?.trim() || undefined,
        stockQty,
        isActive: body.isActive !== false,
      },
      true
    );
    // Notify customers automatically when a new product is launched.
    if (saved.isActive !== false) {
      await saveAndPushNotification({
        title: `New Arrival: ${saved.title}`,
        body: `Explore our latest handcrafted ${saved.category} design at Shri Swami Jewellers.`,
        kind: "broadcast",
        targetRole: "customer",
        deepLink: `/product/${saved.id}`,
      }).catch(() => undefined);
    }

    return NextResponse.json({ success: true, item: saved }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create product." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = (await request.json()) as Partial<CatalogItem>;
    const id = sanitizeSlug(String(body.id || ""));
    if (!id) {
      return NextResponse.json({ error: "Product id is required." }, { status: 400 });
    }

    const catalog = await getMergedCatalog(true);
    const existing = catalog.items.find((i) => i.id === id);
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const next: CatalogItem = {
      ...existing,
      ...(typeof body.title === "string" && body.title.trim() ? { title: sanitizeString(body.title, 120) } : {}),
      ...(typeof body.category === "string" && body.category.trim() ? { category: sanitizeSlug(body.category) } : {}),
      ...(typeof body.description === "string" ? { description: sanitizeString(body.description, 600) } : {}),
      ...(typeof body.image === "string" && isAllowedProductImage(body.image.trim())
        ? { image: body.image.trim() }
        : {}),
      ...(typeof body.stockQty === "number" && Number.isFinite(body.stockQty)
        ? { stockQty: Math.max(0, Math.min(999, Math.round(body.stockQty))) }
        : {}),
      ...(typeof body.isActive === "boolean" ? { isActive: body.isActive } : {}),
      ...(Array.isArray(body.tags)
        ? { tags: body.tags.map((t) => sanitizeSlug(String(t))).filter(Boolean).slice(0, 12) }
        : {}),
    };

    const saved = await upsertCatalogProduct(next, false);
    return NextResponse.json({ success: true, item: saved });
  } catch {
    return NextResponse.json({ error: "Could not update product." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!isAdminAuthorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = sanitizeSlug(searchParams.get("id") || "");
  if (!id) {
    return NextResponse.json({ error: "id query parameter is required." }, { status: 400 });
  }
  const ok = await deleteCatalogProduct(id);
  if (!ok) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ success: true });
}
