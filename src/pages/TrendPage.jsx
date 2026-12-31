import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Button, PageShell } from "../components/ui/Primitives";

export default function TrendPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { place = "Bali" } = location.state || {};

  return (
    <PageShell>
      <Navbar />
      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-3xl mx-auto px-5 sm:px-8">
          <div className="bg-white rounded-3xl border border-ivory-stone shadow-editorial p-8 sm:p-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-sunset">
              Seasonal Spotlight
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal mt-1">
              Trending Now: {place}
            </h1>
            <p className="text-muted text-base mt-4 leading-relaxed">
              Travelers are currently crafting multi-day itineraries to {place} for its ideal
              weather window and vibrant local culture.
            </p>
            <div className="mt-8">
              <Button
                onClick={() => navigate("/planner", { state: { destination: place } })}
                iconRight={<Sparkles className="w-4 h-4" />}
              >
                Design {place} Trip
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
