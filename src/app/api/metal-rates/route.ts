import { NextResponse } from "next/server"

const GOLD_API_BASE_URL = "https://api.gold-api.com"
const SNAPDATA_URL = "https://snapdata.dev"

// ============================================================
// FETCH REAL IBJA BENCHMARK RATES FROM SNAPDATA.DEV
// Free, no API key required
// Gold: INR per gram, Silver: INR per kilogram
// ============================================================

interface IBJAGoldObservation {
  date: string
  instrument: string
  instrument_id: string
  value: number
  status: string
  is_trading_day: boolean
  source: string
}

async function fetchIBJAGoldRates(): Promise<{ observations: IBJAGoldObservation[]; generated_at: string } | null> {
  try {
    const res = await fetch(`${SNAPDATA_URL}/api/v1/gold/in/latest.json`, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) return null
    const data = await res.json()
    return { observations: data.observations, generated_at: data.generated_at }
  } catch {
    return null
  }
}

// Fetch IBJA silver rates separately (returned in INR per kg)
async function fetchIBJASilverRates(): Promise<{ observations: IBJAGoldObservation[]; generated_at: string } | null> {
  try {
    const res = await fetch(`${SNAPDATA_URL}/api/v1/silver/in/latest.json`, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) return null
    const data = await res.json()
    return { observations: data.observations, generated_at: data.generated_at }
  } catch {
    return null
  }
}

// Normalize grams→kg for silver observation if needed
function normalizeSilverValueFromKg(valueInKg: number): number {
  // snapdata.dev silver comes in INR per kg; convert to per gram
  return Math.round((valueInKg / 1000) * 100) / 100
}

// ============================================================
// GET IBJA GOLD RATE FOR PURITY
// ============================================================

function getIBJAGoldRateForPurity(observations: IBJAGoldObservation[], purity: "24K" | "22K" | "18K"): number | null {
  const instrumentMap: Record<string, string> = {
    "24K": "XAU.24K",
    "22K": "XAU.22K",
    "18K": "XAU.18K",
  }
  const obs = observations.find(o => o.instrument === instrumentMap[purity])
  return obs?.value ?? null
}

// ============================================================
// FETCH INTERNATIONAL METAL PRICES FROM Gold-API.com
// ============================================================

async function fetchMetalPrice(symbol: string): Promise<{ price: number | null; timestamp: string | null }> {
  try {
    const res = await fetch(`${GOLD_API_BASE_URL}/price/${symbol}/INR`, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    })
    if (!res.ok) return { price: null, timestamp: null }
    const data = await res.json()
    return { price: data.price ?? null, timestamp: data.timestamp ?? new Date().toISOString() }
  } catch {
    return { price: null, timestamp: null }
  }
}

// ============================================================
// CALCULATE Pt950 FROM Pt999 (95% purity multiplier)
// ============================================================

function calculatePt950Rate(pt999RatePerGram: number): {
  valuePerGram: number
  valuePer10Gram: number
  valuePer100Gram: number
} {
  const purityMultiplier = 95 / 100
  const ratePerGram = Math.round(pt999RatePerGram * purityMultiplier * 100) / 100
  return {
    valuePerGram: ratePerGram,
    valuePer10Gram: Math.round(ratePerGram * 10 * 100) / 100,
    valuePer100Gram: Math.round(ratePerGram * 100 * 100) / 100,
  }
}

// ============================================================
// CALCULATE purity rates from 24K base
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
// API ROUTE HANDLER
// ============================================================

export async function GET() {
  try {
    // Fetch IBJA gold, IBJA silver, and international spot rates in parallel
    const metals = ["XAU", "XAG", "XPT", "XPD"] as const
    const [ibjaData, silverData, ...results] = await Promise.all([
      fetchIBJAGoldRates(),
      fetchIBJASilverRates(),
      ...metals.map(sym => fetchMetalPrice(sym)),
    ])

    const internationalRates = results.map((result, idx) => {
      const symbol = metals[idx]
      const metalNames: Record<string, string> = {
        XAU: "Gold", XAG: "Silver", XPT: "Platinum", XPD: "Palladium"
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

      const pricePerGram = Math.round((price / 31.1034768) * 100) / 100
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

    const now = new Date()
    const isTradingDay = now.getDay() > 0 && now.getDay() < 6 && now.getHours() < 20
    const dateStr = now.toISOString().split("T")[0]
    const timestamp = now.toISOString()
    const ibjaSource = "IBJA official daily benchmark (via snapdata.dev)"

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

    // Gold purities from IBJA wholesale benchmark (real data from snapdata.dev)
    // 24K, 22K, 18K from API; 14K derived from 24K × 14/24
    const gold24k = getIBJAGoldRateForPurity(ibjaData?.observations ?? [], "24K")
    const gold22k = getIBJAGoldRateForPurity(ibjaData?.observations ?? [], "22K")
    const gold18k = getIBJAGoldRateForPurity(ibjaData?.observations ?? [], "18K")
    const gold14k = gold24k ? Math.round((gold24k * 14) / 24 * 100) / 100 : null

    const goldPurities = [
      { purity: "24K", value: gold24k, instrument_id: "XAU.24K.INR.G" },
      { purity: "22K", value: gold22k, instrument_id: "XAU.22K.INR.G" },
      { purity: "18K", value: gold18k, instrument_id: "XAU.18K.INR.G" },
      { purity: "14K", value: gold14k, instrument_id: "XAU.14K.INR.G" },
    ]

    for (const gp of goldPurities) {
      indianRates.push({
        purity: gp.purity,
        instrument_id: gp.instrument_id,
        value: gp.value,
        original_value: gp.value,
        original_unit: "per gram",
        status: gp.value === null ? "MISSING" : isTradingDay ? "PROVISIONAL" : "FINAL",
        is_trading_day: gp.value !== null && isTradingDay,
        date: ibjaData?.generated_at ? new Date(ibjaData.generated_at).toISOString().split("T")[0] : dateStr,
        am_pm: "AM",
        source: ibjaSource,
        timestamp: ibjaData?.generated_at ?? timestamp,
        currency: "INR",
        unit: "per gram",
      })
    }

    // Silver 999 from IBJA wholesale benchmark (real data from snapdata.dev)
    // snapdata.dev returns silver in INR per kg; normalize to per gram
    const silverObs = silverData?.observations?.find(o => o.instrument === "XAG")
    const silverValuePerGram = silverObs?.value != null
      ? normalizeSilverValueFromKg(silverObs.value)
      : null

    indianRates.push({
      purity: "Silver 999 (IBJA Wholesale)",
      instrument_id: "XAG.999.INR.G",
      value: silverValuePerGram,
      original_value: silverValuePerGram,
      original_unit: "per gram",
      status: silverValuePerGram !== null ? (isTradingDay ? "PROVISIONAL" : "FINAL") : "MISSING",
      is_trading_day: silverValuePerGram !== null ? isTradingDay : false,
      date: silverData?.generated_at ? new Date(silverData.generated_at).toISOString().split("T")[0] : dateStr,
      am_pm: null,
      source: ibjaSource,
      timestamp: silverData?.generated_at ?? timestamp,
      currency: "INR",
      unit: "per gram",
    })

    // Indicative platinum prices use a 5% premium over international spot.
    const spot = internationalRates.find(rate => rate.symbol === "XPT")
    const spotPrice = spot?.pricePerGramInr
    const pt999 = spotPrice && spotPrice > 0 ? Math.round(spotPrice * 1.05 * 100) / 100 : null
    const pt950 = pt999 === null ? null : calculatePt950Rate(pt999).valuePerGram

    for (const estimate of [
      { purity: "Pt999 (Estimate)", instrument_id: "XPT.999.INR.G", value: pt999, source: "Gold-API.com XPT spot per gram + 5% assumed premium" },
      { purity: "Pt950 (Estimate)", instrument_id: "XPT.950.INR.G.RETAIL", value: pt950, source: "95% of estimated Pt999 (Gold-API.com XPT spot + 5%)" },
    ]) {
      indianRates.push({
        ...estimate,
        original_value: spotPrice ?? null,
        original_unit: "per gram",
        status: estimate.value === null ? "MISSING" : "ESTIMATED",
        is_trading_day: false,
        date: typeof spot?.lastUpdated === "string" ? spot.lastUpdated.split("T")[0] : dateStr,
        am_pm: null,
        timestamp: spot?.lastUpdated ?? timestamp,
        currency: "INR",
        unit: "per gram",
      })
    }

    return NextResponse.json({
      indianRates,
      internationalRates,
      lastUpdated: timestamp,
      indianStatus: isTradingDay ? "PROVISIONAL" : "FINAL",
      provider: "IBJA benchmark (Gold & Silver via snapdata.dev) + Platinum estimates using Gold-API.com spot + 5%",
    })
  } catch {
    return NextResponse.json({ error: "Failed to fetch metal rates" }, { status: 500 })
  }
}

export async function HEAD() {
  return new NextResponse(null, { status: 200 })
}