import { NextResponse } from "next/server";
import { getMergedCatalog } from "@/lib/ecommerce-store";

export async function GET() {
  const catalog = await getMergedCatalog(false);
  return NextResponse.json(
    {
      version: 2,
      updatedAt: catalog.updatedAt,
      categories: catalog.categories,
      items: catalog.items,
      total: catalog.items.length,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
      },
    }
  );
}
