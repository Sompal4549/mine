import fs from "fs/promises";
import path from "path";

export type PartnerCategory =
  | "Hallmarking & Testing"
  | "Karigar Workshop"
  | "Diamond & Gemstone"
  | "Regional Showroom"
  | "Bridal & Wedding";

export interface Partner {
  id: string;
  name: string;
  category: PartnerCategory;
  city: string;
  description: string;
  email?: string;
  phone?: string;
  website?: string;
  logo?: string;
  servicePincodes?: string[];
  featured: boolean;
  active: boolean;
  createdAt: string;
}

export type PartnerInput = Omit<Partner, "id" | "createdAt">;

const PARTNERS_FILE = path.join(process.cwd(), "src", "data", "partners.json");

export async function getAllPartners(): Promise<Partner[]> {
  try {
    const raw = await fs.readFile(PARTNERS_FILE, "utf8");
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getActivePartners(): Promise<Partner[]> {
  const all = await getAllPartners();
  return all.filter((p) => p.active);
}

async function savePartners(partners: Partner[]): Promise<void> {
  await fs.mkdir(path.dirname(PARTNERS_FILE), { recursive: true });
  await fs.writeFile(PARTNERS_FILE, JSON.stringify(partners, null, 2), "utf8");
}

export async function createPartner(input: PartnerInput): Promise<Partner> {
  const partners = await getAllPartners();
  const newPartner: Partner = {
    id: `partner_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
    name: input.name.trim(),
    category: input.category,
    city: input.city.trim(),
    description: input.description.trim(),
    phone: input.phone?.trim() || "",
    website: input.website?.trim() || "",
    logo: input.logo?.trim() || "/images/home/temple.webp",
    featured: Boolean(input.featured),
    active: input.active !== undefined ? Boolean(input.active) : true,
    createdAt: new Date().toISOString(),
  };

  partners.unshift(newPartner);
  await savePartners(partners);
  return newPartner;
}

export async function updatePartner(
  id: string,
  updates: Partial<PartnerInput>
): Promise<Partner | null> {
  const partners = await getAllPartners();
  const index = partners.findIndex((p) => p.id === id);
  if (index === -1) return null;

  const existing = partners[index];
  const updated: Partner = {
    ...existing,
    ...updates,
    id: existing.id,
    createdAt: existing.createdAt,
  };

  partners[index] = updated;
  await savePartners(partners);
  return updated;
}

export async function deletePartner(id: string): Promise<boolean> {
  const partners = await getAllPartners();
  const next = partners.filter((p) => p.id !== id);
  if (next.length === partners.length) return false;
  await savePartners(next);
  return true;
}
