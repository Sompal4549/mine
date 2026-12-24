/** @jest-environment node */
import { GET } from "./route";

afterEach(() => jest.restoreAllMocks());

it("identifies spot-derived platinum estimates and discloses the premium", async () => {
  jest.spyOn(global, "fetch").mockImplementation(async url =>
    Response.json(String(url).includes("/XPT/") ? { price: 31103.4768 } : { observations: [] })
  );
  const { indianRates } = await (await GET()).json();
  expect(indianRates).toEqual(expect.arrayContaining([
    expect.objectContaining({ purity: "Pt999 (Estimate)", value: 1050, status: "ESTIMATED", source: expect.stringContaining("5%") }),
    expect.objectContaining({ purity: "Pt950 (Estimate)", value: 997.5, status: "ESTIMATED" }),
  ]));
});

it("does not invent prices when the spot feed fails", async () => {
  jest.spyOn(global, "fetch").mockRejectedValue(new Error("Offline"));
  const { indianRates } = await (await GET()).json();
  expect(indianRates).toEqual(expect.arrayContaining([
    expect.objectContaining({ purity: "Pt999 (Estimate)", value: null, status: "MISSING" }),
    expect.objectContaining({ purity: "Pt950 (Estimate)", value: null, status: "MISSING" }),
  ]));
});
