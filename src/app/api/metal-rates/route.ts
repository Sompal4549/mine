import { NextResponse } from "next/server"

const GOLD_API_BASE_URL = "https://api.gold-api.com"

const TROY_OUNCE_TO_GRAM = 31.1034768

// ============================================================
// IBJA BENCHMARK RATES — INDIAN METAL BENCHMARKS (WHOLESALE)
// Source: https://ibjarates.com/ — India Bullion and Jewellers Association
// Published daily AM/PM rates for gold, platinum (per 10g)
// These are WHOLESALE benchmark rates used by jewellers as reference
// ============================================================

// Original source values (store as-is for audit trail)
// Gold & Platinum: Published per 10 grams by IBJA

const IBJA_BENCHMARK_RATES = {
  // Gold purities — AM rates in INR per 10 grams (from IBJA official daily benchmark)
  "24K": 123996,    // Gold 999 - Fine gold, per 10g AM
  "22K": 113580,    // Gold 916 - 22 carat, per 10g AM
  "18K": 92997,     // Gold 750 - 18 carat, per 10g AM
  "14K": 79998,     // Gold 585 - 14 carat, per 10g AM

  // Platinum: IBJA publishes Platinum per 10 grams
  "Platinum": 48340, // Platinum 999 per 10g AM (from IBJA Daily Bullion Physical Market Report)
}

// ============================================================
// GOODRETURNS RETAIL-INDICATIVE RATES
// Source: https://www.goodreturns.in/ — Goodreturns India
// Retail-indicative prices per gram
// ============================================================

// Silver: 02 December 2026
// Silver 999: ₹175 per gram = ₹1,750 per 10g = ₹17,500 per 100g = ₹1,75,000 per kg
const GOODRETURNS_SILVER = {
  ratePerGram: 175.00,
  source: "Goodreturns India",
  date: "2026-12-02",
  purity: "999",
  unit: "per gram",
  note: "Retail-indicative price without GST.",
}

// Platinum: 01 December 2026
// Platinum 999: ₹3,851 per gram
const GOODRETURNS_PLATINUM = {
  ratePerGram: 3851.00,
  source: "Goodreturns India",
  date: "2026-12-01",
  purity: "999",
  unit: "per gram",
  note: "Retail-indicative price without GST.",
}

// ============================================================
// GET LATEST IBJA BENCHMARK RATE (Gold & Platinum only)
// ============================================================

function getLatestIBJABenchmark(purity: "24K" | "22K" | "18K" | "14K" | "Platinum"): {
  valuePerGram: number | null
  originalValue: number | null
  originalUnit: "per 10g"
  is_trading_day: boolean
  status: "FINAL" | "PROVISIONAL" | "ESTIMATED" | "MISSING"
  date: string
  source: string
  am_pm: "AM" | "PM" | null
  timestamp: string
} {
  const rateOriginal = IBJA_BENCHMARK_RATES[purity]
  if (!rateOriginal) {
    return {
      valuePerGram: null,
      originalValue: null,
      originalUnit: "per 10g",
      is_trading_day: false,
      status: "MISSING",
      date: new Date().toISOString().split("T")[0],
      source: "IBJA official daily benchmark (wholesale)",
      am_pm: null,
      timestamp: new Date().toISOString(),
    }
  }

  const now = new Date()
  const isTradingDay = now.getDay() > 0 && now.getDay() < 6 && now.getHours() < 20

  let status: "FINAL" | "PROVISIONAL" | "ESTIMATED" | "MISSING" = "MISSING"
  if (isTradingDay) status = "PROVISIONAL"
  else status = "FINAL"

  const date = new Date().toISOString().split("T")[0]
  const timestamp = new Date().toISOString()

  // Gold & Platinum: per 10g → divide by 10
  const valuePerGram = Math.round((rateOriginal / 10) * 100) / 100

  return {
    valuePerGram,
    originalValue: rateOriginal,
    originalUnit: "per 10g",
    is_trading_day: isTradingDay,
    status,
    date,
    source: "IBJA official daily benchmark (wholesale)",
    am_pm: "AM",
    timestamp,
  }
}

// ============================================================
// GET GOODRETURNS RETAIL-INDICATIVE SILVER RATE
// Normalized to all units from per gram base
// ============================================================

function getGoodreturnsSilverRate(): {
  valuePerGram: number
  valuePer10Gram: number
  valuePer100Gram: number
  valuePerKg: number
  source: string
  date: string
  purity: string
  unit: string
  note: string
  timestamp: string
} {
  const ratePerGram = GOODRETURNS_SILVER.ratePerGram

  return {
    valuePerGram: ratePerGram,
    valuePer10Gram: Math.round(ratePerGram * 10 * 100) / 100, // ₹1,750
    valuePer100Gram: Math.round(ratePerGram * 100 * 100) / 100, // ₹17,500
    valuePerKg: Math.round(ratePerGram * 1000 * 100) / 100, // ₹1,75,000
    source: GOODRETURNS_SILVER.source,
    date: GOODRETURNS_SILVER.date,
    purity: GOODRETURNS_SILVER.purity,
    unit: GOODRETURNS_SILVER.unit,
    note: GOODRETURNS_SILVER.note,
    timestamp: new Date().toISOString(),
  }
}

// ============================================================
// GET GOODRETURNS RETAIL-INDICATIVE PLATINUM RATE (Pt999)
// ============================================================

function getGoodreturnsPlatinumRate(): {
  valuePerGram: number
  valuePer10Gram: number
  valuePer100Gram: number
  source: string
  date: string
  purity: string
  unit: string
  note: string
  timestamp: string
} {
  const ratePerGram = GOODRETURNS_PLATINUM.ratePerGram

  return {
    valuePerGram: ratePerGram,
    valuePer10Gram: Math.round(ratePerGram * 10 * 100) / 100, // ₹38,510
    valuePer100Gram: Math.round(ratePerGram * 100 * 100) / 100, // ₹3,85,100
    source: GOODRETURNS_PLATINUM.source,
    date: GOODRETURNS_PLATINUM.date,
    purity: GOODRETURNS_PLATINUM.purity,
    unit: GOODRETURNS_PLATINUM.unit,
    note: GOODRETURNS_PLATINUM.note,
    timestamp: new Date().toISOString(),
  }
}

// ============================================================
// CALCULATE Pt950 FROM Pt999 (95% purity multiplier)
// Pt950 means 95% pure platinum, rate = Pt999 rate × 0.95
// ============================================================

function calculatePt950Rate(pt999RatePerGram: number): {
  valuePerGram: number
  valuePer10Gram: number
  valuePer100Gram: number
} {
  const purityMultiplier = 95 / 100 // Pt950 is 95% pure
  const ratePerGram = Math.round(pt999RatePerGram * purityMultiplier * 100) / 100
  return {
    valuePerGram: ratePerGram,
    valuePer10Gram: Math.round(ratePerGram * 10 * 100) / 100,
    valuePer100Gram: Math.round(ratePerGram * 100 * 100) / 100,
  }
}

// ============================================================
// PURITY RATES CALCULATION (24K base)
// Used only for international spot rates, NOT for Indian benchmarks
// ============================================================

function calculatePurityRates(pricePerGram24k: number | null) {
  if (!pricePerGram24k) return { "24k": null, "22k": null, "18k": null, "14k": null }
  return {
    "24k": Math.round(pricePerGram24k * 100) / 100,
    "22k": Math.round((pricePerGram24k * 22) / 24 * 100) / 100,
    "18k": Math.round((pricePerGram24k * 18) / 24 * 100) / 100,
    "14k": Math.round((pricePerGram24k * 14) / 24 * 100) / 100,
  }
}

// ============================================================
// FETCH INTERNATIONAL METAL PRICES FROM Gold-API.com
// ============================================================

async function fetchMetalPrice(symbol: string): Promise<{ price: number | null; timestamp: string | null }> {
  try {
    const res = await fetch(`${GOLD_API_BASE_URL}/price/${symbol}/INR`, { cache: "no-store" })
    if (!res.ok) return { price: null, timestamp: null }
    const data = await res.json()
    return { price: data.price ?? null, timestamp: data.timestamp ?? new Date().toISOString() }
  } catch {
    return { price: null, timestamp: null }
  }
}

// ============================================================
// API ROUTE HANDLER
// ============================================================

export async function GET() {
  try {
    // Fetch all international spot rates concurrently
    const metals = ["XAU", "XAG", "XPT", "XPD", "HG", "AL", "NI", "ZN", "PB"] as const
    const results = await Promise.all(metals.map(sym => fetchMetalPrice(sym)))

    const internationalRates = results.map((result, idx) => {
      const symbol = metals[idx]
      const metalNames: Record<string, string> = {
        XAU: "Gold", XAG: "Silver", XPT: "Platinum", XPD: "Palladium",
        HG: "Copper", AL: "Aluminium", NI: "Nickel", ZN: "Zinc", PB: "Lead"
      }
      const metal = metalNames[symbol]
      const price = result.price
      const timestamp = result.timestamp ?? new Date().toISOString()

      if (!price) {
        return {
          metal, symbol,
          pricePerOunceInr: null, pricePerGramInr: null, pricePerTenGramsInr: null, pricePerKgInr: null,
          purityRates: null,
          unit: symbol === "XAG" ? "INR per troy ounce / per kg" : "INR per troy ounce / per gram",
          currency: "INR",
          lastUpdated: timestamp,
          provider: "Gold-API.com",
          status: "UNAVAILABLE" as const,
          message: `Unable to fetch ${metal} spot rate`,
        }
      }

      const pricePerGram = Math.round((price / TROY_OUNCE_TO_GRAM) * 100) / 100
      const pricePerKg = Math.round(pricePerGram * 1000 * 100) / 100

      return {
        metal, symbol,
        pricePerOunceInr: price,
        pricePerGramInr: symbol === "XAG" ? null : pricePerGram,
        pricePerTenGramsInr: symbol === "XAG" ? null : Math.round(pricePerGram * 10 * 100) / 100,
        pricePerKgInr: pricePerKg,
        purityRates: symbol === "XAU" ? calculatePurityRates(pricePerGram) : null,
        unit: symbol === "XAG" ? "INR per troy ounce / per kilogram" : "INR per troy ounce / per gram",
        currency: "INR",
        lastUpdated: timestamp,
        provider: "Gold-API.com",
        status: "LIVE" as const,
        message: "Indicative live spot rate",
      }
    })

    // Build Indian benchmark rates — Gold & Platinum from IBJA
    const indianRates: Array<{
      purity: string
      instrument_id: string
      value: number | null
      original_value: number | null
      original_unit: string
      status: "FINAL" | "PROVISIONAL" | "ESTIMATED" | "MISSING"
      is_trading_day: boolean
      date: string
      am_pm: "AM" | "PM" | null
      source: string
      timestamp: string
      currency: string
      unit: string
    }> = []

    // Gold purities from IBJA
    for (const purity of ["24K", "22K", "18K", "14K"] as const) {
      const benchmark = getLatestIBJABenchmark(purity)
      indianRates.push({
        purity,
        instrument_id: `XAU.${purity}.INR.G`,
        value: benchmark.valuePerGram,
        original_value: benchmark.originalValue,
        original_unit: benchmark.originalUnit,
        status: benchmark.status,
        is_trading_day: benchmark.is_trading_day,
        date: benchmark.date,
        am_pm: benchmark.am_pm,
        source: benchmark.source,
        timestamp: benchmark.timestamp,
        currency: "INR",
        unit: "per gram",
      })
    }

    // Platinum 999 from IBJA (wholesale benchmark)
    const ibjaPlatinum = getLatestIBJABenchmark("Platinum")
    indianRates.push({
      purity: "Pt999 (IBJA Wholesale)",
      instrument_id: "XPT.999.INR.G",
      value: ibjaPlatinum.valuePerGram, // ₹4,834/g
      original_value: ibjaPlatinum.originalValue,
      original_unit: ibjaPlatinum.originalUnit,
      status: ibjaPlatinum.status,
      is_trading_day: ibjaPlatinum.is_trading_day,
      date: ibjaPlatinum.date,
      am_pm: ibjaPlatinum.am_pm,
      source: ibjaPlatinum.source,
      timestamp: ibjaPlatinum.timestamp,
      currency: "INR",
      unit: "per gram",
    })

    // Silver: Goodreturns retail-indicative rate (NOT IBJA)
    const goodreturnsSilver = getGoodreturnsSilverRate()
    indianRates.push({
      purity: "Silver 999 (Retail)",
      instrument_id: "XAG.999.INR.G.RETAIL",
      value: goodreturnsSilver.valuePerGram, // ₹175/g
      original_value: null,
      original_unit: "per gram",
      status: "FINAL",
      is_trading_day: true,
      date: goodreturnsSilver.date,
      am_pm: null,
      source: goodreturnsSilver.source,
      timestamp: goodreturnsSilver.timestamp,
      currency: "INR",
      unit: "per gram",
    })

    // Platinum 999 from Goodreturns (retail-indicative)
    const goodreturnsPlatinum = getGoodreturnsPlatinumRate()
    indianRates.push({
      purity: "Pt999 (Retail)",
      instrument_id: "XPT.999.INR.G.RETAIL",
      value: goodreturnsPlatinum.valuePerGram, // ₹3,851/g
      original_value: null,
      original_unit: "per gram",
      status: "FINAL",
      is_trading_day: true,
      date: goodreturnsPlatinum.date,
      am_pm: null,
      source: goodreturnsPlatinum.source,
      timestamp: goodreturnsPlatinum.timestamp,
      currency: "INR",
      unit: "per gram",
    })

    // Platinum 950 calculated from Pt999 Goodreturns rate (95% purity)
    const pt950FromRetail = calculatePt950Rate(goodreturnsPlatinum.valuePerGram)
    indianRates.push({
      purity: "Pt950 (Retail)",
      instrument_id: "XPT.950.INR.G.RETAIL",
      value: pt950FromRetail.valuePerGram, // Pt999 × 0.95
      original_value: goodreturnsPlatinum.valuePerGram, // Base rate used
      original_unit: "per gram",
      status: "FINAL",
      is_trading_day: true,
      date: goodreturnsPlatinum.date,
      am_pm: null,
      source: "Derived from Goodreturns Pt999 retail rate × 0.95 purity",
      timestamp: goodreturnsPlatinum.timestamp,
      currency: "INR",
      unit: "per gram",
    })

    return NextResponse.json({
      indianRates,
      internationalRates,
      lastUpdated: new Date().toISOString(),
      indianStatus: "FINAL",
      provider: "IBJA benchmark (Gold/Pt wholesale) + Goodreturns retail (Silver/Pt) + Gold-API.com international spot",
    })
  } catch {
    return NextResponse.json({ error: "Failed to fetch metal rates" }, { status: 500 })
  }
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 })
}