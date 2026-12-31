import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  CloudSun,
  Compass,
  MapPin,
  Sparkles,
  Star,
  Utensils,
  BedDouble,
  CheckCircle2,
} from "lucide-react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import TripStory from "../components/TripStory";
import NearbyAttractionsMap from "../components/NearbyAttractionsMap";
import { Button, PageShell } from "../components/ui/Primitives";
import { DESTINATIONS, findDestinationByName } from "../data/destinations";
import { fetchLiveWeather } from "../services/tripService";
import { useSafarnama } from "../context/SafarnamaContext";

export default function DestinationPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const { savedDestinations, toggleSaveDestination } = useSafarnama();

  const rawName = location.state?.destination || "Bali";
  const destination =
    location.state?.destinationData ||
    findDestinationByName(rawName) ||
    DESTINATIONS[0];

  const [weather, setWeather] = useState(null);
  const isSaved = savedDestinations.includes(destination.id.toLowerCase());

  useEffect(() => {
    let cancelled = false;
    fetchLiveWeather(destination.name, destination.coords).then((w) => {
      if (!cancelled) setWeather(w);
    });
    return () => {
      cancelled = true;
    };
  }, [destination]);

  return (
    <PageShell>
      <Navbar />

      <main className="flex-1 pt-[74px] pb-20">
        {/* Cinematic Header */}
        <section className="relative h-[52vh] min-h-[380px] flex items-end overflow-hidden">
          <img
            src={destination.image}
            alt={destination.name}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/35 to-black/25" />

          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pb-10 w-full text-white">
            <button
              type="button"
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white/80 hover:text-white mb-4"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-xs font-semibold uppercase tracking-wider">
                    {destination.country} · {destination.region}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold bg-black/40 px-3 py-1 rounded-full">
                    <Star className="w-3.5 h-3.5 text-sunset fill-sunset" />
                    {destination.rating} ({destination.reviewsCount} reviews)
                  </span>
                </div>
                <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold">
                  {destination.name}
                </h1>
                <p className="text-white/85 text-base sm:text-lg mt-2 max-w-2xl">
                  {destination.description}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => toggleSaveDestination(destination.id)}
                  className={`px-5 py-3 rounded-full text-sm font-semibold border transition inline-flex items-center gap-2 ${
                    isSaved
                      ? "bg-sunset border-sunset text-white"
                      : "bg-white/15 border-white/30 text-white hover:bg-white/25"
                  }`}
                >
                  <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
                  {isSaved ? "Saved" : "Save Place"}
                </button>
                <Button
                  variant="light"
                  size="lg"
                  onClick={() =>
                    navigate("/planner", { state: { destination: destination.name } })
                  }
                  iconRight={<Sparkles className="w-4 h-4" />}
                >
                  Plan Trip with AI
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* Overview Strip */}
        <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-10 space-y-12">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white rounded-2xl border border-ivory-stone p-5 shadow-soft">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-forest" /> Best Time
              </span>
              <p className="font-serif text-xl font-semibold text-charcoal mt-2">
                {destination.bestTime}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-ivory-stone p-5 shadow-soft">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-forest" /> Ideal Duration
              </span>
              <p className="font-serif text-xl font-semibold text-charcoal mt-2">
                {destination.durationSuggested}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-ivory-stone p-5 shadow-soft">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-forest" /> Est. Budget
              </span>
              <p className="font-serif text-xl font-semibold text-forest mt-2">
                {destination.estimatedBudget?.label}
              </p>
            </div>
            <div className="bg-forest text-ivory rounded-2xl p-5 shadow-soft">
              <span className="text-xs font-semibold uppercase tracking-wider text-sage flex items-center gap-1.5">
                <CloudSun className="w-3.5 h-3.5 text-sunset" /> Current Weather
              </span>
              <p className="font-serif text-xl font-semibold mt-2">
                {weather ? `${weather.tempC}°C · ${weather.condition}` : "Loading..."}
              </p>
            </div>
          </div>

          {/* Overview Story */}
          <TripStory destination={destination.name} />

          {/* Photo Gallery */}
          {destination.gallery?.length > 0 && (
            <section>
              <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal mb-5">
                Visual Journal
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {destination.gallery.map((img, i) => (
                  <div key={i} className="h-48 sm:h-56 rounded-2xl overflow-hidden border border-ivory-stone shadow-soft">
                    <img
                      src={img}
                      alt={`${destination.name} view ${i + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Highlights & Map */}
          <section className="grid lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 bg-white rounded-3xl border border-ivory-stone p-7 shadow-soft space-y-6">
              <div>
                <h2 className="font-serif text-2xl font-semibold text-charcoal mb-4">
                  Signature Experiences
                </h2>
                <ul className="space-y-3">
                  {destination.highlights.map((h) => (
                    <li key={h} className="flex items-start gap-2.5 text-sm text-charcoal">
                      <CheckCircle2 className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-5 border-t border-ivory-stone">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-sunset flex items-center gap-1.5 mb-3">
                  <Utensils className="w-3.5 h-3.5" /> Culinary Highlights
                </h3>
                <div className="space-y-2.5">
                  {destination.foodSpots?.map((f) => (
                    <div key={f.name} className="flex justify-between text-sm">
                      <span className="font-medium text-charcoal">{f.name}</span>
                      <span className="text-muted text-xs">{f.cuisine}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-5 border-t border-ivory-stone">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-forest flex items-center gap-1.5 mb-3">
                  <BedDouble className="w-3.5 h-3.5" /> Curated Stays
                </h3>
                <div className="space-y-2.5">
                  {destination.accommodations?.map((a) => (
                    <div key={a.name} className="flex justify-between text-sm">
                      <span className="font-medium text-charcoal">{a.name}</span>
                      <span className="text-forest font-semibold text-xs">{a.pricePerNight}/nt</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lg:col-span-7 bg-white rounded-3xl border border-ivory-stone overflow-hidden shadow-card">
              <div className="px-6 py-4 border-b border-ivory-stone bg-ivory/60">
                <h3 className="font-serif text-xl font-semibold text-charcoal">
                  {destination.name} Neighborhood Map
                </h3>
              </div>
              <div className="h-[380px]">
                <MapContainer
                  center={destination.coords}
                  zoom={11}
                  scrollWheelZoom={false}
                  className="h-full w-full"
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                    url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                  />
                  <Marker position={destination.coords}>
                    <Popup>
                      <strong>{destination.name}</strong> — {destination.country}
                    </Popup>
                  </Marker>
                  {(destination.places || []).map((p) => (
                    <Marker key={p.name} position={p.coords}>
                      <Popup>
                        <strong>{p.name}</strong>
                        <br />
                        <span className="text-xs">{p.timeSlot}</span>
                      </Popup>
                    </Marker>
                  ))}
                </MapContainer>
              </div>
            </div>
          </section>

          {/* Live Nearby OpenStreetMap Discovery */}
          <section>
            <NearbyAttractionsMap
              lat={destination.coords[0]}
              lon={destination.coords[1]}
            />
          </section>
        </div>
      </main>

      <Footer />
    </PageShell>
  );
}
