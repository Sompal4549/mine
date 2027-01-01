import { PrismaClient } from "@prisma/client";
import galleryData from "../src/data/gallery.json";
import { DEFAULT_COUPONS } from "../src/lib/coupons";

const prisma = new PrismaClient();

async function main() {
  // 1. Seed products from gallery.json (preserve existing stockQty if present).
  const baseItems: Array<{
    id: string;
    sku?: string;
    title: string;
    category: string;
    tags: string[];
    image: string;
    description: string;
    standImage?: string;
    modelImage?: string;
    realImage?: string;
    stockQty?: number;
    isActive?: boolean;
    purity?: string;
  }> = galleryData.items as any;

  for (const item of baseItems) {
    const existing = await prisma.product.findUnique({ where: { id: item.id } });
    if (existing) {
      // Preserve existing stockQty; only update non-stock fields.
      await prisma.product.update({
        where: { id: item.id },
        data: {
          sku: item.sku ?? item.id,
          title: item.title,
          category: item.category,
          tags: item.tags,
          image: item.image,
          description: item.description,
          standImage: item.standImage ?? null,
          modelImage: item.modelImage ?? null,
          realImage: item.realImage ?? null,
          isActive: item.isActive ?? true,
          purity: item.purity ?? "",
        },
      });
    } else {
      await prisma.product.create({
        data: {
          id: item.id,
          sku: item.sku ?? item.id,
          title: item.title,
          category: item.category,
          tags: item.tags,
          image: item.image,
          description: item.description,
          standImage: item.standImage ?? null,
          modelImage: item.modelImage ?? null,
          realImage: item.realImage ?? null,
          stockQty: item.stockQty ?? 1,
          isActive: item.isActive ?? true,
          purity: item.purity ?? "",
          metalType: "gold",
          hsnCode: "7113",
          grossWeight: 0,
          lessStoneWeight: 0,
          netWeight: 0,
          makingType: "percent",
          makingValue: 14,
          stoneValue: 0,
        },
      });
    }
  }

  // 2. Seed default coupons (idempotent upsert, preserves usedCount).
  for (const c of DEFAULT_COUPONS) {
    await prisma.coupon.upsert({
      where: { code: c.code },
      update: {
        title: c.title,
        type: c.type,
        value: c.value,
        minSubtotal: c.minSubtotal,
        maxDiscount: c.maxDiscount,
        active: c.active,
        expiresAt: c.expiresAt ? new Date(c.expiresAt) : null,
        usageLimit: c.usageLimit ?? null,
        // Never reset usedCount on reseed.
      },
      create: {
        code: c.code,
        title: c.title,
        type: c.type,
        value: c.value,
        minSubtotal: c.minSubtotal,
        maxDiscount: c.maxDiscount,
        active: c.active,
        expiresAt: c.expiresAt ? new Date(c.expiresAt) : null,
        usageLimit: c.usageLimit ?? null,
        usedCount: c.usedCount,
      },
    });
  }

  console.log(
    `[seed] Upserted ${baseItems.length} products and ${DEFAULT_COUPONS.length} coupons.`
  );
}

main()
  .catch((e) => {
    console.error("[seed] Failed:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
