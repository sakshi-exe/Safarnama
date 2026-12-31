import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { handlePreflight, jsonResponse } from "../_shared/cors.ts";
import { consumeUserAiQuota, requireAuthenticatedUser } from "../_shared/auth.ts";
import { callGeminiJson } from "../_shared/gemini.ts";

interface ActivityItem {
  id: string;
  timeSlot: "Morning" | "Afternoon" | "Evening";
  title: string;
  description: string;
  costUSD: number;
  travelTime: string;
  category: string;
  coords: [number, number];
}

interface DayPlan {
  day: number;
  title: string;
  activities: ActivityItem[];
  food: string[];
  stay: string;
  tips: string;
}

interface GeminiItineraryPayload {
  overview: string;
  country: string;
  centerCoords: [number, number];
  highlights: string[];
  foodSpots: Array<{ name: string; cuisine: string; price: string }>;
  accommodations: Array<{ name: string; tier: string; area: string; pricePerNight: string }>;
  budgetBreakdown: {
    stayUSD: number;
    foodUSD: number;
    activitiesUSD: number;
    localTransportUSD: number;
  };
  itinerary: Array<{
    day: number;
    title: string;
    activities: Array<{
      timeSlot: string;
      title: string;
      description: string;
      estimatedCostUSD: number;
      travelTime: string;
      category: string;
      coords: [number, number];
    }>;
    food: string[];
    stay: string;
    tips: string;
  }>;
}

function sanitizeSlot(slot: string): "Morning" | "Afternoon" | "Evening" {
  const s = (slot || "").toLowerCase();
  if (s.includes("morn")) return "Morning";
  if (s.includes("even") || s.includes("night")) return "Evening";
  return "Afternoon";
}

function isValidCoordPair(c: unknown): c is [number, number] {
  return (
    Array.isArray(c) &&
    c.length === 2 &&
    typeof c[0] === "number" &&
    typeof c[1] === "number" &&
    c[0] >= -90 &&
    c[0] <= 90 &&
    c[1] >= -180 &&
    c[1] <= 180
  );
}

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== "POST") {
    return jsonResponse(req, { error: "Method not allowed" }, 405);
  }

  // Live Gemini generation requires an authenticated user; guests receive curated local fallback in the frontend
  const authCtx = await requireAuthenticatedUser(req);
  if (!authCtx) {
    return jsonResponse(
      req,
      {
        usedLiveAI: false,
        authRequired: true,
        error: "Sign in to generate live Gemini AI itineraries. Showing curated fallback.",
      },
      401
    );
  }

  try {
    const body = await req.json().catch(() => null);

    const destination = String(body?.destination || "").trim();
    if (!destination || destination.length > 100) {
      return jsonResponse(req, { usedLiveAI: false, error: "Valid destination is required." }, 400);
    }

    const days = Math.max(1, Math.min(10, Math.round(Number(body?.days) || 4)));
    const travellers = Math.max(1, Math.min(20, Math.round(Number(body?.travellers) || 2)));
    const departure = String(body?.departure || "Origin City").slice(0, 80);
    const startDate = String(body?.startDate || "").slice(0, 20);
    const endDate = String(body?.endDate || "").slice(0, 20);
    const travelType = String(body?.travelType || "Couple").slice(0, 40);
    const preferences = Array.isArray(body?.preferences)
      ? body.preferences.slice(0, 6).map((p: unknown) => String(p).slice(0, 40))
      : ["Culture & Heritage", "Nature"];
    const mood = String(body?.mood || preferences[0] || "Discovery").slice(0, 40);
    const budgetTier = String(body?.budgetTier || body?.budget || "Balanced").slice(0, 30);
    const accommodation = String(body?.accommodation || "Boutique Hotel").slice(0, 60);
    const transport = String(body?.transport || "Local & Private Transfers").slice(0, 60);

    // Enforce per-user daily quota (8/day) for strict ₹0 cost protection
    const quota = await consumeUserAiQuota(authCtx.adminClient, authCtx.user.id, "itinerary");
    if (quota.error) {
      return jsonResponse(req, { usedLiveAI: false, error: quota.error }, 500);
    }
    if (!quota.allowed) {
      return jsonResponse(
        req,
        {
          usedLiveAI: false,
          quotaExhausted: true,
          quotaRemaining: 0,
          error: `Daily free-tier limit reached (${quota.limit} AI itineraries/day). Curated fallback remains available.`,
        },
        429
      );
    }

    const systemPrompt = `You are Safarnama's travel architect. Return ONLY valid JSON matching the requested schema.
Important rules:
- Use realistic geography and approximate latitude/longitude coordinates for each place.
- Provide rough estimated costs in USD labeled as estimates; NEVER invent real-time flight ticket prices, live hotel availability, or live booking confirmations.
- Keep descriptions concise (1-2 sentences each) and authentic.`;

    const userPrompt = `Create a ${days}-day itinerary for ${destination} for ${travellers} traveler(s) (${travelType}) departing from ${departure}.
Dates: ${startDate || "Flexible"} to ${endDate || "Flexible"}.
Mood & Preferences: ${mood}; ${preferences.join(", ")}.
Budget Tier: ${budgetTier}. Stay Preference: ${accommodation}. Transport Preference: ${transport}.

Return JSON with this exact shape:
{
  "overview": "2-sentence editorial summary",
  "country": "Country name",
  "centerCoords": [lat, lng],
  "highlights": ["3-4 short highlights"],
  "foodSpots": [{"name": "...", "cuisine": "...", "price": "$|$$|$$$"}],
  "accommodations": [{"name": "...", "tier": "...", "area": "...", "pricePerNight": "est. $..."}],
  "budgetBreakdown": {"stayUSD": number, "foodUSD": number, "activitiesUSD": number, "localTransportUSD": number},
  "itinerary": [
    {
      "day": 1,
      "title": "Short day theme",
      "activities": [
        {
          "timeSlot": "Morning|Afternoon|Evening",
          "title": "Place name",
          "description": "Concise 1-2 sentence description",
          "estimatedCostUSD": number,
          "travelTime": "e.g. 15 min drive",
          "category": "culture|nature|restaurant|shopping|adventure|temple|luxury",
          "coords": [lat, lng]
        }
      ],
      "food": ["2 restaurant/dish suggestions"],
      "stay": "Suggested neighborhood or stay",
      "tips": "1 practical local tip"
    }
  ]
}`;

    const ai = await callGeminiJson<GeminiItineraryPayload>(systemPrompt, userPrompt, 3200);
    if (!ai.ok || !ai.data || !Array.isArray(ai.data.itinerary) || ai.data.itinerary.length === 0) {
      return jsonResponse(
        req,
        {
          usedLiveAI: false,
          quotaExhausted: Boolean(ai.quotaExhausted),
          quotaRemaining: quota.remaining,
          error: ai.reason || "AI returned an incomplete response.",
        },
        ai.quotaExhausted ? 429 : 502
      );
    }

    const baseCoords: [number, number] = isValidCoordPair(ai.data.centerCoords)
      ? ai.data.centerCoords
      : [28.6139, 77.209];

    const normalizedItinerary: DayPlan[] = ai.data.itinerary.slice(0, days).map((d, dIdx) => {
      const dayNum = Number(d.day) || dIdx + 1;
      const acts: ActivityItem[] = (Array.isArray(d.activities) ? d.activities : [])
        .slice(0, 4)
        .map((a, aIdx) => ({
          id: `ai-d${dayNum}-a${aIdx + 1}`,
          timeSlot: sanitizeSlot(a.timeSlot),
          title: String(a.title || `Stop ${aIdx + 1}`).slice(0, 100),
          description: String(a.description || "Curated destination stop.").slice(0, 320),
          costUSD: Math.max(0, Math.round(Number(a.estimatedCostUSD) || 0)),
          travelTime: String(a.travelTime || "15 min transfer").slice(0, 60),
          category: String(a.category || "culture").slice(0, 30),
          coords: isValidCoordPair(a.coords)
            ? a.coords
            : [
                baseCoords[0] + (dIdx - 1) * 0.012 + aIdx * 0.008,
                baseCoords[1] + (dIdx - 1) * 0.012 + aIdx * 0.009,
              ],
        }));

      return {
        day: dayNum,
        title: String(d.title || `Day ${dayNum} in ${destination}`).slice(0, 100),
        activities: acts,
        food: Array.isArray(d.food) ? d.food.slice(0, 3).map(String) : [],
        stay: String(d.stay || accommodation).slice(0, 100),
        tips: String(d.tips || "Start early for softer daylight and quieter landmarks.").slice(0, 220),
      };
    });

    return jsonResponse(req, {
      usedLiveAI: true,
      model: "gemini-2.5-flash",
      quotaRemaining: quota.remaining,
      overview: String(ai.data.overview || "").slice(0, 500),
      country: String(ai.data.country || "").slice(0, 80),
      centerCoords: baseCoords,
      highlights: Array.isArray(ai.data.highlights) ? ai.data.highlights.slice(0, 5).map(String) : [],
      foodSpots: Array.isArray(ai.data.foodSpots) ? ai.data.foodSpots.slice(0, 4) : [],
      accommodations: Array.isArray(ai.data.accommodations) ? ai.data.accommodations.slice(0, 4) : [],
      budgetBreakdown: ai.data.budgetBreakdown || null,
      itinerary: normalizedItinerary,
    });
  } catch (err) {
    return jsonResponse(
      req,
      {
        usedLiveAI: false,
        error: err instanceof Error ? err.message : "Failed to generate trip",
      },
      500
    );
  }
});
