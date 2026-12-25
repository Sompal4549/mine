import { NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import {
  deleteCmsPage,
  getCmsPageById,
  listCmsPages,
  saveCmsPage,
  validateCmsDocument,
  type CmsPageInput,
} from "@/lib/cms";

export async function GET(request: Request) {
  if (!isAdminAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (id) {
    const page = await getCmsPageById(id);
    return page
      ? NextResponse.json({ page })
      : NextResponse.json({ error: "Page not found." }, { status: 404 });
  }
  return NextResponse.json({ pages: await listCmsPages() });
}

export async function POST(request: Request) {
  if (!isAdminAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  try {
    const body = (await request.json()) as Partial<CmsPageInput> & { id?: string };
    if (typeof body.slug !== "string" || typeof body.title !== "string" || !validateCmsDocument(body.content)) {
      return NextResponse.json({ error: "Slug, title and a valid section document are required." }, { status: 400 });
    }
    const page = await saveCmsPage(
      {
        slug: body.slug,
        title: body.title,
        status: body.status === "published" ? "published" : "draft",
        seoTitle: typeof body.seoTitle === "string" ? body.seoTitle : null,
        seoDescription: typeof body.seoDescription === "string" ? body.seoDescription : null,
        seoKeywords: Array.isArray(body.seoKeywords) ? body.seoKeywords.filter((item): item is string => typeof item === "string") : [],
        ogImage: typeof body.ogImage === "string" ? body.ogImage : null,
        canonicalUrl: typeof body.canonicalUrl === "string" ? body.canonicalUrl : null,
        noIndex: Boolean(body.noIndex),
        content: body.content,
      },
      typeof body.id === "string" ? body.id : undefined
    );
    return NextResponse.json({ page }, { status: body.id ? 200 : 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to save page.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(request: Request) {
  if (!isAdminAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const id = new URL(request.url).searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Page ID is required." }, { status: 400 });
  try {
    await deleteCmsPage(id);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Could not delete page." }, { status: 404 });
  }
}
