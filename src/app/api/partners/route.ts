import { NextResponse } from "next/server";
import { authorizeMinRole, isAdminAuthorized } from "@/lib/admin-auth";
import {
  createPartner,
  deletePartner,
  getActivePartners,
  getAllPartners,
  updatePartner,
  type PartnerCategory,
} from "@/lib/partners";

const ALLOWED_CATEGORIES: PartnerCategory[] = [
  "Hallmarking & Testing",
  "Karigar Workshop",
  "Diamond & Gemstone",
  "Regional Showroom",
  "Bridal & Wedding",
];

export async function GET(request: Request) {
  const url = new URL(request.url);
  const scopeAll = url.searchParams.get("scope") === "all";

  if (scopeAll) {
    if (!isAdminAuthorized(request)) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const partners = await getAllPartners();
    return NextResponse.json({ partners });
  }

  const partners = await getActivePartners();
  return NextResponse.json({ partners });
}

export async function POST(request: Request) {
  if (!authorizeMinRole(request, "super_admin")) {
    return NextResponse.json({ error: "Super Admin access required to add partners." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const name = typeof body?.name === "string" ? body.name.trim() : "";
    const city = typeof body?.city === "string" ? body.city.trim() : "";
    const description = typeof body?.description === "string" ? body.description.trim() : "";
    const category = body?.category as PartnerCategory;

    if (!name || !city || !description) {
      return NextResponse.json(
        { error: "Name, City, and Description are required." },
        { status: 400 }
      );
    }

    if (!ALLOWED_CATEGORIES.includes(category)) {
      return NextResponse.json(
        { error: "Invalid partner category." },
        { status: 400 }
      );
    }

    const partner = await createPartner({
      name,
      category,
      city,
      description,
      phone: typeof body?.phone === "string" ? body.phone : "",
      website: typeof body?.website === "string" ? body.website : "",
      logo: typeof body?.logo === "string" ? body.logo : "",
      featured: Boolean(body?.featured),
      active: body?.active !== undefined ? Boolean(body.active) : true,
    });

    return NextResponse.json({ success: true, partner }, { status: 201 });
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "EROFS" || code === "EACCES") {
      return NextResponse.json(
        {
          error:
            "Production filesystem is read-only. Please configure DATABASE_URL or add partners locally and push.",
        },
        { status: 503 }
      );
    }
    return NextResponse.json({ error: "Failed to create partner." }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!authorizeMinRole(request, "super_admin")) {
    return NextResponse.json({ error: "Super Admin access required to edit partners." }, { status: 403 });
  }

  try {
    const body = await request.json();
    const id = typeof body?.id === "string" ? body.id : "";
    if (!id) {
      return NextResponse.json({ error: "Partner ID is required." }, { status: 400 });
    }

    const updated = await updatePartner(id, {
      ...(typeof body.name === "string" ? { name: body.name.trim() } : {}),
      ...(ALLOWED_CATEGORIES.includes(body.category) ? { category: body.category } : {}),
      ...(typeof body.city === "string" ? { city: body.city.trim() } : {}),
      ...(typeof body.description === "string" ? { description: body.description.trim() } : {}),
      ...(typeof body.phone === "string" ? { phone: body.phone.trim() } : {}),
      ...(typeof body.website === "string" ? { website: body.website.trim() } : {}),
      ...(typeof body.logo === "string" ? { logo: body.logo.trim() } : {}),
      ...(typeof body.featured === "boolean" ? { featured: body.featured } : {}),
      ...(typeof body.active === "boolean" ? { active: body.active } : {}),
    });

    if (!updated) {
      return NextResponse.json({ error: "Partner not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true, partner: updated });
  } catch {
    return NextResponse.json({ error: "Failed to update partner." }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!authorizeMinRole(request, "super_admin")) {
    return NextResponse.json({ error: "Super Admin access required to delete partners." }, { status: 403 });
  }

  try {
    const url = new URL(request.url);
    const id = url.searchParams.get("id") || "";
    if (!id) {
      return NextResponse.json({ error: "Partner ID is required." }, { status: 400 });
    }

    const deleted = await deletePartner(id);
    if (!deleted) {
      return NextResponse.json({ error: "Partner not found." }, { status: 404 });
    }

    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete partner." }, { status: 500 });
  }
}
