import { DESTINATIONS, findDestinationByName } from "../data/destinations.js";
import {
  getEdgeFunctionUrl,
  getPublishableKey,
  isSupabaseConfigured,
  supabase,
} from "../lib/supabaseClient.js";

export const CURRENCY_RATES = {
  INR: { symbol: "₹", rate: 83.5, label: "INR (₹)" },
  USD: { symbol: "$", rate: 1, label: "USD ($)" },
  EUR: { symbol: "€", rate: 0.92, label: "EUR (€)" },
  GBP: { symbol: "£", rate: 0.79, label: "GBP (£)" },
};

export function formatCurrency(usdAmount, currency = "INR") {
  const cfg = CURRENCY_RATES[currency] || CURRENCY_RATES.INR;
  const val = Math.round((Number(usdAmount) || 0) * cfg.rate);
  return `${cfg.symbol}${val.toLocaleString("en-IN")}`;
}

async function getAuthHeaders() {
  const headers = {
    "Content-Type": "application/json",
  };
  const pubKey = getPublishableKey();
  if (pubKey) headers.apikey = pubKey;

  if (supabase) {
    const { data } = await supabase.auth.getSession();
    const token = data?.session?.access_token;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    } else if (pubKey) {
      headers.Authorization = `Bearer ${pubKey}`;
    }
  }
  return headers;
}

const WMO_LABELS = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  51: "Light drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  71: "Light snow",
  80: "Rain showers",
  95: "Thunderstorm",
};

/**
 * Fetches live weather & 5-day forecast via Supabase `weather` Edge Function (Open-Meteo cached),
 * falling back directly to keyless Open-Meteo API if Edge Function isn't configured yet.
 * Never presents fallback placeholders as live observations.
 */
export async function fetchLiveWeather(destination, fallbackCoords = null) {
  const query = (destination || "").trim();

  if (isSupabaseConfigured) {
    try {
      const fnUrl = getEdgeFunctionUrl("weather");
      const headers = await getAuthHeaders();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 7000);
      const res = await fetch(fnUrl, {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          destination: query,
          lat: fallbackCoords?.[0],
          lon: fallbackCoords?.[1],
        }),
      });
      clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        if (data?.available) return data;
      }
    } catch {
      // Fall through to direct Open-Meteo call
    }
  }

  try {
    let lat = fallbackCoords?.[0];
    let lon = fallbackCoords?.[1];
    let city = query || "Destination";
    let country = "";

    if ((lat === undefined || lon === undefined) && query) {
      const geoRes = await fetch(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=1&language=en&format=json`
      );
      if (geoRes.ok) {
        const geo = await geoRes.json();
        if (geo?.results?.[0]) {
          lat = geo.results[0].latitude;
          lon = geo.results[0].longitude;
          city = geo.results[0].name || city;
          country = geo.results[0].country || "";
        }
      }
    }

    if (lat !== undefined && lon !== undefined) {
      const res = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max&timezone=auto&forecast_days=5`
      );
      if (res.ok) {
        const wx = await res.json();
        const cur = wx?.current;
        if (cur) {
          const code = Number(cur.weather_code ?? 0);
          return {
            available: true,
            source: "Open-Meteo",
            observedAt: cur.time || new Date().toISOString(),
            city,
            country,
            lat,
            lon,
            tempC: Math.round(cur.temperature_2m),
            feelsLikeC: Math.round(cur.apparent_temperature ?? cur.temperature_2m),
            condition: WMO_LABELS[code] || "Clear",
            windKph: Math.round(cur.wind_speed_10m ?? 10),
            humidity: Math.round(cur.relative_humidity_2m ?? 55),
            dailyForecast: (wx.daily?.time || []).map((date, idx) => ({
              date,
              condition: WMO_LABELS[Number(wx.daily?.weather_code?.[idx] ?? 0)] || "Clear",
              tempMaxC: Math.round(Number(wx.daily?.temperature_2m_max?.[idx] ?? cur.temperature_2m)),
              tempMinC: Math.round(Number(wx.daily?.temperature_2m_min?.[idx] ?? cur.temperature_2m - 4)),
              precipChance: Number(wx.daily?.precipitation_probability_max?.[idx] ?? 0),
            })),
          };
        }
      }
    }
  } catch {
    // Offline or network restricted
  }

  return {
    available: false,
    source: "Unavailable",
    city: query || "Destination",
    country: "",
    tempC: null,
    condition: "Forecast unavailable offline",
    windKph: null,
    humidity: null,
    lat: fallbackCoords?.[0] ?? 28.6139,
    lon: fallbackCoords?.[1] ?? 77.209,
    dailyForecast: [],
  };
}

/**
 * Generates an itinerary using Supabase `generate-trip` Edge Function (Google Gemini free tier),
 * falling back cleanly to curated local synthesis if Gemini quota is exhausted or offline.
 */
export async function generateTripPlan(params) {
  const {
    destination = "Bali",
    departure = "Mumbai",
    startDate = "",
    endDate = "",
    travellers = 2,
    travelType = "Couple",
    preferences = ["Culture & Heritage", "Nature"],
    budgetTier = "Balanced",
    budgetAmountUSD = 950,
    currency = "INR",
    accommodation = "Boutique Hotel",
    transport = "Local & Private Transfers",
    days: rawDays,
    mood,
  } = params;

  const computedDays = Math.max(
    1,
    Math.min(
      10,
      Number(rawDays) ||
        (startDate && endDate
          ? Math.max(1, Math.round((new Date(endDate) - new Date(startDate)) / 86400000) + 1)
          : 4)
    )
  );

  const matchedDest = findDestinationByName(destination);
  let liveAiData = null;
  let aiNotice = null;

  if (isSupabaseConfigured) {
    try {
      const fnUrl = getEdgeFunctionUrl("generate-trip");
      const headers = await getAuthHeaders();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 22_000);
      const res = await fetch(fnUrl, {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          destination,
          departure,
          startDate,
          endDate,
          days: computedDays,
          travellers,
          travelType,
          preferences,
          mood: mood || preferences[0] || "Discovery",
          budgetTier,
          accommodation,
          transport,
        }),
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => null);
      if (res.ok && data?.usedLiveAI && Array.isArray(data?.itinerary) && data.itinerary.length > 0) {
        liveAiData = data;
      } else if (data?.error) {
        aiNotice = data.error;
      }
    } catch {
      aiNotice = "Live AI service unreachable — showing curated local itinerary.";
    }
  } else {
    aiNotice = "Supabase not configured yet — showing curated local itinerary.";
  }

  const baseCoords =
    liveAiData?.centerCoords || matchedDest?.coords || [28.6139, 77.209];

  const weather = await fetchLiveWeather(destination, baseCoords);

  const itinerary = liveAiData
    ? liveAiData.itinerary
    : synthesizeFallbackDays({
        destination,
        matchedDest,
        daysCount: computedDays,
        baseCoords: [weather.lat ?? baseCoords[0], weather.lon ?? baseCoords[1]],
        preferences,
        budgetTier,
        accommodation,
        travellers,
      });

  const activitiesCostUSD =
    itinerary.reduce(
      (sum, d) =>
        sum +
        (d.activities || []).reduce((aSum, act) => aSum + (Number(act.costUSD) || 0), 0),
      0
    ) * Math.max(1, Number(travellers) || 1);

  const stayPerNightUSD = budgetTier === "Luxury" ? 210 : budgetTier === "Budget" ? 45 : 110;
  const foodPerDayUSD = (budgetTier === "Luxury" ? 65 : budgetTier === "Budget" ? 20 : 38) * Math.max(1, Number(travellers) || 1);
  const transportPerDayUSD = budgetTier === "Luxury" ? 40 : budgetTier === "Budget" ? 12 : 22;

  const computedBreakdown = liveAiData?.budgetBreakdown || {
    stayUSD: Math.round(stayPerNightUSD * computedDays),
    foodUSD: Math.round(foodPerDayUSD * computedDays),
    activitiesUSD: Math.round(activitiesCostUSD),
    localTransportUSD: Math.round(transportPerDayUSD * computedDays),
  };

  const totalCostUSD =
    computedBreakdown.stayUSD +
    computedBreakdown.foodUSD +
    computedBreakdown.activitiesUSD +
    computedBreakdown.localTransportUSD;

  return {
    id: `trip-${Date.now()}`,
    destination: matchedDest?.name || destination,
    country: liveAiData?.country || matchedDest?.country || weather.country || "Curated Destination",
    overview: liveAiData?.overview || matchedDest?.description || "",
    departure,
    startDate,
    endDate,
    daysCount: itinerary.length,
    travellers: Number(travellers) || 2,
    travelType,
    preferences,
    budgetTier,
    budgetAmountUSD: Number(budgetAmountUSD) || totalCostUSD,
    estimatedTotalUSD: totalCostUSD,
    budgetBreakdown: computedBreakdown,
    currency,
    accommodation,
    transport,
    heroImage:
      matchedDest?.image ||
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1400&auto=format&fit=crop",
    gallery: matchedDest?.gallery || [
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1000&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1000&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1506929562872-bb421503ef21?q=80&w=1000&auto=format&fit=crop",
      "https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1000&auto=format&fit=crop",
    ],
    weather,
    highlights: liveAiData?.highlights?.length
      ? liveAiData.highlights
      : matchedDest?.highlights || [
          `Guided morning walk through ${destination}'s historic quarter`,
          `Regional culinary tastings and neighborhood cafés`,
          `Golden-hour scenic viewpoints & artisan markets`,
        ],
    foodSpots: liveAiData?.foodSpots?.length
      ? liveAiData.foodSpots
      : matchedDest?.foodSpots || [
          { name: `${destination} Heritage Kitchen`, cuisine: "Regional Specialties", price: "$$" },
          { name: "The Courtyard Roastery", cuisine: "Artisanal Brunch & Coffee", price: "$" },
        ],
    accommodations: liveAiData?.accommodations?.length
      ? liveAiData.accommodations
      : matchedDest?.accommodations || [
          {
            name: `The Sanctuary ${destination}`,
            tier: accommodation || "Boutique",
            area: "Central Quarter",
            pricePerNight: "est. $150",
          },
        ],
    itinerary,
    status: "upcoming",
    createdAt: new Date().toISOString(),
    usedLiveBackend: Boolean(liveAiData),
    aiModel: liveAiData?.model || null,
    aiNotice,
    quotaRemaining: liveAiData?.quotaRemaining ?? null,
  };
}

function synthesizeFallbackDays({
  destination,
  matchedDest,
  daysCount,
  baseCoords,
  preferences,
  budgetTier,
  accommodation,
  travellers,
}) {
  const pool = matchedDest?.places || [];
  const costFactor = budgetTier === "Luxury" ? 1.8 : budgetTier === "Budget" ? 0.65 : 1;

  const dayThemes = [
    `Arrival & First Impressions of ${destination}`,
    `Cultural Heart & Artisanal Neighborhoods`,
    `Nature Horizons & Scenic Overlooks`,
    `Hidden Gems & Culinary Traditions`,
    `Slow Morning & Unhurried Exploration`,
    `Iconic Landmarks & Farewell Sunset`,
  ];

  const slots = ["Morning", "Afternoon", "Evening"];
  const fallbackTemplates = [
    {
      Morning: `Historic Quarter & Morning Walk in ${destination}`,
      Afternoon: `${destination} Artisan Market & Botanical Gardens`,
      Evening: `Sunset Overlook & Regional Tasting Dinner`,
    },
    {
      Morning: `Scenic Ridge Trail & Sunrise Café`,
      Afternoon: `Heritage Museum & Local Craft Studio`,
      Evening: `Waterfront Promenade & Candlelit Bistro`,
    },
    {
      Morning: `Neighborhood Bakery & Architectural Tour`,
      Afternoon: `Hidden Courtyard & Cultural Sanctuary`,
      Evening: `Night Bazaar & Acoustic Lounge`,
    },
  ];

  return Array.from({ length: daysCount }, (_, idx) => {
    const dayNum = idx + 1;
    const tmpl = fallbackTemplates[idx % fallbackTemplates.length];

    const activities = slots.map((slot, sIdx) => {
      const ref = pool.length ? pool[(idx * 3 + sIdx) % pool.length] : null;
      const offsetLat = (idx - 1) * 0.014 + (sIdx - 1) * 0.008;
      const offsetLng = (idx - 1) * 0.012 + sIdx * 0.009;
      return {
        id: `fb-d${dayNum}-a${sIdx + 1}`,
        timeSlot: slot,
        title: ref ? ref.name : tmpl[slot],
        description:
          ref?.description ||
          `Curated ${preferences[0] || "discovery"} stop in ${destination} paced for ${travellers} traveler${travellers > 1 ? "s" : ""}.`,
        costUSD: Math.round((ref?.costUSD ?? (sIdx === 2 ? 32 : 16)) * costFactor),
        travelTime: ref?.travelTime || `${10 + sIdx * 8} min transfer`,
        category: ref?.category || (sIdx === 0 ? "culture" : sIdx === 1 ? "nature" : "restaurant"),
        coords: ref?.coords || [baseCoords[0] + offsetLat, baseCoords[1] + offsetLng],
      };
    });

    const foodRecs = matchedDest?.foodSpots
      ? [
          matchedDest.foodSpots[idx % matchedDest.foodSpots.length].name,
          matchedDest.foodSpots[(idx + 1) % matchedDest.foodSpots.length].name,
        ]
      : [`${destination} Courtyard Kitchen`, `Old Quarter Café`];

    return {
      day: dayNum,
      title: dayThemes[idx % dayThemes.length],
      activities,
      food: foodRecs,
      stay: matchedDest?.accommodations?.[0]?.name || `${accommodation} in ${destination}`,
      tips:
        idx === 0
          ? `Start early for softer daylight and verify local opening hours locally.`
          : `Arrive 30 minutes before dusk for calm viewpoints.`,
    };
  });
}

/**
 * Calls Supabase `travel-chat` Edge Function (Gemini free tier),
 * falling back cleanly to curated assistant guidance if quota exhausted or offline.
 */
export async function sendConciergeMessage({ message, destination, activeTrip, history }) {
  if (isSupabaseConfigured) {
    try {
      const fnUrl = getEdgeFunctionUrl("travel-chat");
      const headers = await getAuthHeaders();
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 16_000);
      const res = await fetch(fnUrl, {
        method: "POST",
        headers,
        signal: controller.signal,
        body: JSON.stringify({
          message,
          destination,
          activeTrip: activeTrip
            ? {
                dbId: activeTrip.dbId || null,
                destination: activeTrip.destination,
                daysCount: activeTrip.daysCount,
                budgetTier: activeTrip.budgetTier,
                itinerary: activeTrip.itinerary,
              }
            : null,
          history,
        }),
      });
      clearTimeout(timer);
      const data = await res.json().catch(() => null);
      if (res.ok && data?.reply && !data.isFallback) {
        const matched = DESTINATIONS.find((d) =>
          (destination || message).toLowerCase().includes(d.name.toLowerCase())
        );
        return {
          text: data.reply,
          isFallback: false,
          model: data.model || "gemini-2.5-flash",
          quotaRemaining: data.quotaRemaining ?? null,
          suggestedDestination: matched?.name || null,
          highlights: matched?.highlights?.slice(0, 2) || [],
        };
      }

      const fallback = generateAssistantReply(message, destination, activeTrip);
      return {
        ...fallback,
        isFallback: true,
        notice:
          data?.error ||
          "Live Gemini quota temporarily unavailable — showing curated concierge guidance.",
      };
    } catch {
      // Fall through to curated fallback
    }
  }

  const fallback = generateAssistantReply(message, destination, activeTrip);
  return {
    ...fallback,
    isFallback: true,
    notice: "Curated Local Concierge (Demo Mode)",
  };
}

export function generateAssistantReply(prompt, fallbackDest = "", activeTrip = null) {
  const lower = prompt.toLowerCase();
  const destContext = activeTrip?.destination || fallbackDest || "";
  const matched =
    DESTINATIONS.find((d) => lower.includes(d.name.toLowerCase())) ||
    findDestinationByName(destContext);
  const placeName = matched?.name || destContext || "your destination";

  if (lower.includes("budget") || lower.includes("cost") || lower.includes("cheap") || lower.includes("save") || lower.includes("trim") || lower.includes("money")) {
    return {
      text: `To optimize your ${placeName} budget: 1) Book morning entry passes directly rather than bundled tours, 2) Pair one signature dining evening with neighborhood lunch spots (${matched?.foodSpots?.[1]?.name || "local eateries"}), and 3) Cluster stops by area to cut cross-town transit. ${matched ? `Typical ${matched.name} trips average ${matched.estimatedBudget.label}.` : ""}`,
      suggestedDestination: matched?.name || null,
      highlights: matched?.highlights?.slice(0, 2) || ["Smart Route Clustering", "Local Lunch Pairings"],
    };
  }

  if (lower.includes("food") || lower.includes("eat") || lower.includes("restaurant") || lower.includes("dining") || lower.includes("cafe")) {
    const spots = matched?.foodSpots?.map((f) => `${f.name} (${f.cuisine})`).join(", ");
    return {
      text: spots
        ? `For ${placeName}, start with ${spots}. Aim for local markets at midday when kitchens are freshest, and reserve scenic dinner tables 30 minutes before sunset.`
        : `Look for busy neighborhood kitchens away from main transit hubs, try regional morning markets, and save rooftop spots for twilight.`,
      suggestedDestination: matched?.name || null,
      highlights: matched?.foodSpots?.map((f) => f.name).slice(0, 3) || ["Morning Markets", "Regional Kitchens"],
    };
  }

  if (lower.includes("transport") || lower.includes("get around") || lower.includes("train") || lower.includes("cab") || lower.includes("commute") || lower.includes("metro")) {
    return {
      text: `For getting around ${placeName}: group morning and afternoon stops within the same district to stay under 20 minutes per hop. Use local rail/metro for cross-city legs during peak hours, and pre-arrange point-to-point transfers for sunrise or cliffside viewpoints.`,
      suggestedDestination: matched?.name || null,
      highlights: ["District Clustering", "Off-Peak Transfers"],
    };
  }

  if (lower.includes("safe") || lower.includes("safety") || lower.includes("solo") || lower.includes("scam") || lower.includes("health")) {
    return {
      text: `Safety tips for ${placeName}: keep offline copies of your itinerary and stay address, use official transit counters or vetted ride-hailing apps after dusk, carry a refillable filtered bottle, and share your daily route from My Trips with a trusted contact.`,
      suggestedDestination: matched?.name || null,
      highlights: ["Offline Route Copy", "Vetted Evening Transfers"],
    };
  }

  if (lower.includes("modify") || lower.includes("change") || lower.includes("swap") || lower.includes("edit") || lower.includes("relax") || lower.includes("pace")) {
    return {
      text: `To adjust your ${placeName} itinerary pace: open the Itinerary page and click "Customize Stops" (Edit Mode). You can swap a busy afternoon landmark for a café or garden walk, edit timings inline, or add a custom evening spot—your interactive route map updates immediately.`,
      suggestedDestination: matched?.name || null,
      highlights: ["Inline Stop Editing", "Auto-Synced Route Map"],
    };
  }

  if (matched) {
    return {
      text: `${matched.name}, ${matched.country}: ${matched.description} Ideal window: ${matched.bestTime} (est. ${matched.estimatedBudget.label} for ${matched.durationSuggested}). Top places: ${matched.highlights.slice(0, 3).join(", ")}.`,
      suggestedDestination: matched.name,
      highlights: matched.highlights,
    };
  }

  if (lower.includes("beach") || lower.includes("island")) {
    return {
      text: `For sunlit coastlines and unhurried days, consider Bali (lush jungle-to-coast balance, ₹55k–₹85k) or the Maldives (turquoise lagoons and reef snorkeling).`,
      suggestedDestination: "Bali",
      highlights: ["Tegallalang Rice Terraces", "Uluwatu Cliff Sunset"],
    };
  }

  if (lower.includes("mountain") || lower.includes("trek") || lower.includes("snow") || lower.includes("cold")) {
    return {
      text: `For crisp alpine air and dramatic ridges, Manali offers Himalayan valley trails from ₹18k–₹35k, while Interlaken & the Swiss Alps deliver mountain railways and glacial lakes.`,
      suggestedDestination: "Manali",
      highlights: ["Solang Valley Ridge", "Hadimba Cedar Forest"],
    };
  }

  return {
    text: `Ask about places to visit, budget optimization, local food, getting around, safety tips, or modifying your ${placeName} itinerary—I can tailor recommendations right away.`,
    suggestedDestination: matched?.name || null,
    highlights: [],
  };
}
