import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, SlidersHorizontal, Sparkles, Compass } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import DestinationCard from "../components/DestinationCard";
import { Button, EmptyState, PageShell } from "../components/ui/Primitives";
import { DESTINATIONS } from "../data/destinations";
import { useSafarnama } from "../context/SafarnamaContext";

const CATEGORIES = [
  "All",
  "Saved",
  "Culture",
  "Nature",
  "Luxury",
  "Adventure",
  "Romantic",
  "Food",
  "Budget",
];

export default function Explore() {
  const navigate = useNavigate();
  const { savedDestinations } = useSafarnama();

  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [regionFilter, setRegionFilter] = useState("All Regions");

  const regions = useMemo(
    () => ["All Regions", ...new Set(DESTINATIONS.map((d) => d.region))],
    []
  );

  const filtered = useMemo(() => {
    return DESTINATIONS.filter((d) => {
      const matchesQuery =
        !query.trim() ||
        d.name.toLowerCase().includes(query.toLowerCase()) ||
        d.country.toLowerCase().includes(query.toLowerCase()) ||
        d.tagline.toLowerCase().includes(query.toLowerCase());

      const matchesCategory =
        selectedCategory === "All"
          ? true
          : selectedCategory === "Saved"
          ? savedDestinations.includes(d.id.toLowerCase())
          : d.tags.some((t) => t.toLowerCase().includes(selectedCategory.toLowerCase()));

      const matchesRegion =
        regionFilter === "All Regions" || d.region === regionFilter;

      return matchesQuery && matchesCategory && matchesRegion;
    });
  }, [query, selectedCategory, regionFilter, savedDestinations]);

  return (
    <PageShell>
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Editorial Header */}
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sunset mb-2">
                <Compass className="w-3.5 h-3.5" /> Curated Atlas
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl font-bold text-charcoal leading-tight">
                Explore Destinations
              </h1>
              <p className="text-muted text-base mt-2.5 max-w-xl">
                Handpicked cities, coastlines, and valleys with seasonal timing, budget
                estimates, and instant AI itinerary generation.
              </p>
            </div>

            <Button
              variant="accent"
              onClick={() => navigate("/planner")}
              iconRight={<Sparkles className="w-4 h-4" />}
            >
              Custom AI Trip
            </Button>
          </div>

          {/* Search & Filters */}
          <div className="bg-white rounded-3xl border border-ivory-stone p-4 sm:p-5 shadow-soft mb-10 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3">
              <div className="flex-1 flex items-center gap-3 px-4 py-3 rounded-2xl bg-ivory border border-ivory-stone focus-within:border-forest transition">
                <Search className="w-4 h-4 text-forest shrink-0" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search by destination, country, or vibe..."
                  className="w-full bg-transparent text-sm font-medium text-charcoal placeholder-muted outline-none"
                />
              </div>

              <div className="flex items-center gap-2 px-4 py-3 rounded-2xl bg-ivory border border-ivory-stone sm:w-56">
                <SlidersHorizontal className="w-4 h-4 text-forest shrink-0" />
                <select
                  aria-label="Filter by region"
                  value={regionFilter}
                  onChange={(e) => setRegionFilter(e.target.value)}
                  className="w-full bg-transparent text-sm font-medium text-charcoal outline-none cursor-pointer"
                >
                  {regions.map((r) => (
                    <option key={r} value={r}>
                      {r}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pt-1">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold shrink-0 transition border ${
                    selectedCategory === cat
                      ? "bg-forest text-ivory border-forest"
                      : "bg-ivory/70 text-charcoal border-ivory-stone hover:border-forest/40"
                  }`}
                >
                  {cat}
                  {cat === "Saved" && ` (${savedDestinations.length})`}
                </button>
              ))}
            </div>
          </div>

          {/* Grid */}
          {filtered.length === 0 ? (
            <EmptyState
              title="No matching destinations found"
              description="Try clearing your filters or jump directly into our AI Trip Studio with any custom city around the world."
              actionLabel="Plan Custom Destination"
              onAction={() => navigate("/planner", { state: { destination: query } })}
            />
          ) : (
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {filtered.map((dest, idx) => (
                <DestinationCard key={dest.id} destination={dest} index={idx} />
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </PageShell>
  );
}
