/** @jest-environment node */
import sharp from "sharp";
import { prepareContactPhoto } from "./contact-photo";

it("accepts a contact request without a photo", async () => {
  expect(await prepareContactPhoto(undefined)).toBeNull();
});

it("stores a decodable photo without the original metadata", async () => {
  const input = await sharp({ create: { width: 32, height: 24, channels: 3, background: "#590f1e" } })
    .jpeg().withMetadata().toBuffer();
  const saved = await prepareContactPhoto("data:image/jpeg;base64," + input.toString("base64"));
  expect(saved).toMatch(/^data:image\/webp;base64,/);
  const metadata = await sharp(Buffer.from(saved!.split(",")[1], "base64")).metadata();
  expect(metadata).toMatchObject({ width: 32, height: 24, format: "webp" });
  expect(metadata.exif).toBeUndefined();
});

it("rejects broken and oversized uploads", async () => {
  await expect(prepareContactPhoto("data:image/png;base64,AAAA")).rejects.toThrow();
  await expect(prepareContactPhoto("a".repeat(7_000_000))).rejects.toThrow();
});
