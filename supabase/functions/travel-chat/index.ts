import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { handlePreflight, jsonResponse } from "../_shared/cors.ts";
import { consumeUserAiQuota, requireAuthenticatedUser } from "../_shared/auth.ts";
import { callGeminiText } from "../_shared/gemini.ts";

Deno.serve(async (req: Request) => {
  const preflight = handlePreflight(req);
  if (preflight) return preflight;

  if (req.method !== "POST") {
    return jsonResponse(req, { error: "Method not allowed" }, 405);
  }

  // Live Gemini chat requires an authenticated user; guests receive curated concierge guidance in the frontend
  const authCtx = await requireAuthenticatedUser(req);
  if (!authCtx) {
    return jsonResponse(
      req,
      {
        isFallback: true,
        authRequired: true,
        error: "Sign in to chat with live Gemini AI. Showing curated concierge guidance.",
      },
      401
    );
  }

  try {
    const body = await req.json().catch(() => null);
    const message = String(body?.message || "").trim();

    if (!message || message.length > 1500) {
      return jsonResponse(req, { error: "Please provide a message under 1500 characters." }, 400);
    }

    const quota = await consumeUserAiQuota(authCtx.adminClient, authCtx.user.id, "chat");
    if (quota.error) {
      return jsonResponse(req, { isFallback: true, error: quota.error }, 500);
    }
    if (!quota.allowed) {
      return jsonResponse(
        req,
        {
          isFallback: true,
          quotaExhausted: true,
          quotaRemaining: 0,
          error: `Daily concierge limit reached (${quota.limit} messages/day). You can still use curated travel suggestions.`,
        },
        429
      );
    }

    const destination = String(body?.destination || "").slice(0, 80);
    const activeTrip = body?.activeTrip || null;
    const history = Array.isArray(body?.history)
      ? body.history
          .slice(-6)
          .map((m: { role?: string; message?: string; text?: string }) => ({
            role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
            message: String(m.message || m.text || "").slice(0, 500),
          }))
      : [];

    // Concise context window to minimize free-tier Gemini token usage
    let tripContext = "";
    if (activeTrip?.destination) {
      const daySummaries = Array.isArray(activeTrip.itinerary)
        ? activeTrip.itinerary
            .slice(0, 6)
            .map((d: { day?: number; title?: string }) => `Day ${d.day}: ${d.title}`)
            .join("; ")
        : "";
      tripContext = `Active Trip: ${activeTrip.destination} (${activeTrip.daysCount || "?"} days, ${activeTrip.budgetTier || "Balanced"} budget). Stops: ${daySummaries}`;
    } else if (destination) {
      tripContext = `Current Destination Focus: ${destination}.`;
    }

    const systemPrompt = `You are Safarnama's concise, thoughtful AI Travel Concierge.
${tripContext}
Guidelines:
- Keep answers practical, specific, and concise (under 140 words unless asked for more).
- Recommend authentic neighborhoods, local dishes, timing tips, and budget-conscious choices.
- Never claim real-time live ticket prices, flight schedules, or live booking availability.`;

    const ai = await callGeminiText(systemPrompt, history, message, 480);

    if (!ai.ok || !ai.data) {
      return jsonResponse(
        req,
        {
          isFallback: true,
          quotaExhausted: Boolean(ai.quotaExhausted),
          quotaRemaining: quota.remaining,
          error: ai.reason || "Gemini concierge unavailable.",
        },
        ai.quotaExhausted ? 429 : 502
      );
    }

    const tripId =
      typeof activeTrip?.dbId === "string" && activeTrip.dbId.length === 36
        ? activeTrip.dbId
        : null;

    const { error: chatErr } = await authCtx.userClient.from("chat_history").insert([
      {
        user_id: authCtx.user.id,
        trip_id: tripId,
        destination: activeTrip?.destination || destination || null,
        role: "user",
        message,
        is_fallback: false,
      },
      {
        user_id: authCtx.user.id,
        trip_id: tripId,
        destination: activeTrip?.destination || destination || null,
        role: "assistant",
        message: ai.data,
        is_fallback: false,
      },
    ]);

    return jsonResponse(req, {
      reply: ai.data,
      isFallback: false,
      model: "gemini-2.5-flash",
      quotaRemaining: quota.remaining,
      historySaved: !chatErr,
      ...(chatErr ? { historyWarning: chatErr.message } : {}),
    });
  } catch (err) {
    return jsonResponse(
      req,
      {
        isFallback: true,
        error: err instanceof Error ? err.message : "Concierge request failed",
      },
      500
    );
  }
});
