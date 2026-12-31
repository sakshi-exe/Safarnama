import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { handlePreflight, jsonResponse } from "../_shared/cors.ts";
import { checkIpRateLimit } from "../_shared/auth.ts";

interface CachedWeather {
  expiresAt: number;
  payload: unknown;
}

const CACHE_TTL_MS = 15 * 60 * 1000;
const FETCH_TIMEOUT_MS = 6_000;
const CACHE_HEADERS = { "Cache-Control": "public, max-age=600" };
const weatherCache = new Map<string, CachedWeather>();

const WMO_LABELS: Record<number, string> = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Foggy",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  71: "Light snow",
  73: "Moderate snow",
  75: "Heavy snow",
  80: "Rain showers",
  81: "Moderate showers",
  82: "Violent showers",
  95: "Thunderstorm",
};

function buildTravelAdvice(tempC: number, code: number): string {
  if ([61, 63, 65, 80, 81, 82, 95].includes(code)) {
    return "Carry a compact waterproof shell and prioritize covered galleries or cafés during showers.";
  }
  if (tempC >= 30) {
    return "Plan outdoor walks early in the morning or after 5 PM, pack breathable linen, and stay hydrated.";
  }
  if (tempC <= 14) {
    return "Layer with a warm outer coat and plan indoor stops around sunset as temperatures dip.";
  }
  return "Comfortable sightseeing weather—ideal for walking tours and outdoor viewpoints.";
}

async function fetchWithTimeout(url: string, timeoutMs = FETCH_TIMEOUT_MS): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return await fetch(url, { signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (!checkIpRateLimit(req, 40)) {
    return jsonResponse(req, { error: "Rate limit exceeded. Please wait a minute." }, 429);
  }

  try {
    const url = new URL(req.url);
    let destination = url.searchParams.get("destination") || "";
    let rawLat = url.searchParams.get("lat");
    let rawLon = url.searchParams.get("lon");

    if (req.method === "POST") {
      const body = await req.json().catch(() => ({}));
      destination = body.destination || destination;
      if (body.lat !== undefined && body.lat !== null) rawLat = String(body.lat);
      if (body.lon !== undefined && body.lon !== null) rawLon = String(body.lon);
    }

    const hasExplicitCoords = rawLat !== null || rawLon !== null;
    let resolvedLat = rawLat !== null ? Number(rawLat) : NaN;
    let resolvedLon = rawLon !== null ? Number(rawLon) : NaN;

    if (hasExplicitCoords) {
      const validLat = Number.isFinite(resolvedLat) && resolvedLat >= -90 && resolvedLat <= 90;
      const validLon = Number.isFinite(resolvedLon) && resolvedLon >= -180 && resolvedLon <= 180;
      if (!validLat || !validLon) {
        return jsonResponse(
          req,
          { available: false, error: "Invalid latitude/longitude coordinates." },
          400
        );
      }
    }

    const cacheKey = `${destination.toLowerCase().trim()}|${rawLat || ""}|${rawLon || ""}`;
    const cached = weatherCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      return jsonResponse(
        req,
        { ...(cached.payload as Record<string, unknown>), cached: true },
        200,
        CACHE_HEADERS
      );
    }

    let cityName = destination.trim() || "Selected Destination";
    let countryName = "";

    if ((Number.isNaN(resolvedLat) || Number.isNaN(resolvedLon)) && destination.trim()) {
      const geoRes = await fetchWithTimeout(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination.trim())}&count=1&language=en&format=json`
      );
      if (geoRes.ok) {
        const geoJson = await geoRes.json();
        const top = geoJson?.results?.[0];
        if (top) {
          resolvedLat = top.latitude;
          resolvedLon = top.longitude;
          cityName = top.name || cityName;
          countryName = top.country || "";
        }
      }
    }

    if (Number.isNaN(resolvedLat) || Number.isNaN(resolvedLon)) {
      return jsonResponse(
        req,
        {
          available: false,
          source: "unavailable",
          error: "Could not resolve coordinates for live Open-Meteo weather.",
        },
        404
      );
    }

    const forecastUrl =
      `https://api.open-meteo.com/v1/forecast?latitude=${resolvedLat}&longitude=${resolvedLon}` +
      `&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m` +
      `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max` +
      `&timezone=auto&forecast_days=5`;

    const wxRes = await fetchWithTimeout(forecastUrl);
    if (!wxRes.ok) {
      return jsonResponse(
        req,
        { available: false, source: "unavailable", error: "Open-Meteo upstream unavailable." },
        502
      );
    }

    const wx = await wxRes.json();
    const cur = wx.current || {};
    const code = Number(cur.weather_code ?? 0);
    const tempC = Math.round(Number(cur.temperature_2m ?? 22));

    const daily = (wx.daily?.time || []).map((date: string, idx: number) => ({
      date,
      condition: WMO_LABELS[Number(wx.daily?.weather_code?.[idx] ?? 0)] || "Clear",
      tempMaxC: Math.round(Number(wx.daily?.temperature_2m_max?.[idx] ?? tempC)),
      tempMinC: Math.round(Number(wx.daily?.temperature_2m_min?.[idx] ?? tempC - 4)),
      precipChance: Number(wx.daily?.precipitation_probability_max?.[idx] ?? 0),
    }));

    const payload = {
      available: true,
      source: "Open-Meteo",
      observedAt: cur.time || new Date().toISOString(),
      city: cityName,
      country: countryName,
      lat: resolvedLat,
      lon: resolvedLon,
      tempC,
      feelsLikeC: Math.round(Number(cur.apparent_temperature ?? tempC)),
      humidity: Number(cur.relative_humidity_2m ?? 55),
      windKph: Math.round(Number(cur.wind_speed_10m ?? 10)),
      condition: WMO_LABELS[code] || "Clear",
      recommendation: buildTravelAdvice(tempC, code),
      dailyForecast: daily,
      cached: false,
    };

    weatherCache.set(cacheKey, {
      expiresAt: Date.now() + CACHE_TTL_MS,
      payload,
    });

    return jsonResponse(req, payload, 200, CACHE_HEADERS);
  } catch (err) {
    return jsonResponse(
      req,
      {
        available: false,
        source: "unavailable",
        error: err instanceof Error ? err.message : "Weather lookup failed",
      },
      500
    );
  }
});
