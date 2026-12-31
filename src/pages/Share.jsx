import { useLocation, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import ShareCard from "../components/ShareCard";
import { EmptyState, PageShell } from "../components/ui/Primitives";

export default function Share() {
  const location = useLocation();
  const navigate = useNavigate();
  const trip = location.state;

  return (
    <PageShell>
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-2xl mx-auto px-5 sm:px-8">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sunset">
            Travel Postcard
          </span>
          <h1 className="font-serif text-4xl font-bold text-charcoal mt-1 mb-8">
            Share Your Journey
          </h1>

          {trip ? (
            <ShareCard
              destination={trip.destination}
              days={trip.days}
              mood={trip.mood}
              story={trip.story}
            />
          ) : (
            <EmptyState
              title="No trip selected to share"
              description="Generate an itinerary first, then export a custom Safarnama postcard to share with friends."
              actionLabel="Plan a Trip"
              onAction={() => navigate("/planner")}
            />
          )}
        </div>
      </main>

      <Footer />
    </PageShell>
  );
}
