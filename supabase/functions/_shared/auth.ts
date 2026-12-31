import { createClient, type SupabaseClient, type User } from "npm:@supabase/supabase-js@2";

function getEnvKey(jsonEnvName: string, fallbackEnvName: string): string {
  const rawJson = Deno.env.get(jsonEnvName);
  if (rawJson) {
    try {
      const parsed = JSON.parse(rawJson);
      if (parsed?.default) return parsed.default;
    } catch {
      // Ignore parse error and fall back
    }
  }
  return Deno.env.get(fallbackEnvName) || "";
}

function extractBearerJwt(req: Request): string | null {
  const authHeader = req.headers.get("Authorization") || "";
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  const token = match[1].trim();
  // Reject non-JWT tokens (such as sb_publishable_* keys) before calling auth.getUser
  if (token.split(".").length !== 3) return null;
  return token;
}

export function getSupabaseClients(jwt: string | null): {
  userClient: SupabaseClient | null;
  adminClient: SupabaseClient | null;
} {
  const url = Deno.env.get("SUPABASE_URL") || "";
  const publishableKey = getEnvKey("SUPABASE_PUBLISHABLE_KEYS", "SUPABASE_ANON_KEY");
  const secretKey = getEnvKey("SUPABASE_SECRET_KEYS", "SUPABASE_SERVICE_ROLE_KEY");

  const userClient =
    url && publishableKey && jwt
      ? createClient(url, publishableKey, {
          global: { headers: { Authorization: `Bearer ${jwt}` } },
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : null;

  // Fail securely if secretKey is absent instead of falling back to publishableKey
  const adminClient =
    url && secretKey
      ? createClient(url, secretKey, {
          auth: { persistSession: false, autoRefreshToken: false },
        })
      : null;

  return { userClient, adminClient };
}

export async function requireAuthenticatedUser(
  req: Request
): Promise<{ user: User; userClient: SupabaseClient; adminClient: SupabaseClient | null } | null> {
  const jwt = extractBearerJwt(req);
  if (!jwt) return null;

  const { userClient, adminClient } = getSupabaseClients(jwt);
  if (!userClient) return null;

  const { data, error } = await userClient.auth.getUser(jwt);
  if (error || !data?.user) return null;

  return { user: data.user, userClient, adminClient };
}

const DAILY_LIMITS = {
  itinerary: 8,
  chat: 25,
};

// Lightweight in-memory fallback rate limiter for public weather lookups
const ipHits = new Map<string, { count: number; resetAt: number }>();

export function checkIpRateLimit(req: Request, maxPerMinute = 30): boolean {
  const ip =
    req.headers.get("cf-connecting-ip") ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "unknown";
  const now = Date.now();
  const entry = ipHits.get(ip);
  if (!entry || entry.resetAt < now) {
    ipHits.set(ip, { count: 1, resetAt: now + 60_000 });
    return true;
  }
  if (entry.count >= maxPerMinute) return false;
  entry.count += 1;
  return true;
}

export async function consumeUserAiQuota(
  adminClient: SupabaseClient | null,
  userId: string,
  kind: "itinerary" | "chat"
): Promise<{ allowed: boolean; remaining: number; limit: number; error?: string }> {
  const limit = DAILY_LIMITS[kind];
  if (!adminClient) {
    return {
      allowed: false,
      remaining: 0,
      limit,
      error: "Server quota service is unavailable (missing service key).",
    };
  }

  const today = new Date().toISOString().slice(0, 10);

  const { data: existing, error: selectErr } = await adminClient
    .from("ai_rate_limits")
    .select("itinerary_count, chat_count")
    .eq("user_id", userId)
    .eq("usage_date", today)
    .maybeSingle();

  if (selectErr) {
    return {
      allowed: false,
      remaining: 0,
      limit,
      error: `Failed to verify AI quota: ${selectErr.message}`,
    };
  }

  const currentItinerary = existing?.itinerary_count ?? 0;
  const currentChat = existing?.chat_count ?? 0;
  const current = kind === "itinerary" ? currentItinerary : currentChat;

  if (current >= limit) {
    return { allowed: false, remaining: 0, limit };
  }

  const nextItinerary = kind === "itinerary" ? currentItinerary + 1 : currentItinerary;
  const nextChat = kind === "chat" ? currentChat + 1 : currentChat;

  const { error: upsertErr } = await adminClient.from("ai_rate_limits").upsert(
    {
      user_id: userId,
      usage_date: today,
      itinerary_count: nextItinerary,
      chat_count: nextChat,
    },
    { onConflict: "user_id,usage_date" }
  );

  if (upsertErr) {
    return {
      allowed: false,
      remaining: 0,
      limit,
      error: `Failed to update AI quota: ${upsertErr.message}`,
    };
  }

  return { allowed: true, remaining: Math.max(0, limit - (current + 1)), limit };
}
