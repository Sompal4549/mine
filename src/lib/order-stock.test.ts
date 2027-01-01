/** @jest-environment node */
import fs from "fs/promises";
import path from "path";
import {
  createOrderWithStock,
  cancelOrderAndRestoreStock,
  decrementStockForOrder,
  restoreStockForOrder,
  upsertCatalogProduct,
  getMergedCatalog,
  type StoredOrder,
} from "@/lib/ecommerce-store";

const ORDERS_FILE = path.join(process.cwd(), ".local-data", "orders.json");
const CATALOG_FILE = path.join(
  process.cwd(),
  ".local-data",
  "catalog-overrides.json"
);

function baseOrder(overrides: Partial<StoredOrder> = {}): StoredOrder {
  return {
    id: "ord_test_1",
    orderNumber: "SSJ/ORD/26-0101-0001",
    customerName: "Test Buyer",
    customerEmail: "buyer@example.com",
    customerPhone: "9876543210",
    shippingAddress: "12 Main Rd",
    city: "Delhi",
    pincode: "110001",
    customerState: "Delhi (07)",
    supplyType: "intra",
    items: [
      {
        productId: "test-stock-1",
        title: "Test Ring",
        sku: "TS-1",
        purity: "22K",
        hsnCode: "7113",
        qty: 1,
        grossWeight: 3,
        lessStoneWeight: 0,
        netWeight: 3,
        ratePerGram: 10000,
        makingChargeType: "percent",
        makingChargeValue: 14,
        makingAmount: 4200,
        stoneValue: 0,
        lineSubtotal: 34200,
      },
    ],
    metalTotal: 30000,
    makingTotal: 4200,
    stoneTotal: 0,
    subtotalBeforeDiscount: 34200,
    discount: 0,
    taxableSubtotal: 34200,
    cgst: 513,
    sgst: 513,
    igst: 0,
    grandTotal: 35226,
    giftWrap: false,
    paymentMethod: "bank_transfer",
    paymentStatus: "unpaid",
    status: "pending",
    isLiveRates: false,
    timeline: [],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

async function cleanFiles() {
  await fs.rm(ORDERS_FILE, { force: true });
  await fs.rm(CATALOG_FILE, { force: true });
}

async function stockOf(productId: string): Promise<number> {
  const item = (await getMergedCatalog(false)).items.find((i) => i.id === productId);
  return item?.stockQty ?? 0;
}

describe("order stock atomicity & cancel restore", () => {
  beforeEach(async () => {
    await cleanFiles();
    // Seed a made-to-order product with exactly 1 unit in stock.
    await upsertCatalogProduct(
      {
        id: "test-stock-1",
        title: "Test Ring",
        category: "rings",
        tags: [],
        image: "/images/test.webp",
        description: "Test",
        stockQty: 1,
        isActive: true,
      },
      true
    );
  });

  afterEach(async () => {
    await cleanFiles();
  });

  it("decrements stock on place and restores exactly once on cancel", async () => {
    const before = await stockOf("test-stock-1");
    expect(before).toBe(1);

    const order = baseOrder({ idempotencyKey: "idem-test-1" });
    const placed = await createOrderWithStock({
      order,
      stockLines: [{ productId: "test-stock-1", qty: 1 }],
    });
    expect(placed.placed).toBe(true);
    if (placed.placed) {
      expect(placed.duplicate).toBe(false);
    }

    const afterPlace = await stockOf("test-stock-1");
    expect(afterPlace).toBe(0);

    // Second request with same idempotency key must be a duplicate (no further decrement).
    const dup = await createOrderWithStock({
      order: baseOrder({ idempotencyKey: "idem-test-1", id: "ord_test_2" }),
      stockLines: [{ productId: "test-stock-1", qty: 1 }],
    });
    expect(dup.placed).toBe(true);
    if (dup.placed) {
      expect(dup.duplicate).toBe(true);
    }
    const stillZero = await stockOf("test-stock-1");
    expect(stillZero).toBe(0);

    // Cancel restores stock exactly once.
    const cancelled = await cancelOrderAndRestoreStock("SSJ/ORD/26-0101-0001");
    expect(cancelled?.status).toBe("cancelled");
    const restored = await stockOf("test-stock-1");
    expect(restored).toBe(1);

    // Cancelling again must not double-restore.
    const again = await cancelOrderAndRestoreStock("SSJ/ORD/26-0101-0001");
    expect(again?.status).toBe("cancelled");
    const stillOne = await stockOf("test-stock-1");
    expect(stillOne).toBe(1);
  });

  it("rejects concurrent placement for the last unit with 409-style stock-exhausted", async () => {
    const first = await createOrderWithStock({
      order: baseOrder({ id: "ord_a" }),
      stockLines: [{ productId: "test-stock-1", qty: 1 }],
    });
    expect(first.placed).toBe(true);

    const second = await createOrderWithStock({
      order: baseOrder({ id: "ord_b" }),
      stockLines: [{ productId: "test-stock-1", qty: 1 }],
    });
    expect(second.placed).toBe(false);
    if (!second.placed) {
      expect(second.stockExhausted.available).toBe(0);
    }
  });
});

describe("restoreStockForOrder / decrementStockForOrder helpers", () => {
  beforeEach(async () => {
    await cleanFiles();
    await upsertCatalogProduct(
      {
        id: "test-stock-2",
        title: "Test Pendant",
        category: "pendants",
        tags: [],
        image: "/images/test.webp",
        description: "Test",
        stockQty: 2,
        isActive: true,
      },
      true
    );
  });

  afterEach(async () => {
    await cleanFiles();
  });

  it("decrement then restore returns to original stock", async () => {
    await decrementStockForOrder([{ productId: "test-stock-2", qty: 1 }]);
    const afterDec = (
      await getMergedCatalog(false)
    ).items.find((i) => i.id === "test-stock-2")!.stockQty;
    expect(afterDec).toBe(1);
    await restoreStockForOrder([{ productId: "test-stock-2", qty: 1 }]);
    const afterRestore = (
      await getMergedCatalog(false)
    ).items.find((i) => i.id === "test-stock-2")!.stockQty;
    expect(afterRestore).toBe(2);
  });
});
