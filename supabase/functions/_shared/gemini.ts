// Free-tier Google Gemini REST client (Google AI Studio)
// Strictly uses the free-tier Flash model; never upgrades to paid endpoints.

const GEMINI_FREE_MODEL = "gemini-2.5-flash";

export interface GeminiResult<T> {
  ok: boolean;
  data?: T;
  quotaExhausted?: boolean;
  reason?: string;
}

export async function callGeminiJson<T>(
  systemPrompt: string,
  userPrompt: string,
  maxOutputTokens = 2600
): Promise<GeminiResult<T>> {
  const apiKey = Deno.env.get("GEMINI_API_KEY") || "";
  if (!apiKey) {
    return { ok: false, reason: "GEMINI_API_KEY_NOT_CONFIGURED" };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20_000);

    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FREE_MODEL}:generateContent`;

    const res = await fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          {
            role: "user",
            parts: [{ text: userPrompt }],
          },
        ],
        generationConfig: {
          temperature: 0.6,
          maxOutputTokens,
          responseMimeType: "application/json",
        },
      }),
    });
    clearTimeout(timer);

    if (res.status === 429) {
      return {
        ok: false,
        quotaExhausted: true,
        reason: "Gemini free-tier quota limit reached. Please try again shortly.",
      };
    }

    if (!res.ok) {
      return {
        ok: false,
        reason: `Gemini upstream error (${res.status})`,
      };
    }

    const payload = await res.json();
    const rawText = payload?.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!rawText) {
      return { ok: false, reason: "Empty Gemini response" };
    }

    const cleaned = rawText
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const parsed = JSON.parse(cleaned) as T;
    return { ok: true, data: parsed };
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : "Gemini request failed",
    };
  }
}

export async function callGeminiText(
  systemPrompt: string,
  history: Array<{ role: "user" | "assistant"; message: string }>,
  userMessage: string,
  maxOutputTokens = 550
): Promise<GeminiResult<string>> {
  const apiKey = Deno.env.get("GEMINI_API_KEY") || "";
  if (!apiKey) {
    return { ok: false, reason: "GEMINI_API_KEY_NOT_CONFIGURED" };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 16_000);

    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_FREE_MODEL}:generateContent`;

    // Keep context window compact (last 6 messages) to conserve free-tier tokens
    const recent = history.slice(-6).map((m) => ({
      role: m.role === "assistant" ? "model" : "user",
      parts: [{ text: m.message.slice(0, 600) }],
    }));

    const res = await fetch(url, {
      method: "POST",
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        systemInstruction: {
          parts: [{ text: systemPrompt }],
        },
        contents: [
          ...recent,
          { role: "user", parts: [{ text: userMessage.slice(0, 1200) }] },
        ],
        generationConfig: {
          temperature: 0.65,
          maxOutputTokens,
        },
      }),
    });
    clearTimeout(timer);

    if (res.status === 429) {
      return {
        ok: false,
        quotaExhausted: true,
        reason: "Gemini free-tier quota limit reached.",
      };
    }

    if (!res.ok) {
      return { ok: false, reason: `Gemini upstream error (${res.status})` };
    }

    const payload = await res.json();
    const text = payload?.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
    if (!text) return { ok: false, reason: "Empty Gemini reply" };
    return { ok: true, data: text };
  } catch (err) {
    return {
      ok: false,
      reason: err instanceof Error ? err.message : "Gemini chat failed",
    };
  }
}
