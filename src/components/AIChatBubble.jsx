import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";

export default function AIChatBubble() {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      onClick={() => navigate("/ai-planner")}
      aria-label="Open AI Travel Concierge"
      className="fixed bottom-6 right-6 z-40 inline-flex items-center gap-2 bg-forest hover:bg-forest-dark text-ivory px-5 py-3.5 rounded-full shadow-editorial border border-white/15 transition-all hover:-translate-y-0.5"
    >
      <Sparkles className="w-4 h-4 text-sunset" />
      <span className="text-xs font-semibold tracking-wide hidden sm:inline">AI Concierge</span>
    </button>
  );
}
