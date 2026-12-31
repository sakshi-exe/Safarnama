import { useLocation, useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import DestinationCard from "../components/DestinationCard";
import { Button, PageShell, SectionHeader } from "../components/ui/Primitives";
import { DESTINATIONS } from "../data/destinations";

export default function LuxuryTrips() {
  const location = useLocation();
  const navigate = useNavigate();
  const { destination } = location.state || {};

  const luxuryList = DESTINATIONS.filter((d) => d.tags.includes("Luxury"));

  return (
    <PageShell>
      <Navbar />
      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Curated Escapes"
            title={destination ? `Luxury Stays in ${destination}` : "Luxury Travel Collection"}
            subtitle="Boutique resorts, private coastal villas, and unhurried culinary retreats."
            action={
              <Button
                variant="accent"
                onClick={() => navigate("/planner", { state: { destination } })}
                iconRight={<Sparkles className="w-4 h-4" />}
              >
                Tailor Luxury Trip
              </Button>
            }
          />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {luxuryList.map((dest, idx) => (
              <DestinationCard key={dest.id} destination={dest} index={idx} />
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </PageShell>
  );
}
