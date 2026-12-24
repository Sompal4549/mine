import sharp from "sharp";

const maxBytes = 5 * 1024 * 1024;

/** Only accept decodable still photos. Strip metadata before storing customer images. */
export async function prepareContactPhoto(input: unknown): Promise<string | null> {
  if (input == null || input === "") return null;
  if (typeof input !== "string" || input.length > 4 * Math.ceil(maxBytes / 3) + 32) {
    throw new Error("Invalid photo size");
  }
  const match = /^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(input);
  if (!match) throw new Error("Unsupported photo");
  const bytes = Buffer.from(match[2], "base64");
  if (bytes.length > maxBytes || bytes.toString("base64") !== match[2]) {
    throw new Error("Invalid photo data");
  }
  const image = sharp(bytes, { limitInputPixels: 50_000_000 });
  const { format, pages } = await image.metadata();
  if (format !== match[1] || (pages ?? 1) !== 1) throw new Error("Invalid photo format");
  const photo = await image.rotate()
    .resize(1920, 1920, { fit: "inside", withoutEnlargement: true })
    .webp({ quality: 90 })
    .toBuffer();
  return "data:image/webp;base64," + photo.toString("base64");
}
