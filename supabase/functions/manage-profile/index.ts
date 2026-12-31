import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { handlePreflight, jsonResponse } from "../_shared/cors.ts";
import { requireAuthenticatedUser } from "../_shared/auth.ts";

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
      const today = new Date().toISOString().slice(0, 10);
      const [
        { data: profile, error: profErr },
        { data: preferences, error: prefErr },
        { data: savedDests, error: destErr },
        { data: quota, error: quotaErr },
      ] = await Promise.all([
        userClient.from("profiles").select("*").eq("id", user.id).maybeSingle(),
        userClient.from("user_preferences").select("*").eq("user_id", user.id).maybeSingle(),
        userClient
          .from("saved_destinations")
          .select("*")
          .eq("user_id", user.id)
          .order("created_at", { ascending: false }),
        userClient
          .from("ai_rate_limits")
          .select("itinerary_count, chat_count")
          .eq("user_id", user.id)
          .eq("usage_date", today)
          .maybeSingle(),
      ]);

      const firstErr = profErr || prefErr || destErr || quotaErr;
      if (firstErr) {
        return jsonResponse(req, { error: firstErr.message }, 400);
      }

      return jsonResponse(req, {
        profile,
        preferences,
        savedDestinations: savedDests || [],
        quota: {
          itineraryUsed: quota?.itinerary_count ?? 0,
          itineraryLimit: 8,
          chatUsed: quota?.chat_count ?? 0,
          chatLimit: 25,
        },
      });
    }

    if (req.method === "PUT" || req.method === "PATCH") {
      const body = await req.json().catch(() => null);
      if (!body) return jsonResponse(req, { error: "Invalid JSON body" }, 400);

      if (body.profile) {
        const profilePayload: Record<string, unknown> = {
          id: user.id,
          ...(body.profile.name ? { full_name: String(body.profile.name).slice(0, 100) } : {}),
          ...(body.profile.city ? { city: String(body.profile.city).slice(0, 80) } : {}),
          ...(body.profile.phone !== undefined
            ? { phone: body.profile.phone ? String(body.profile.phone).slice(0, 30) : null }
            : {}),
        };

        const rawAge = body.profile.age;
        if (rawAge !== undefined) {
          if (rawAge === null || String(rawAge).trim() === "") {
            profilePayload.age = null;
          } else {
            const num = Number(rawAge);
            if (!Number.isInteger(num) || num < 13 || num > 120) {
              return jsonResponse(
                req,
                { error: "Age must be an integer between 13 and 120." },
                400
              );
            }
            profilePayload.age = num;
          }
        }

        const { error: profileErr } = await userClient.from("profiles").upsert(profilePayload);

        if (profileErr) {
          return jsonResponse(req, { error: profileErr.message }, 400);
        }
      }

      if (body.preferences) {
        const { error: prefErr } = await userClient.from("user_preferences").upsert(
          {
            user_id: user.id,
            mood: String(body.preferences.mood || "Culture & Heritage").slice(0, 60),
            budget_tier: String(body.preferences.budget || "Balanced").slice(0, 40),
            weather_pref: String(body.preferences.weatherPref || "Crisp & Mild").slice(0, 40),
            preferred_currency: String(body.preferences.currency || "INR").slice(0, 10),
            interests: Array.isArray(body.preferences.interests)
              ? body.preferences.interests.slice(0, 12).map(String)
              : [],
          },
          { onConflict: "user_id" }
        );

        if (prefErr) {
          return jsonResponse(req, { error: prefErr.message }, 400);
        }
      }

      return jsonResponse(req, { updated: true });
    }

    return jsonResponse(req, { error: "Method not allowed" }, 405);
  } catch (err) {
    return jsonResponse(
      req,
      { error: err instanceof Error ? err.message : "Profile update failed" },
      500
    );
  }
});
