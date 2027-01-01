import { matchPartnerFromList } from "@/lib/partner-routing";
import type { Partner } from "@/lib/partners";

const samplePartners: Partner[] = [
  {
    id: "partner-basu-jewellers",
    name: "Basu Jewellers",
    category: "Regional Showroom",
    city: "Nagli Dairy, New Delhi",
    description: "Delhi partner",
    email: "delhi@test.com",
    featured: true,
    active: true,
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "partner-poonam-jewellers",
    name: "Poonam Jewellers",
    category: "Regional Showroom",
    city: "Tekniwas Bazar, Chhapra, Bihar",
    description: "Chhapra partner",
    email: "chhapra@test.com",
    featured: true,
    active: true,
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "partner-nari-jewellers",
    name: "Nari Jewellers",
    category: "Regional Showroom",
    city: "Hasanpura Bazar, Siwan, Bihar",
    description: "Siwan partner",
    email: "siwan@test.com",
    featured: true,
    active: true,
    createdAt: "2026-01-01T00:00:00Z",
  },
  {
    id: "partner-janki-jewellers",
    name: "Janki Jewellers",
    category: "Regional Showroom",
    city: "Mairwa Bazar, Mairwa, Bihar",
    description: "Mairwa partner",
    email: "mairwa@test.com",
    featured: true,
    active: true,
    createdAt: "2026-01-01T00:00:00Z",
  },
];

describe("partner-routing regional order assignment", () => {
  it("routes Delhi NCR orders to Basu Jewellers", () => {
    const m = matchPartnerFromList(samplePartners, { city: "Noida", state: "Uttar Pradesh (09)", pincode: "201301" });
    expect(m?.partnerId).toBe("partner-basu-jewellers");
    expect(m?.partnerEmail).toBe("delhi@test.com");
  });

  it("routes Siwan orders to Nari Jewellers", () => {
    const m = matchPartnerFromList(samplePartners, { city: "Siwan", state: "Bihar (10)", pincode: "841226" });
    expect(m?.partnerId).toBe("partner-nari-jewellers");
  });

  it("routes Chhapra orders to Poonam Jewellers", () => {
    const m = matchPartnerFromList(samplePartners, { city: "Chhapra", state: "Bihar (10)", pincode: "841301" });
    expect(m?.partnerId).toBe("partner-poonam-jewellers");
  });

  it("routes Mairwa orders to Janki Jewellers", () => {
    const m = matchPartnerFromList(samplePartners, { city: "Mairwa", state: "Bihar (10)", pincode: "841239" });
    expect(m?.partnerId).toBe("partner-janki-jewellers");
  });

  it("marks fallbackToAdmin true when matched partner has no direct email", () => {
    const partnersWithoutEmail: Partner[] = [
      {
        id: "partner-noemail",
        name: "No Email Jewellers",
        category: "Regional Showroom",
        city: "Delhi",
        description: "Delhi partner without email",
        email: undefined,
        featured: false,
        active: true,
        createdAt: "2026-01-01T00:00:00Z",
      },
    ];
    const m = matchPartnerFromList(partnersWithoutEmail, { city: "Delhi", state: "Delhi (07)", pincode: "110001" });
    expect(m?.fallbackToAdmin).toBe(true);
    expect(m?.partnerEmail).toBe("");
    expect(m?.matchReason).toContain("no direct partner email");
  });
});
