import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  MapPin,
  Calendar,
  Users,
  Wallet,
  CloudSun,
  Wind,
  Droplets,
  Sun,
  Sunrise,
  Sunset,
  Clock,
  Utensils,
  BedDouble,
  Lightbulb,
  BookmarkCheck,
  Bookmark,
  RefreshCw,
  Share2,
  Map as MapIcon,
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  Download,
  Compass,
  CheckSquare,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import InteractiveItineraryMap from "../components/maps/InteractiveItineraryMap";
import TripStory from "../components/TripStory";
import OutfitSuggestions from "../components/OutfitSuggestions";
import MusicPlaylist from "../components/MusicPlaylist";
import NearbyAttractionsMap from "../components/NearbyAttractionsMap";
import { Button, EmptyState, PageShell } from "../components/ui/Primitives";
import { CURRENCY_RATES, formatCurrency, generateTripPlan } from "../services/tripService";
import { useSafarnama } from "../context/SafarnamaContext";

const TIME_ICONS = {
  Morning: Sunrise,
  Afternoon: Sun,
  Evening: Sunset,
};

export default function Results() {
  const location = useLocation();
  const navigate = useNavigate();
  const mapSectionRef = useRef(null);
  const customIdRef = useRef(1);

  const { activeTrip, savedTrips, saveTrip, recordRecentTrip } = useSafarnama();

  const [trip, setTrip] = useState(location.state?.trip || null);
  const [loading, setLoading] = useState(!location.state?.trip);
  const [currency, setCurrency] = useState(location.state?.trip?.currency || "INR");
  const [selectedDayMap, setSelectedDayMap] = useState("all");
  const [focusedStopId, setFocusedStopId] = useState(null);
  const [editMode, setEditMode] = useState(false);
  const [regenerating, setRegenerating] = useState(false);
  const [saveToast, setSaveToast] = useState(false);

  // Inline activity editor state
  const [editingActivity, setEditingActivity] = useState(null); // { dayIdx, actId, title, description, timeSlot, costUSD }
  // Add activity state
  const [addingToDayIdx, setAddingToDayIdx] = useState(null);
  const [newActivity, setNewActivity] = useState({
    title: "",
    description: "",
    timeSlot: "Afternoon",
    costUSD: 20,
    travelTime: "15 min walk",
  });

  // Packing checklist state
  const [checkedPacking, setCheckedPacking] = useState(["Passport & ID"]);

  useEffect(() => {
    const incoming = location.state;
    if (incoming?.trip) {
      setTrip(incoming.trip);
      setCurrency(incoming.trip.currency || "INR");
      setLoading(false);
      return;
    }

    if (incoming?.destination) {
      let cancelled = false;
      (async () => {
        setLoading(true);
        const generated = await generateTripPlan({
          destination: incoming.destination,
          mood: incoming.mood,
          budgetTier: incoming.budget || "Balanced",
          days: incoming.days || 4,
        });
        if (!cancelled) {
          setTrip(generated);
          recordRecentTrip(generated);
          setLoading(false);
        }
      })();
      return () => {
        cancelled = true;
      };
    }

    if (activeTrip) {
      setTrip(activeTrip);
      setCurrency(activeTrip.currency || "INR");
      setLoading(false);
      return;
    }

    setLoading(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.state]);

  const isSaved = trip ? savedTrips.some((t) => t.id === trip.id) : false;

  const handleSaveTrip = () => {
    if (!trip) return;
    saveTrip({ ...trip, currency });
    setSaveToast(true);
    setTimeout(() => setSaveToast(false), 2600);
  };

  const handleRegenerate = async () => {
    if (!trip) return;
    setRegenerating(true);
    const refreshed = await generateTripPlan({
      destination: trip.destination,
      departure: trip.departure,
      startDate: trip.startDate,
      endDate: trip.endDate,
      days: trip.daysCount,
      travellers: trip.travellers,
      travelType: trip.travelType,
      preferences: trip.preferences,
      budgetTier: trip.budgetTier,
      budgetAmountUSD: trip.budgetAmountUSD,
      currency,
      accommodation: trip.accommodation,
      transport: trip.transport,
    });
    setTrip(refreshed);
    recordRecentTrip(refreshed);
    setRegenerating(false);
  };

  const handleRemoveActivity = (dayIdx, actId) => {
    setTrip((prev) => {
      if (!prev) return prev;
      const updated = {
        ...prev,
        itinerary: prev.itinerary.map((d, i) =>
          i === dayIdx
            ? { ...d, activities: d.activities.filter((a) => a.id !== actId) }
            : d
        ),
      };
      recordRecentTrip(updated);
      return updated;
    });
  };

  const handleSaveActivityEdit = () => {
    if (!editingActivity) return;
    const { dayIdx, actId, title, description, timeSlot, costUSD } = editingActivity;
    setTrip((prev) => {
      const updated = {
        ...prev,
        itinerary: prev.itinerary.map((d, i) =>
          i === dayIdx
            ? {
                ...d,
                activities: d.activities.map((a) =>
                  a.id === actId
                    ? { ...a, title, description, timeSlot, costUSD: Number(costUSD) || 0 }
                    : a
                ),
              }
            : d
        ),
      };
      recordRecentTrip(updated);
      return updated;
    });
    setEditingActivity(null);
  };

  const handleAddActivity = (dayIdx) => {
    if (!newActivity.title.trim()) return;
    const baseCoords = trip?.weather?.lat
      ? [trip.weather.lat + 0.008, trip.weather.lon + 0.008]
      : [28.6139, 77.209];

    const created = {
      id: `custom-${customIdRef.current++}`,
      timeSlot: newActivity.timeSlot,
      title: newActivity.title.trim(),
      description:
        newActivity.description.trim() || "Custom stop added to your personal itinerary.",
      costUSD: Number(newActivity.costUSD) || 0,
      travelTime: newActivity.travelTime || "15 min transfer",
      category: "custom",
      coords: baseCoords,
    };

    setTrip((prev) => {
      const updated = {
        ...prev,
        itinerary: prev.itinerary.map((d, i) =>
          i === dayIdx ? { ...d, activities: [...d.activities, created] } : d
        ),
      };
      recordRecentTrip(updated);
      return updated;
    });

    setAddingToDayIdx(null);
    setNewActivity({
      title: "",
      description: "",
      timeSlot: "Afternoon",
      costUSD: 20,
      travelTime: "15 min walk",
    });
  };

  const handleDownloadJson = () => {
    if (!trip) return;
    const blob = new Blob([JSON.stringify(trip, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `safarnama-${trip.destination.toLowerCase().replace(/\s+/g, "-")}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const scrollToMap = (dayNum = "all", stopId = null) => {
    setSelectedDayMap(String(dayNum));
    if (stopId) setFocusedStopId(stopId);
    mapSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  if (loading) {
    return (
      <PageShell>
        <Navbar />
        <main className="flex-1 pt-32 pb-20 max-w-6xl mx-auto px-5 w-full">
          <div className="bg-white rounded-3xl border border-ivory-stone p-12 text-center shadow-soft animate-pulse">
            <Compass className="w-10 h-10 text-forest mx-auto mb-4 animate-spin" />
            <h2 className="font-serif text-2xl font-semibold text-charcoal">
              Assembling your itinerary...
            </h2>
            <p className="text-sm text-muted mt-2">
              Syncing weather conditions, daily routes, and local dining spots.
            </p>
          </div>
        </main>
        <Footer />
      </PageShell>
    );
  }

  if (!trip) {
    return (
      <PageShell>
        <Navbar />
        <main className="flex-1 pt-32 pb-20 px-5 flex items-center justify-center">
          <EmptyState
            title="No active itinerary yet"
            description="Launch the AI Trip Studio to generate a personalized day-by-day plan with live weather and interactive maps."
            actionLabel="Plan a New Trip"
            onAction={() => navigate("/planner")}
          />
        </main>
        <Footer />
      </PageShell>
    );
  }

  const tempC = trip.weather?.available ? trip.weather.tempC : null;
  const packingList =
    tempC !== null && tempC < 16
      ? ["Passport & ID", "Layered Warm Jacket", "Walking Boots", "Universal Adapter", "Camera"]
      : tempC !== null && tempC > 28
      ? ["Passport & ID", "Breathable Linen", "Polarized Sunglasses", "Sunscreen SPF 50", "Refillable Bottle"]
      : ["Passport & ID", "Light Rain Shell", "Comfort Sneakers", "Daypack", "Portable Charger"];

  return (
    <PageShell>
      <Navbar />

      <main className="flex-1 pt-[74px] pb-20">
        {/* ═══ DESTINATION OVERVIEW HERO ═══ */}
        <section className="relative h-[46vh] min-h-[360px] flex items-end overflow-hidden">
          <img
            src={trip.heroImage}
            alt={trip.destination}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src =
                "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1400&auto=format&fit=crop";
            }}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/25" />

          <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 pb-10 w-full text-white">
            <div className="flex flex-wrap items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-xs font-semibold uppercase tracking-wider">
                {trip.country}
              </span>
              <span className="px-3 py-1 rounded-full bg-sunset text-white text-xs font-semibold">
                {trip.daysCount} Days · {trip.travelType}
              </span>
              <span
                title={
                  trip.usedLiveBackend
                    ? "Generated via live backend API"
                    : "Backend unavailable — generated using curated destination fallback"
                }
                className={`px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md border ${
                  trip.usedLiveBackend
                    ? "bg-forest/90 border-sage/50 text-ivory"
                    : "bg-black/45 border-white/25 text-white/90"
                }`}
              >
                {trip.usedLiveBackend ? "Live AI Itinerary" : "Curated Fallback Preview"}
              </span>
              {trip.preferences?.slice(0, 3).map((pref) => (
                <span
                  key={pref}
                  className="px-3 py-1 rounded-full bg-black/35 backdrop-blur-sm text-xs text-white/90"
                >
                  {pref}
                </span>
              ))}
            </div>

            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
              <div>
                <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold leading-tight">
                  {trip.destination}
                </h1>
                <p className="text-white/85 text-sm sm:text-base mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                  {trip.departure && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-sunset" /> From {trip.departure}
                    </span>
                  )}
                  {trip.startDate && (
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-4 h-4 text-sage" /> {trip.startDate} → {trip.endDate}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-sage" /> {trip.travellers} Travellers
                  </span>
                </p>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant={isSaved ? "light" : "accent"}
                  size="sm"
                  onClick={handleSaveTrip}
                  iconRight={
                    isSaved ? <BookmarkCheck className="w-4 h-4" /> : <Bookmark className="w-4 h-4" />
                  }
                >
                  {isSaved ? "Saved to My Trips" : "Save Trip"}
                </Button>

                <button
                  type="button"
                  onClick={() => setEditMode((v) => !v)}
                  className={`px-4 py-2 rounded-full text-xs font-semibold border transition inline-flex items-center gap-1.5 ${
                    editMode
                      ? "bg-white text-forest border-white"
                      : "bg-white/15 backdrop-blur-md text-white border-white/25 hover:bg-white/25"
                  }`}
                >
                  <Pencil className="w-3.5 h-3.5" />
                  {editMode ? "Done Editing" : "Edit Itinerary"}
                </button>

                <button
                  type="button"
                  disabled={regenerating}
                  onClick={handleRegenerate}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-md text-white border border-white/25 hover:bg-white/25 transition inline-flex items-center gap-1.5 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${regenerating ? "animate-spin" : ""}`} />
                  {regenerating ? "Regenerating..." : "Regenerate"}
                </button>

                <button
                  type="button"
                  onClick={() => scrollToMap("all")}
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-md text-white border border-white/25 hover:bg-white/25 transition inline-flex items-center gap-1.5"
                >
                  <MapIcon className="w-3.5 h-3.5" /> Map
                </button>

                <button
                  type="button"
                  onClick={() =>
                    navigate("/share", {
                      state: {
                        destination: trip.destination,
                        days: trip.daysCount,
                        mood: trip.preferences?.[0],
                        story: `${trip.daysCount}-day ${trip.travelType.toLowerCase()} journey across ${trip.destination}.`,
                      },
                    })
                  }
                  className="px-4 py-2 rounded-full text-xs font-semibold bg-white/15 backdrop-blur-md text-white border border-white/25 hover:bg-white/25 transition inline-flex items-center gap-1.5"
                >
                  <Share2 className="w-3.5 h-3.5" /> Share
                </button>
              </div>
            </div>
          </div>
        </section>

        {/* Save confirmation banner */}
        <AnimatePresence>
          {saveToast && (
            <Motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="fixed top-24 right-6 z-50 bg-forest text-ivory px-5 py-3 rounded-2xl shadow-2xl border border-white/15 flex items-center gap-3 text-sm font-medium"
            >
              <BookmarkCheck className="w-4 h-4 text-sunset shrink-0" />
              <span>Saved to My Trips!</span>
              <button
                type="button"
                onClick={() => navigate("/my-trips")}
                className="text-xs font-semibold underline text-sage hover:text-white transition"
              >
                View Trips →
              </button>
            </Motion.div>
          )}
        </AnimatePresence>

        <div className="max-w-7xl mx-auto px-5 sm:px-8 mt-10 space-y-12">
          {/* ═══ EDITORIAL DESTINATION STORY ═══ */}
          <TripStory destination={trip.destination} />

          {/* ═══ SUMMARY METRICS & LIVE WEATHER ═══ */}
          <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {/* Budget Card */}
            <div className="bg-white rounded-2xl border border-ivory-stone p-5 shadow-soft flex flex-col justify-between">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-forest" /> Est. Total Budget
                </span>
                <select
                  aria-label="Currency"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  className="text-xs font-semibold bg-ivory border border-ivory-stone rounded-full px-2.5 py-1 outline-none cursor-pointer"
                >
                  {Object.keys(CURRENCY_RATES).map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div className="mt-3">
                <p className="font-serif text-3xl font-bold text-forest">
                  {formatCurrency(trip.estimatedTotalUSD || 950, currency)}
                </p>
                <p className="text-xs text-muted mt-1">
                  {trip.budgetTier} tier · {trip.travellers} guest{trip.travellers > 1 ? "s" : ""}
                </p>
              </div>
            </div>

            {/* Duration & Logistics */}
            <div className="bg-white rounded-2xl border border-ivory-stone p-5 shadow-soft flex flex-col justify-between">
              <span className="text-xs font-semibold uppercase tracking-wider text-muted flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-forest" /> Duration & Pace
              </span>
              <div className="mt-3">
                <p className="font-serif text-3xl font-bold text-charcoal">
                  {trip.daysCount} Days
                </p>
                <p className="text-xs text-muted mt-1">
                  {trip.accommodation || "Boutique Stay"} · {trip.transport || "Local Transit"}
                </p>
              </div>
            </div>

            {/* Live Weather Card */}
            <div className="md:col-span-2 bg-forest text-ivory rounded-2xl p-5 shadow-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-semibold uppercase tracking-wider text-sage flex items-center gap-1.5">
                  <CloudSun className="w-3.5 h-3.5 text-sunset" />{" "}
                  {trip.weather?.available
                    ? `${trip.weather.source || "Open-Meteo"} · ${trip.weather.city || trip.destination}`
                    : `Weather · ${trip.destination}`}
                </span>
                <div className="flex items-baseline gap-3 mt-2">
                  <span className="font-serif text-4xl font-bold">
                    {tempC !== null ? `${tempC}°C` : "—"}
                  </span>
                  <span className="text-sm text-ivory/85">
                    {trip.weather?.available
                      ? trip.weather.condition
                      : "Forecast unavailable offline"}
                  </span>
                </div>
                <p className="text-xs text-ivory/70 mt-1">
                  {tempC === null
                    ? "Connect online to load live Open-Meteo current conditions and 5-day forecast."
                    : tempC > 26
                    ? "Pack breathable fabrics, sunglasses, and hydrate between afternoon stops."
                    : tempC < 16
                    ? "Crisp air ahead—layer with a warm coat for sunrise & evening walks."
                    : "Ideal sightseeing climate—comfortable layers and walking shoes recommended."}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 sm:text-right border-t sm:border-t-0 sm:border-l border-white/15 pt-3 sm:pt-0 sm:pl-5 shrink-0">
                <div>
                  <span className="text-[11px] text-ivory/65 flex items-center sm:justify-end gap-1">
                    <Wind className="w-3 h-3" /> Wind
                  </span>
                  <p className="text-sm font-semibold mt-0.5">
                    {trip.weather?.windKph !== null && trip.weather?.windKph !== undefined
                      ? `${trip.weather.windKph} km/h`
                      : "—"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-ivory/65 flex items-center sm:justify-end gap-1">
                    <Droplets className="w-3 h-3" /> Humidity
                  </span>
                  <p className="text-sm font-semibold mt-0.5">
                    {trip.weather?.humidity !== null && trip.weather?.humidity !== undefined
                      ? `${trip.weather.humidity}%`
                      : "—"}
                  </p>
                </div>
                <div>
                  <span className="text-[11px] text-ivory/65 flex items-center sm:justify-end gap-1">
                    <Sun className="w-3 h-3" /> Feels Like
                  </span>
                  <p className="text-sm font-semibold mt-0.5">
                    {trip.weather?.feelsLikeC !== null && trip.weather?.feelsLikeC !== undefined
                      ? `${trip.weather.feelsLikeC}°C`
                      : "—"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          {/* ═══ BUDGET BREAKDOWN BAR ═══ */}
          {trip.budgetBreakdown && (
            <section className="bg-white rounded-2xl border border-ivory-stone p-5 sm:p-6 shadow-soft">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
                <h2 className="font-serif text-lg font-semibold text-charcoal">
                  Estimated Budget Breakdown
                </h2>
                <span className="text-xs text-muted">
                  Indicative planning estimates in {currency} ({trip.travellers} traveler
                  {trip.travellers > 1 ? "s" : ""})
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label: "Stay", value: trip.budgetBreakdown.stayUSD },
                  { label: "Food & Dining", value: trip.budgetBreakdown.foodUSD },
                  { label: "Activities", value: trip.budgetBreakdown.activitiesUSD },
                  { label: "Local Transit", value: trip.budgetBreakdown.localTransportUSD },
                ].map((item) => (
                  <div
                    key={item.label}
                    className="rounded-xl bg-ivory border border-ivory-stone px-4 py-3"
                  >
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-muted">
                      {item.label}
                    </p>
                    <p className="font-serif text-xl font-bold text-forest mt-1">
                      {formatCurrency(item.value || 0, currency)}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* ═══ DAY-WISE TIMELINE ═══ */}
          <section>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
              <div>
                <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sunset">
                  Day-by-Day Plan
                </span>
                <h2 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal mt-1">
                  Your Curated Itinerary
                </h2>
                <p className="text-xs text-muted mt-1">
                  Source:{" "}
                  <span className="font-semibold text-charcoal">
                    {trip.usedLiveBackend
                      ? `Live Gemini AI (${trip.aiModel || "gemini-2.5-flash"})`
                      : trip.aiNotice || "Curated Fallback Preview"}
                  </span>
                </p>
              </div>

              <div className="flex items-center gap-2.5">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleDownloadJson}
                  iconRight={<Download className="w-3.5 h-3.5" />}
                >
                  Export JSON
                </Button>
                <Button
                  variant={editMode ? "primary" : "secondary"}
                  size="sm"
                  onClick={() => setEditMode((v) => !v)}
                  iconRight={<Pencil className="w-3.5 h-3.5" />}
                >
                  {editMode ? "Finish Editing" : "Customize Stops"}
                </Button>
              </div>
            </div>

            <div className="space-y-10">
              {trip.itinerary.map((dayObj, dayIdx) => (
                <Motion.div
                  key={dayObj.day}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.1 }}
                  className="bg-white rounded-3xl border border-ivory-stone shadow-card overflow-hidden"
                >
                  {/* Day Header */}
                  <div className="px-6 sm:px-8 py-5 bg-ivory-warm border-b border-ivory-stone flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span className="px-3.5 py-1.5 rounded-full bg-forest text-ivory text-xs font-bold tracking-wider uppercase">
                        Day {dayObj.day}
                      </span>
                      <h3 className="font-serif text-xl sm:text-2xl font-semibold text-charcoal">
                        {dayObj.title}
                      </h3>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => scrollToMap(dayObj.day)}
                        className="text-xs font-semibold text-forest hover:text-sunset inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-ivory-stone transition"
                      >
                        <MapIcon className="w-3.5 h-3.5" /> View Day {dayObj.day} Route
                      </button>

                      {editMode && (
                        <button
                          type="button"
                          onClick={() => setAddingToDayIdx(addingToDayIdx === dayIdx ? null : dayIdx)}
                          className="text-xs font-semibold text-white bg-sunset hover:bg-sunset-dark inline-flex items-center gap-1 px-3 py-1.5 rounded-full transition"
                        >
                          <Plus className="w-3.5 h-3.5" /> Add Activity
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Add Activity Inline Drawer */}
                  {addingToDayIdx === dayIdx && (
                    <div className="p-6 bg-forest-tint/40 border-b border-ivory-stone">
                      <h4 className="text-sm font-semibold text-charcoal mb-3">
                        Add custom stop to Day {dayObj.day}
                      </h4>
                      <div className="grid sm:grid-cols-4 gap-3 mb-3">
                        <input
                          type="text"
                          placeholder="Place or activity name"
                          value={newActivity.title}
                          onChange={(e) => setNewActivity({ ...newActivity, title: e.target.value })}
                          className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-white border border-ivory-stone text-sm outline-none focus:border-forest"
                        />
                        <select
                          value={newActivity.timeSlot}
                          onChange={(e) =>
                            setNewActivity({ ...newActivity, timeSlot: e.target.value })
                          }
                          className="px-3.5 py-2.5 rounded-xl bg-white border border-ivory-stone text-sm outline-none"
                        >
                          <option>Morning</option>
                          <option>Afternoon</option>
                          <option>Evening</option>
                        </select>
                        <input
                          type="number"
                          placeholder="Est. cost (USD)"
                          value={newActivity.costUSD}
                          onChange={(e) =>
                            setNewActivity({ ...newActivity, costUSD: e.target.value })
                          }
                          className="px-3.5 py-2.5 rounded-xl bg-white border border-ivory-stone text-sm outline-none"
                        />
                      </div>
                      <div className="flex flex-col sm:flex-row gap-3">
                        <input
                          type="text"
                          placeholder="Short description..."
                          value={newActivity.description}
                          onChange={(e) =>
                            setNewActivity({ ...newActivity, description: e.target.value })
                          }
                          className="flex-1 px-3.5 py-2.5 rounded-xl bg-white border border-ivory-stone text-sm outline-none focus:border-forest"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={() => handleAddActivity(dayIdx)}>
                            Add Stop
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setAddingToDayIdx(null)}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Timeline Activities */}
                  <div className="p-6 sm:p-8">
                    <div className="relative pl-6 sm:pl-8 border-l-2 border-ivory-stone space-y-6">
                      {(dayObj.activities || []).map((act) => {
                        const SlotIcon = TIME_ICONS[act.timeSlot] || Compass;
                        const isEditingThis = editingActivity?.actId === act.id;

                        return (
                          <div key={act.id} className="relative group">
                            {/* Timeline node dot */}
                            <span className="absolute -left-[31px] sm:-left-[39px] top-1.5 w-3.5 h-3.5 rounded-full bg-sunset border-2 border-white shadow-sm" />

                            {isEditingThis ? (
                              <div className="bg-ivory rounded-2xl border border-forest/30 p-4 space-y-3">
                                <div className="grid sm:grid-cols-3 gap-3">
                                  <input
                                    type="text"
                                    value={editingActivity.title}
                                    onChange={(e) =>
                                      setEditingActivity({
                                        ...editingActivity,
                                        title: e.target.value,
                                      })
                                    }
                                    className="sm:col-span-2 px-3 py-2 rounded-xl bg-white border border-ivory-stone text-sm font-medium outline-none"
                                  />
                                  <select
                                    value={editingActivity.timeSlot}
                                    onChange={(e) =>
                                      setEditingActivity({
                                        ...editingActivity,
                                        timeSlot: e.target.value,
                                      })
                                    }
                                    className="px-3 py-2 rounded-xl bg-white border border-ivory-stone text-sm outline-none"
                                  >
                                    <option>Morning</option>
                                    <option>Afternoon</option>
                                    <option>Evening</option>
                                  </select>
                                </div>
                                <textarea
                                  rows={2}
                                  value={editingActivity.description}
                                  onChange={(e) =>
                                    setEditingActivity({
                                      ...editingActivity,
                                      description: e.target.value,
                                    })
                                  }
                                  className="w-full px-3 py-2 rounded-xl bg-white border border-ivory-stone text-sm outline-none"
                                />
                                <div className="flex items-center justify-between gap-3">
                                  <input
                                    type="number"
                                    value={editingActivity.costUSD}
                                    onChange={(e) =>
                                      setEditingActivity({
                                        ...editingActivity,
                                        costUSD: e.target.value,
                                      })
                                    }
                                    className="w-32 px-3 py-1.5 rounded-xl bg-white border border-ivory-stone text-sm outline-none"
                                  />
                                  <div className="flex gap-2">
                                    <button
                                      type="button"
                                      onClick={handleSaveActivityEdit}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-forest text-ivory text-xs font-semibold"
                                    >
                                      <Check className="w-3.5 h-3.5" /> Save
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() => setEditingActivity(null)}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white border border-ivory-stone text-xs font-semibold"
                                    >
                                      <X className="w-3.5 h-3.5" /> Cancel
                                    </button>
                                  </div>
                                </div>
                              </div>
                            ) : (
                              <div className="bg-ivory/50 hover:bg-ivory transition rounded-2xl p-4 sm:p-5 border border-ivory-stone/80 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                <div className="space-y-1.5">
                                  <div className="flex flex-wrap items-center gap-2">
                                    <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wider text-sunset">
                                      <SlotIcon className="w-3.5 h-3.5" /> {act.timeSlot}
                                    </span>
                                    <span className="text-ivory-stone">•</span>
                                    <span className="inline-flex items-center gap-1 text-xs text-muted">
                                      <Clock className="w-3 h-3" /> {act.travelTime}
                                    </span>
                                  </div>

                                  <h4 className="font-serif text-lg sm:text-xl font-semibold text-charcoal">
                                    {act.title}
                                  </h4>
                                  <p className="text-sm text-muted leading-relaxed max-w-2xl">
                                    {act.description}
                                  </p>
                                </div>

                                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-2 shrink-0">
                                  <span className="px-3 py-1 rounded-full bg-forest-tint text-forest text-xs font-semibold">
                                    {act.costUSD ? formatCurrency(act.costUSD, currency) : "Free Entry"}
                                  </span>

                                  <div className="flex items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => scrollToMap(dayObj.day, act.id)}
                                      className="text-xs font-medium text-forest hover:text-sunset px-2.5 py-1 rounded-full hover:bg-white transition"
                                    >
                                      Locate
                                    </button>

                                    {editMode && (
                                      <>
                                        <button
                                          type="button"
                                          aria-label="Edit activity"
                                          onClick={() =>
                                            setEditingActivity({
                                              dayIdx,
                                              actId: act.id,
                                              title: act.title,
                                              description: act.description,
                                              timeSlot: act.timeSlot,
                                              costUSD: act.costUSD,
                                            })
                                          }
                                          className="p-1.5 rounded-full bg-white border border-ivory-stone text-charcoal hover:text-forest"
                                        >
                                          <Pencil className="w-3.5 h-3.5" />
                                        </button>
                                        <button
                                          type="button"
                                          aria-label="Remove activity"
                                          onClick={() => handleRemoveActivity(dayIdx, act.id)}
                                          className="p-1.5 rounded-full bg-white border border-ivory-stone text-sunset-dark hover:bg-sunset-tint"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Day Footer: Food, Stay, Tip */}
                    <div className="grid sm:grid-cols-3 gap-4 mt-7 pt-6 border-t border-ivory-stone text-xs">
                      <div className="flex items-start gap-2.5">
                        <Utensils className="w-4 h-4 text-sunset shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-charcoal uppercase tracking-wider text-[11px]">
                            Food Picks
                          </p>
                          <p className="text-muted mt-0.5">
                            {dayObj.food?.join(" · ") || "Local heritage kitchens"}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <BedDouble className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-charcoal uppercase tracking-wider text-[11px]">
                            Stay Suggestion
                          </p>
                          <p className="text-muted mt-0.5">
                            {dayObj.stay || trip.accommodation}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5">
                        <Lightbulb className="w-4 h-4 text-sunset shrink-0 mt-0.5" />
                        <div>
                          <p className="font-semibold text-charcoal uppercase tracking-wider text-[11px]">
                            Local Tip
                          </p>
                          <p className="text-muted mt-0.5">{dayObj.tips}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </Motion.div>
              ))}
            </div>
          </section>

          {/* ═══ INTERACTIVE LEAFLET MAP ═══ */}
          <section ref={mapSectionRef} className="scroll-mt-24">
            <InteractiveItineraryMap
              itinerary={trip.itinerary}
              currency={currency}
              selectedDayFilter={selectedDayMap}
              onSelectDayFilter={setSelectedDayMap}
              focusedActivityId={focusedStopId}
            />
          </section>

          {/* ═══ CURATED FOOD, STAYS & PACKING RECOMMENDATIONS ═══ */}
          <section className="grid md:grid-cols-3 gap-6">
            {/* Culinary Spots */}
            <div className="bg-white rounded-2xl border border-ivory-stone p-6 shadow-soft">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sunset mb-4">
                <Utensils className="w-4 h-4" /> Recommended Dining
              </div>
              <div className="space-y-4">
                {(trip.foodSpots || []).map((spot) => (
                  <div
                    key={spot.name}
                    className="flex items-center justify-between pb-3 border-b border-ivory-stone last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="font-semibold text-sm text-charcoal">{spot.name}</p>
                      <p className="text-xs text-muted">{spot.cuisine}</p>
                    </div>
                    <span className="text-xs font-semibold text-forest bg-forest-tint px-2.5 py-1 rounded-full">
                      {spot.price}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Stay Suggestions */}
            <div className="bg-white rounded-2xl border border-ivory-stone p-6 shadow-soft">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest mb-4">
                <BedDouble className="w-4 h-4" /> Where to Stay
              </div>
              <div className="space-y-4">
                {(trip.accommodations || []).map((acc) => (
                  <div
                    key={acc.name}
                    className="flex items-center justify-between pb-3 border-b border-ivory-stone last:border-b-0 last:pb-0"
                  >
                    <div>
                      <p className="font-semibold text-sm text-charcoal">{acc.name}</p>
                      <p className="text-xs text-muted">
                        {acc.tier} · {acc.area}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-charcoal">
                      {acc.pricePerNight}/nt
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Interactive Packing Checklist */}
            <div className="bg-white rounded-2xl border border-ivory-stone p-6 shadow-soft">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest mb-4">
                <CheckSquare className="w-4 h-4" /> Weather Packing List
              </div>
              <div className="space-y-2.5">
                {packingList.map((item) => {
                  const checked = checkedPacking.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setCheckedPacking((prev) =>
                          prev.includes(item)
                            ? prev.filter((x) => x !== item)
                            : [...prev, item]
                        )
                      }
                      className="w-full flex items-center gap-3 text-left text-sm py-1.5"
                    >
                      <span
                        className={`w-5 h-5 rounded-md border flex items-center justify-center transition ${
                          checked
                            ? "bg-forest border-forest text-ivory"
                            : "border-ivory-stone bg-ivory"
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span className={checked ? "line-through text-muted" : "text-charcoal"}>
                        {item}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
          {/* ═══ OUTFIT NOTES, PLAYLIST & NEARBY DISCOVERY ═══ */}
          <section className="grid lg:grid-cols-2 gap-6">
            <OutfitSuggestions
              mood={trip.preferences?.[0] || "Adventure"}
              tempC={tempC ?? 24}
            />
            <MusicPlaylist
              mood={trip.preferences?.[0] || "Adventure"}
              destination={trip.destination}
            />
          </section>

          <section>
            <NearbyAttractionsMap
              lat={trip.weather?.lat || 28.6139}
              lon={trip.weather?.lon || 77.209}
            />
          </section>
        </div>
      </main>

      <Footer />
    </PageShell>
  );
}
