import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles, CheckCircle2 } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Button, PageShell } from "../components/ui/Primitives";

export default function PackageDetails() {
  const location = useLocation();
  const navigate = useNavigate();
  const { place = "Bali", price = "₹55,000" } = location.state || {};

  return (
    <PageShell>
      <Navbar />
      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="bg-white rounded-3xl border border-ivory-stone shadow-editorial p-8 sm:p-10">
            <span className="text-xs font-semibold uppercase tracking-widest text-sunset">
              Curated Package
            </span>
            <h1 className="font-serif text-4xl font-bold text-charcoal mt-1">{place} Escape</h1>
            <p className="font-serif text-2xl text-forest font-semibold mt-3">
              Starting from {price}
            </p>
            <ul className="mt-6 space-y-3 text-sm text-charcoal">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-forest" /> Handpicked boutique stays &
                transfers
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-forest" /> Weather-aware daily schedule &
                culinary stops
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-forest" /> Full customization in Safarnama AI
                Studio
              </li>
            </ul>
            <div className="mt-8">
              <Button
                variant="primary"
                onClick={() => navigate("/planner", { state: { destination: place } })}
                iconRight={<Sparkles className="w-4 h-4" />}
              >
                Customize {place} Itinerary
              </Button>
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
