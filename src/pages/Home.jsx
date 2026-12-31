import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { Sparkles, Compass, ArrowRight, Bookmark, MapPin } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import DestinationCard from "../components/DestinationCard";
import { Button, PageShell, SectionHeader } from "../components/ui/Primitives";
import { useSafarnama } from "../context/SafarnamaContext";
import { DESTINATIONS } from "../data/destinations";
import { moodDestinations } from "../data/moodDestinations";

const MOODS = [
  { id: "Chill", label: "Slow & Coastal" },
  { id: "Adventure", label: "Alpine & Active" },
  { id: "Romantic", label: "Intimate & Scenic" },
  { id: "Food", label: "Culinary Trails" },
  { id: "Party", label: "Vibrant Nights" },
];

export default function Home() {
  const navigate = useNavigate();
  const { user, savedTrips, savedDestinations } = useSafarnama();
  const [selectedMood, setSelectedMood] = useState("Chill");

  const suggestions = moodDestinations[selectedMood] || [];

  return (
    <PageShell>
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Personalized Welcome Banner */}
          <Motion.section
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-forest text-ivory rounded-3xl p-8 md:p-12 shadow-editorial relative overflow-hidden mb-14"
          >
            <div
              className="absolute inset-0 opacity-20 bg-cover bg-center"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?q=80&w=1600&auto=format&fit=crop')",
              }}
            />
            <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
              <div className="max-w-2xl">
                <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sage mb-3">
                  <Compass className="w-3.5 h-3.5 text-sunset" /> Personal Travel Studio
                </span>
                <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
                  Welcome back, {user.name?.split(" ")[0] || "Explorer"}.
                </h1>
                <p className="text-ivory/80 text-base mt-3 leading-relaxed">
                  You have {savedTrips.length} saved journey{savedTrips.length === 1 ? "" : "s"} and{" "}
                  {savedDestinations.length} bookmarked destination{savedDestinations.length === 1 ? "" : "s"}.
                  Ready to design your next route?
                </p>
              </div>

              <div className="flex flex-wrap gap-3 shrink-0">
                <Button
                  variant="accent"
                  onClick={() => navigate("/planner")}
                  iconRight={<Sparkles className="w-4 h-4" />}
                >
                  New AI Trip
                </Button>
                <Button
                  variant="light"
                  onClick={() => navigate("/my-trips")}
                  iconRight={<Bookmark className="w-4 h-4" />}
                >
                  My Trips
                </Button>
              </div>
            </div>
          </Motion.section>

          {/* Mood Discovery */}
          <section className="mb-16">
            <SectionHeader
              eyebrow="Mood Matcher"
              title="How would you like your next trip to feel?"
              subtitle="Select an atmosphere and let Safarnama suggest destinations tailored to the pace."
            />

            <div className="flex flex-wrap gap-2.5 mb-7">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setSelectedMood(m.id)}
                  className={`px-5 py-2.5 rounded-full text-sm font-medium transition border ${
                    selectedMood === m.id
                      ? "bg-forest text-ivory border-forest shadow-soft"
                      : "bg-white text-charcoal border-ivory-stone hover:border-forest/40"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="grid md:grid-cols-3 gap-5">
              {suggestions.map((place) => (
                <Motion.div
                  key={place.city}
                  whileHover={{ y: -3 }}
                  onClick={() => navigate("/planner", { state: { destination: place.city } })}
                  className="cursor-pointer bg-white rounded-2xl border border-ivory-stone p-6 shadow-soft hover:shadow-editorial transition-all flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-sunset">
                        {place.country}
                      </span>
                      <MapPin className="w-4 h-4 text-forest" />
                    </div>
                    <h3 className="font-serif text-2xl font-semibold text-charcoal">
                      {place.city}
                    </h3>
                    <p className="text-sm text-muted mt-2">{place.vibe}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-ivory-stone flex items-center justify-between text-xs font-semibold text-forest">
                    <span>Design itinerary</span>
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </Motion.div>
              ))}
            </div>
          </section>

          {/* Featured Destinations */}
          <section>
            <SectionHeader
              eyebrow="Editorial Picks"
              title="Destinations trending this season"
              action={
                <Button variant="secondary" size="sm" onClick={() => navigate("/explore")}>
                  Explore All
                </Button>
              }
            />
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {DESTINATIONS.slice(0, 6).map((dest, idx) => (
                <DestinationCard key={dest.id} destination={dest} index={idx} />
              ))}
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </PageShell>
  );
}
