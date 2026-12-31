import { useState, useRef, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { Send, Sparkles, Compass, ArrowRight, Bot, User, AlertCircle } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Button, PageShell } from "../components/ui/Primitives";
import { sendConciergeMessage } from "../services/tripService";
import { useSafarnama } from "../context/SafarnamaContext";

const QUICK_PROMPTS = [
  "Suggest must-visit places in Bali",
  "How can I trim my budget on a Bali trip?",
  "Best local food spots in Kyoto",
  "What's the easiest transportation around Bali?",
  "Share safety tips for solo or first-time travelers",
  "How can I modify my itinerary for a slower pace?",
];

export default function AIPlanner() {
  const navigate = useNavigate();
  const { activeTrip } = useSafarnama();
  const scrollRef = useRef(null);
  const msgIdRef = useRef(1);

  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const [messages, setMessages] = useState([
    {
      id: "init-1",
      role: "assistant",
      text: activeTrip
        ? `Welcome to the Safarnama AI Concierge. I see you're looking at ${activeTrip.destination} (${activeTrip.daysCount} days). Ask me to adjust activities, trim your budget, or suggest local food spots.`
        : "Welcome to the Safarnama AI Concierge powered by Google Gemini. Tell me where you're dreaming of going, your budget, or your travel style.",
      suggestedDestination: activeTrip?.destination || null,
      highlights: [],
      isFallback: false,
      notice: null,
    },
  ]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  const sendMessage = async (textOverride) => {
    const query = (textOverride ?? input).trim();
    if (!query || sending) return;

    const nextId = msgIdRef.current++;
    const userMsg = { id: `u-${nextId}`, role: "user", text: query };

    setMessages((prev) => [...prev, userMsg]);
    if (!textOverride) setInput("");
    setSending(true);

    const historyPayload = messages.slice(-6).map((m) => ({
      role: m.role,
      message: m.text,
    }));

    const reply = await sendConciergeMessage({
      message: query,
      destination: activeTrip?.destination || "",
      activeTrip,
      history: historyPayload,
    });

    const botMsg = {
      id: `b-${nextId}`,
      role: "assistant",
      text: reply.text,
      suggestedDestination: reply.suggestedDestination,
      highlights: reply.highlights || [],
      isFallback: Boolean(reply.isFallback),
      notice: reply.notice || null,
      model: reply.model || null,
    };

    setMessages((prev) => [...prev, botMsg]);
    setSending(false);
  };

  return (
    <PageShell>
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-sunset mb-2">
                <Sparkles className="w-3.5 h-3.5" /> Gemini Free-Tier Travel Concierge
              </span>
              <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
                Safarnama AI Concierge
              </h1>
              {activeTrip && (
                <p className="text-xs text-muted mt-1">
                  Context synced with your active{" "}
                  <span className="font-semibold text-forest">{activeTrip.destination}</span>{" "}
                  itinerary.
                </p>
              )}
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate("/planner")}
              iconRight={<Compass className="w-4 h-4" />}
            >
              Open 5-Step Planner
            </Button>
          </div>

          {/* Quick Prompt Pills */}
          <div className="flex flex-wrap gap-2 mb-5">
            {QUICK_PROMPTS.map((q) => (
              <button
                key={q}
                type="button"
                disabled={sending}
                onClick={() => sendMessage(q)}
                className="text-xs font-medium px-3.5 py-2 rounded-full bg-white border border-ivory-stone text-charcoal hover:border-forest hover:text-forest transition shadow-soft disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Chat Container */}
          <div className="bg-white rounded-3xl border border-ivory-stone shadow-editorial overflow-hidden flex flex-col">
            <div ref={scrollRef} className="h-[440px] overflow-y-auto p-6 space-y-5 bg-ivory/40">
              {messages.map((msg) => (
                <Motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {msg.role === "assistant" && (
                    <div className="w-9 h-9 rounded-xl bg-forest text-ivory flex items-center justify-center shrink-0 mt-0.5">
                      <Bot className="w-4 h-4" />
                    </div>
                  )}

                  <div
                    className={`max-w-[82%] rounded-2xl px-5 py-3.5 text-sm leading-relaxed ${
                      msg.role === "user"
                        ? "bg-forest text-ivory rounded-br-sm shadow-soft"
                        : "bg-white border border-ivory-stone text-charcoal rounded-bl-sm shadow-soft"
                    }`}
                  >
                    {msg.role === "assistant" && msg.isFallback && (
                      <div className="mb-2 inline-flex items-center gap-1.5 text-[11px] font-semibold text-sunset bg-sunset-tint px-2.5 py-0.5 rounded-full">
                        <AlertCircle className="w-3 h-3" />
                        {msg.notice || "Curated Fallback Mode"}
                      </div>
                    )}
                    {msg.role === "assistant" && msg.model && !msg.isFallback && (
                      <div className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-forest">
                        {msg.model}
                      </div>
                    )}

                    <p className="whitespace-pre-line">{msg.text}</p>

                    {msg.highlights?.length > 0 && (
                      <div className="mt-3 pt-3 border-t border-ivory-stone flex flex-wrap gap-1.5">
                        {msg.highlights.map((h) => (
                          <span
                            key={h}
                            className="text-[11px] font-medium px-2.5 py-1 rounded-full bg-forest-tint text-forest"
                          >
                            {h}
                          </span>
                        ))}
                      </div>
                    )}

                    {msg.suggestedDestination && (
                      <button
                        type="button"
                        onClick={() =>
                          navigate("/planner", {
                            state: { destination: msg.suggestedDestination },
                          })
                        }
                        className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-sunset hover:text-sunset-dark transition"
                      >
                        Build full {msg.suggestedDestination} itinerary
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>

                  {msg.role === "user" && (
                    <div className="w-9 h-9 rounded-xl bg-sunset-tint text-sunset flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-4 h-4" />
                    </div>
                  )}
                </Motion.div>
              ))}

              {sending && (
                <div className="flex gap-3 items-center text-xs text-muted">
                  <div className="w-8 h-8 rounded-xl bg-forest-tint text-forest flex items-center justify-center">
                    <Bot className="w-4 h-4 animate-pulse" />
                  </div>
                  <span>Thinking with Safarnama Concierge...</span>
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-4 bg-white border-t border-ivory-stone flex items-center gap-3"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about destinations, weather, budgets, or itinerary edits..."
                className="flex-1 bg-ivory border border-ivory-stone rounded-full px-5 py-3 text-sm text-charcoal placeholder-muted outline-none focus:border-forest transition"
              />
              <Button
                type="submit"
                disabled={sending}
                variant="primary"
                iconRight={<Send className="w-4 h-4" />}
              >
                Send
              </Button>
            </form>
          </div>
        </div>
      </main>

      <Footer />
    </PageShell>
  );
}
