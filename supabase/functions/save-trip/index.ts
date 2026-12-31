import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { handlePreflight, jsonResponse } from "../_shared/cors.ts";
import { requireAuthenticatedUser } from "../_shared/auth.ts";

function sanitizePositiveNumber(value: unknown, fallback = 0): number {
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return fallback;
  return Math.round(n * 100) / 100;
}

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  const authCtx = await requireAuthenticatedUser(req);
  if (!authCtx) {
    return jsonResponse(req, { error: "Authentication required." }, 401);
  }

  const { user, userClient } = authCtx;

  try {
    if (req.method === "GET") {
      const { data, error } = await userClient
        .from("trips")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

      if (error) return jsonResponse(req, { error: error.message }, 400);
      return jsonResponse(req, { trips: data || [] });
    }

    if (req.method === "POST") {
      const body = await req.json().catch(() => null);
      if (!body?.destination || !String(body.destination).trim()) {
        return jsonResponse(req, { error: "Destination is required." }, 400);
      }

      const rawDays = Number(body.daysCount ?? body.days_count ?? 3);
      const rawTravellers = Number(body.travellers ?? 2);
      if (!Number.isFinite(rawDays) || !Number.isFinite(rawTravellers)) {
        return jsonResponse(req, { error: "Invalid days or travellers count." }, 400);
      }

      const payload = {
        user_id: user.id,
        client_trip_id: body.client_trip_id || body.id || null,
        destination: String(body.destination).trim().slice(0, 120),
        country: body.country ? String(body.country).slice(0, 80) : null,
        departure: body.departure ? String(body.departure).slice(0, 80) : null,
        start_date: body.startDate || body.start_date || null,
        end_date: body.endDate || body.end_date || null,
        days_count: Math.max(1, Math.min(21, Math.round(rawDays))),
        travellers: Math.max(1, Math.min(30, Math.round(rawTravellers))),
        travel_type: String(body.travelType || body.travel_type || "Couple").slice(0, 40),
        preferences: Array.isArray(body.preferences) ? body.preferences.slice(0, 10) : [],
        budget_tier: String(body.budgetTier || body.budget_tier || "Balanced").slice(0, 30),
        budget_amount_usd: sanitizePositiveNumber(body.budgetAmountUSD ?? body.budget_amount_usd, 0),
        estimated_total_usd: sanitizePositiveNumber(
          body.estimatedTotalUSD ?? body.estimated_total_usd,
          0
        ),
        currency: String(body.currency || "INR").slice(0, 10),
        accommodation: body.accommodation ? String(body.accommodation).slice(0, 80) : null,
        transport: body.transport ? String(body.transport).slice(0, 80) : null,
        hero_image: body.heroImage || body.hero_image || null,
        status: ["upcoming", "past", "draft"].includes(body.status) ? body.status : "upcoming",
        used_live_ai: Boolean(body.usedLiveBackend ?? body.used_live_ai ?? false),
        itinerary: Array.isArray(body.itinerary) ? body.itinerary : [],
        weather_snapshot: body.weather || body.weather_snapshot || null,
        metadata: {
          highlights: body.highlights || [],
          foodSpots: body.foodSpots || [],
          accommodations: body.accommodations || [],
          gallery: body.gallery || [],
          budgetBreakdown: body.budgetBreakdown || null,
        },
      };

      const query = payload.client_trip_id
        ? userClient
            .from("trips")
            .upsert(payload, { onConflict: "user_id,client_trip_id" })
            .select()
            .single()
        : userClient.from("trips").insert(payload).select().single();

      const { data, error } = await query;
      if (error) return jsonResponse(req, { error: error.message }, 400);
      return jsonResponse(req, { trip: data }, 201);
    }

    if (req.method === "PATCH") {
      const body = await req.json().catch(() => null);
      const id = typeof body?.id === "string" ? body.id.trim() : "";
      if (!id) return jsonResponse(req, { error: "Trip id is required." }, 400);

      const updates: Record<string, unknown> = {};
      if (body.status !== undefined) {
        if (!["upcoming", "past", "draft"].includes(body.status)) {
          return jsonResponse(req, { error: "Invalid trip status." }, 400);
        }
        updates.status = body.status;
      }
      if (body.itinerary !== undefined) {
        if (!Array.isArray(body.itinerary)) {
          return jsonResponse(req, { error: "Itinerary must be an array." }, 400);
        }
        updates.itinerary = body.itinerary;
      }
      if (body.currency !== undefined) {
        updates.currency = String(body.currency).slice(0, 10);
      }
      if (body.estimatedTotalUSD !== undefined || body.estimated_total_usd !== undefined) {
        updates.estimated_total_usd = sanitizePositiveNumber(
          body.estimatedTotalUSD ?? body.estimated_total_usd,
          0
        );
      }

      if (Object.keys(updates).length === 0) {
        return jsonResponse(req, { error: "No valid fields provided for update." }, 400);
      }

      const { data, error } = await userClient
        .from("trips")
        .update(updates)
        .eq("id", id)
        .eq("user_id", user.id)
        .select()
        .maybeSingle();

      if (error) return jsonResponse(req, { error: error.message }, 400);
      if (!data) return jsonResponse(req, { error: "Trip not found." }, 404);
      return jsonResponse(req, { trip: data });
    }

    if (req.method === "DELETE") {
      const url = new URL(req.url);
      const id = (url.searchParams.get("id") || "").trim();
      if (!id) return jsonResponse(req, { error: "Trip id query param is required." }, 400);

      const { data, error } = await userClient
        .from("trips")
        .delete()
        .eq("id", id)
        .eq("user_id", user.id)
        .select("id")
        .maybeSingle();

      if (error) return jsonResponse(req, { error: error.message }, 400);
      if (!data) return jsonResponse(req, { error: "Trip not found." }, 404);
      return jsonResponse(req, { deleted: true, id: data.id });
    }

    return jsonResponse(req, { error: "Method not allowed" }, 405);
  } catch (err) {
    return jsonResponse(
      req,
      { error: err instanceof Error ? err.message : "Trip operation failed" },
      500
    );
  }
});
