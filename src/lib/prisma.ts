import { PrismaClient } from "@prisma/client";

declare global {
  var __shriSwamiPrisma: PrismaClient | undefined;
}

export const prisma =
  global.__shriSwamiPrisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") {
  global.__shriSwamiPrisma = prisma;
}
