import { useEffect, useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { AnimatePresence, motion as Motion } from "framer-motion";
import {
  MapPin,
  Search,
  Calendar,
  Users,
  Compass,
  Mountain,
  Coffee,
  Landmark,
  Utensils,
  Trees,
  ShoppingBag,
  Gem,
  Wallet,
  Building2,
  Train,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Check,
  PlaneTakeoff,
  Loader2,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Button, PageShell } from "../components/ui/Primitives";
import { DESTINATIONS } from "../data/destinations";
import { CURRENCY_RATES, formatCurrency, generateTripPlan } from "../services/tripService";
import { useSafarnama } from "../context/SafarnamaContext";

const STEP_LABELS = [
  { id: 1, title: "Destination", subtitle: "Where are we heading?" },
  { id: 2, title: "Travel Details", subtitle: "Dates, origin & group" },
  { id: 3, title: "Preferences", subtitle: "Shape your pace" },
  { id: 4, title: "Budget & Stay", subtitle: "Comfort & logistics" },
  { id: 5, title: "Generate Trip", subtitle: "Crafting your route" },
];

const PREFERENCE_OPTIONS = [
  { id: "Adventure", label: "Adventure", icon: Mountain, desc: "Trails, ridges & active days" },
  { id: "Relaxation", label: "Relaxation", icon: Coffee, desc: "Unhurried mornings & spas" },
  { id: "Culture & Heritage", label: "Culture & Heritage", icon: Landmark, desc: "Temples, forts & museums" },
  { id: "Food Exploration", label: "Food Exploration", icon: Utensils, desc: "Markets & regional kitchens" },
  { id: "Nature", label: "Nature", icon: Trees, desc: "Valleys, lakes & coastlines" },
  { id: "Shopping", label: "Shopping", icon: ShoppingBag, desc: "Artisan studios & bazaars" },
  { id: "Luxury", label: "Luxury", icon: Gem, desc: "Boutique suites & fine dining" },
  { id: "Budget Travel", label: "Budget Travel", icon: Wallet, desc: "Smart value & local transit" },
];

const TRAVEL_TYPES = ["Solo", "Couple", "Family", "Friends", "Workation"];
const INTEREST_TAGS = [
  "Photography",
  "Hidden Cafés",
  "Sunrise Views",
  "Local Markets",
  "Beaches & Coves",
  "Mountain Trails",
];
const ACCOMMODATIONS = [
  "Boutique Hotel",
  "Luxury Resort",
  "Heritage Haveli / Ryokan",
  "Eco Homestay",
];
const TRANSPORTS = [
  "Local & Private Transfers",
  "Scenic Rail & Metro",
  "Self-Drive Rental",
  "Walking & Cycles",
];

const GENERATION_MESSAGES = [
  "Analyzing destination geography & daylight windows...",
  "Querying live WeatherAPI conditions & seasonal patterns...",
  "Curating morning, afternoon, and twilight stops...",
  "Calculating commute durations and local dining pairings...",
  "Polishing your interactive route map & budget breakdown...",
];

export default function Planner() {
  const location = useLocation();
  const navigate = useNavigate();
  const { recordRecentTrip, user } = useSafarnama();

  const initialState = location.state || {};

  const [step, setStep] = useState(1);
  const [destination, setDestination] = useState(initialState.destination || "");
  const [departure, setDeparture] = useState(initialState.departure || user.city || "Mumbai");
  const [startDate, setStartDate] = useState(initialState.startDate || "2027-03-10");
  const [endDate, setEndDate] = useState(initialState.endDate || "2027-03-14");
  const [travellers, setTravellers] = useState(initialState.travellers || 2);
  const [travelType, setTravelType] = useState("Couple");
  const [preferences, setPreferences] = useState(
    initialState.mood ? [initialState.mood] : ["Culture & Heritage", "Nature"]
  );
  const [interests, setInterests] = useState(["Photography", "Sunrise Views"]);
  const [currency, setCurrency] = useState("INR");
  const [budgetAmountUSD, setBudgetAmountUSD] = useState(950);
  const [accommodation, setAccommodation] = useState("Boutique Hotel");
  const [transport, setTransport] = useState("Local & Private Transfers");
  const [error, setError] = useState("");

  const [generating, setGenerating] = useState(false);
  const [genProgress, setGenProgress] = useState(12);
  const [genMsgIdx, setGenMsgIdx] = useState(0);

  const daysCount = useMemo(() => {
    if (!startDate || !endDate) return 4;
    const diff = Math.round((new Date(endDate) - new Date(startDate)) / 86400000) + 1;
    return Math.max(1, Math.min(14, diff || 4));
  }, [startDate, endDate]);

  const budgetTier = useMemo(() => {
    if (budgetAmountUSD < 550) return "Budget";
    if (budgetAmountUSD > 1650) return "Luxury";
    return "Balanced";
  }, [budgetAmountUSD]);

  const matchingDestinations = useMemo(() => {
    if (!destination.trim()) return DESTINATIONS.slice(0, 6);
    const q = destination.toLowerCase();
    const hits = DESTINATIONS.filter(
      (d) => d.name.toLowerCase().includes(q) || d.country.toLowerCase().includes(q)
    );
    return hits.length ? hits : DESTINATIONS.slice(0, 4);
  }, [destination]);

  useEffect(() => {
    if (!generating) return;
    const msgTimer = setInterval(() => {
      setGenMsgIdx((i) => (i + 1) % GENERATION_MESSAGES.length);
    }, 850);
    const progTimer = setInterval(() => {
      setGenProgress((p) => (p < 92 ? p + 9 : p));
    }, 380);
    return () => {
      clearInterval(msgTimer);
      clearInterval(progTimer);
    };
  }, [generating]);

  const togglePreference = (id) => {
    setPreferences((prev) =>
      prev.includes(id) ? (prev.length > 1 ? prev.filter((p) => p !== id) : prev) : [...prev, id]
    );
  };

  const toggleInterest = (tag) => {
    setInterests((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleNext = () => {
    setError("");
    if (step === 1 && !destination.trim()) {
      setError("Please enter or pick a destination to continue.");
      return;
    }
    if (step === 2 && startDate && endDate && new Date(endDate) < new Date(startDate)) {
      setError("End date must be on or after your start date.");
      return;
    }
    if (step < 4) {
      setStep((s) => s + 1);
    } else if (step === 4) {
      startGeneration();
    }
  };

  const startGeneration = async () => {
    setStep(5);
    setGenerating(true);
    setGenProgress(15);

    const minDelay = new Promise((res) => setTimeout(res, 2200));
    const planPromise = generateTripPlan({
      destination: destination.trim(),
      departure,
      startDate,
      endDate,
      days: daysCount,
      travellers,
      travelType,
      preferences: [...preferences, ...interests].slice(0, 8),
      budgetTier,
      budgetAmountUSD,
      currency,
      accommodation,
      transport,
    });

    const [, trip] = await Promise.all([minDelay, planPromise]);
    setGenProgress(100);
    recordRecentTrip(trip);

    setTimeout(() => {
      navigate("/results", { state: { trip } });
    }, 400);
  };

  return (
    <PageShell>
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-5xl mx-auto px-5 sm:px-8">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-forest-tint text-forest text-xs font-semibold uppercase tracking-widest mb-3">
              <Sparkles className="w-3.5 h-3.5 text-sunset" /> AI Trip Studio
            </span>
            <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold text-charcoal">
              Craft your personalized journey
            </h1>
            <p className="text-muted text-sm sm:text-base mt-2.5">
              A calm, five-step studio that turns your travel instincts into a mapped, budget-smart
              itinerary.
            </p>
          </div>

          {/* Stepper Indicator */}
          <div className="mb-10">
            <div className="grid grid-cols-5 gap-2 sm:gap-4">
              {STEP_LABELS.map((item) => {
                const done = step > item.id;
                const active = step === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    disabled={generating || item.id === 5 || item.id > step}
                    onClick={() => item.id < step && setStep(item.id)}
                    className="text-left group disabled:cursor-default"
                  >
                    <div
                      className={`h-1.5 rounded-full mb-2.5 transition-all duration-300 ${
                        done
                          ? "bg-forest"
                          : active
                          ? "bg-sunset"
                          : "bg-ivory-stone"
                      }`}
                    />
                    <div className="flex items-center gap-1.5">
                      <span
                        className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 ${
                          done
                            ? "bg-forest text-ivory"
                            : active
                            ? "bg-sunset text-white"
                            : "bg-ivory-warm text-muted"
                        }`}
                      >
                        {done ? <Check className="w-3 h-3" /> : item.id}
                      </span>
                      <span
                        className={`text-xs font-semibold truncate hidden sm:inline ${
                          active ? "text-charcoal" : done ? "text-forest" : "text-muted"
                        }`}
                      >
                        {item.title}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Main Wizard Card */}
          <div className="bg-white rounded-3xl border border-ivory-stone shadow-editorial p-6 sm:p-10">
            <AnimatePresence mode="wait">
              {/* STEP 1: DESTINATION */}
              {step === 1 && (
                <Motion.div
                  key="step-1"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="mb-6">
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal">
                      Where does your curiosity lead?
                    </h2>
                    <p className="text-sm text-muted mt-1">
                      Search any city, island, or mountain region—or start from a curated pick below.
                    </p>
                  </div>

                  {/* Search Input */}
                  <div className="relative mb-7">
                    <div className="flex items-center gap-3 px-5 py-4 rounded-2xl bg-ivory border-2 border-ivory-stone focus-within:border-forest transition">
                      <Search className="w-5 h-5 text-forest shrink-0" />
                      <input
                        type="text"
                        value={destination}
                        onChange={(e) => {
                          setDestination(e.target.value);
                          setError("");
                        }}
                        placeholder="Type a destination (e.g., Bali, Kyoto, Jaipur, Paris, Manali...)"
                        className="w-full bg-transparent text-base font-medium text-charcoal placeholder-muted/70 outline-none"
                      />
                      {destination && (
                        <button
                          type="button"
                          onClick={() => setDestination("")}
                          className="text-xs text-muted hover:text-charcoal font-medium"
                        >
                          Clear
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Curated Grid */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-xs font-semibold uppercase tracking-widest text-muted">
                        {destination.trim() ? "Matching Destinations" : "Popular Destinations"}
                      </span>
                      <span className="text-xs text-forest font-medium">
                        Click to select
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      {matchingDestinations.map((d) => {
                        const selected = destination.toLowerCase() === d.name.toLowerCase();
                        return (
                          <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                              setDestination(d.name);
                              setError("");
                            }}
                            className={`group text-left rounded-2xl p-3 border transition-all flex items-center gap-3.5 ${
                              selected
                                ? "border-forest bg-forest-tint/60 ring-2 ring-forest/20"
                                : "border-ivory-stone bg-ivory/50 hover:bg-white hover:border-forest/40"
                            }`}
                          >
                            <img
                              src={d.image}
                              alt={d.name}
                              className="w-16 h-16 rounded-xl object-cover shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center justify-between gap-2">
                                <p className="font-serif text-lg font-semibold text-charcoal truncate">
                                  {d.name}
                                </p>
                                {selected && (
                                  <span className="w-5 h-5 rounded-full bg-forest text-ivory flex items-center justify-center shrink-0">
                                    <Check className="w-3 h-3" />
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-muted">{d.country}</p>
                              <p className="text-[11px] font-semibold text-forest mt-1">
                                {d.bestTime} · {d.estimatedBudget.INR}
                              </p>
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </Motion.div>
              )}

              {/* STEP 2: TRAVEL DETAILS */}
              {step === 2 && (
                <Motion.div
                  key="step-2"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="mb-7">
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal">
                      Set your dates & companions
                    </h2>
                    <p className="text-sm text-muted mt-1">
                      Planning <span className="font-semibold text-forest">{destination}</span> — let’s
                      align travel timing and group dynamics.
                    </p>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-6 mb-7">
                    {/* Departure */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                        Departure City
                      </label>
                      <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-ivory border border-ivory-stone focus-within:border-forest transition">
                        <PlaneTakeoff className="w-4 h-4 text-forest shrink-0" />
                        <input
                          type="text"
                          value={departure}
                          onChange={(e) => setDeparture(e.target.value)}
                          placeholder="e.g. Mumbai, New Delhi, London"
                          className="w-full bg-transparent text-sm font-medium text-charcoal outline-none"
                        />
                      </div>
                    </div>

                    {/* Travellers stepper */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                        Number of Travellers
                      </label>
                      <div className="flex items-center justify-between px-4 py-2.5 rounded-xl bg-ivory border border-ivory-stone">
                        <div className="flex items-center gap-2.5 text-sm font-medium text-charcoal">
                          <Users className="w-4 h-4 text-forest" />
                          <span>
                            {travellers} {travellers === 1 ? "Traveller" : "Travellers"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setTravellers((t) => Math.max(1, t - 1))}
                            className="w-8 h-8 rounded-full bg-white border border-ivory-stone font-bold text-charcoal hover:border-forest transition"
                          >
                            -
                          </button>
                          <button
                            type="button"
                            onClick={() => setTravellers((t) => Math.min(16, t + 1))}
                            className="w-8 h-8 rounded-full bg-white border border-ivory-stone font-bold text-charcoal hover:border-forest transition"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Start Date */}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2">
                        Start Date
                      </label>
                      <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-ivory border border-ivory-stone focus-within:border-forest transition">
                        <Calendar className="w-4 h-4 text-forest shrink-0" />
                        <input
                          type="date"
                          value={startDate}
                          onChange={(e) => setStartDate(e.target.value)}
                          className="w-full bg-transparent text-sm font-medium text-charcoal outline-none"
                        />
                      </div>
                    </div>

                    {/* End Date */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <label className="text-xs font-semibold uppercase tracking-wider text-muted">
                          End Date
                        </label>
                        <span className="text-xs font-semibold text-sunset">
                          {daysCount} {daysCount === 1 ? "Day" : "Days"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 px-4 py-3.5 rounded-xl bg-ivory border border-ivory-stone focus-within:border-forest transition">
                        <Calendar className="w-4 h-4 text-forest shrink-0" />
                        <input
                          type="date"
                          value={endDate}
                          onChange={(e) => setEndDate(e.target.value)}
                          className="w-full bg-transparent text-sm font-medium text-charcoal outline-none"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Travel Type */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                      Travel Style
                    </label>
                    <div className="flex flex-wrap gap-2.5">
                      {TRAVEL_TYPES.map((type) => (
                        <button
                          key={type}
                          type="button"
                          onClick={() => setTravelType(type)}
                          className={`px-5 py-2.5 rounded-full text-sm font-medium border transition ${
                            travelType === type
                              ? "bg-forest text-ivory border-forest shadow-soft"
                              : "bg-ivory text-charcoal border-ivory-stone hover:border-forest/40"
                          }`}
                        >
                          {type}
                        </button>
                      ))}
                    </div>
                  </div>
                </Motion.div>
              )}

              {/* STEP 3: PREFERENCES */}
              {step === 3 && (
                <Motion.div
                  key="step-3"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="mb-7">
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal">
                      What makes a day memorable for you?
                    </h2>
                    <p className="text-sm text-muted mt-1">
                      Select one or more themes—our AI balances morning, afternoon, and evening
                      stops around them.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 mb-7">
                    {PREFERENCE_OPTIONS.map((pref) => {
                      const Icon = pref.icon;
                      const active = preferences.includes(pref.id);
                      return (
                        <button
                          key={pref.id}
                          type="button"
                          onClick={() => togglePreference(pref.id)}
                          className={`text-left p-4 rounded-2xl border transition-all flex flex-col justify-between min-h-[124px] ${
                            active
                              ? "bg-forest text-ivory border-forest shadow-editorial"
                              : "bg-ivory/70 text-charcoal border-ivory-stone hover:bg-white hover:border-forest/40"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <div
                              className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                                active ? "bg-white/15 text-sunset" : "bg-forest-tint text-forest"
                              }`}
                            >
                              <Icon className="w-4 h-4" />
                            </div>
                            {active && <Check className="w-4 h-4 text-sage" />}
                          </div>
                          <div className="mt-3">
                            <p className="text-sm font-semibold">{pref.label}</p>
                            <p
                              className={`text-xs mt-0.5 ${
                                active ? "text-ivory/75" : "text-muted"
                              }`}
                            >
                              {pref.desc}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  {/* Specific Interests */}
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2.5">
                      Specific Interests
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {INTEREST_TAGS.map((tag) => {
                        const selected = interests.includes(tag);
                        return (
                          <button
                            key={tag}
                            type="button"
                            onClick={() => toggleInterest(tag)}
                            className={`px-4 py-2 rounded-full text-xs font-semibold border transition ${
                              selected
                                ? "bg-sunset text-white border-sunset shadow-soft"
                                : "bg-ivory text-charcoal border-ivory-stone hover:border-forest/40"
                            }`}
                          >
                            {tag}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </Motion.div>
              )}

              {/* STEP 4: BUDGET & STAY */}
              {step === 4 && (
                <Motion.div
                  key="step-4"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.25 }}
                >
                  <div className="mb-7">
                    <h2 className="font-serif text-2xl sm:text-3xl font-semibold text-charcoal">
                      Budget, comfort & how you move
                    </h2>
                    <p className="text-sm text-muted mt-1">
                      Fine-tune your target budget and stay style before we assemble the timeline.
                    </p>
                  </div>

                  {/* Budget Slider + Currency */}
                  <div className="bg-ivory rounded-2xl border border-ivory-stone p-6 mb-7">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-5">
                      <div>
                        <span className="text-xs font-semibold uppercase tracking-wider text-muted">
                          Estimated Trip Budget
                        </span>
                        <div className="flex items-baseline gap-3 mt-1">
                          <span className="font-serif text-3xl font-bold text-forest">
                            {formatCurrency(budgetAmountUSD, currency)}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full bg-sunset-tint text-sunset text-xs font-semibold">
                            {budgetTier} Pace
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 bg-white p-1 rounded-full border border-ivory-stone self-start">
                        {Object.keys(CURRENCY_RATES).map((code) => (
                          <button
                            key={code}
                            type="button"
                            onClick={() => setCurrency(code)}
                            className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                              currency === code
                                ? "bg-forest text-ivory"
                                : "text-muted hover:text-charcoal"
                            }`}
                          >
                            {code}
                          </button>
                        ))}
                      </div>
                    </div>

                    <input
                      type="range"
                      min={250}
                      max={3500}
                      step={50}
                      value={budgetAmountUSD}
                      onChange={(e) => setBudgetAmountUSD(Number(e.target.value))}
                      aria-label="Target budget slider"
                      className="w-full accent-[#173F35] cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-muted mt-2 font-medium">
                      <span>Value ({formatCurrency(250, currency)})</span>
                      <span>Balanced ({formatCurrency(1100, currency)})</span>
                      <span>Indulgent ({formatCurrency(3500, currency)})</span>
                    </div>
                  </div>

                  {/* Stay & Transport */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                        <Building2 className="w-3.5 h-3.5 text-forest" /> Accommodation Preference
                      </label>
                      <div className="space-y-2">
                        {ACCOMMODATIONS.map((acc) => (
                          <button
                            key={acc}
                            type="button"
                            onClick={() => setAccommodation(acc)}
                            className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between transition ${
                              accommodation === acc
                                ? "bg-forest-tint border-forest text-forest font-semibold"
                                : "bg-ivory/60 border-ivory-stone text-charcoal hover:bg-white"
                            }`}
                          >
                            <span>{acc}</span>
                            {accommodation === acc && <Check className="w-4 h-4 text-forest" />}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-muted mb-3">
                        <Train className="w-3.5 h-3.5 text-forest" /> Transportation Preference
                      </label>
                      <div className="space-y-2">
                        {TRANSPORTS.map((tr) => (
                          <button
                            key={tr}
                            type="button"
                            onClick={() => setTransport(tr)}
                            className={`w-full text-left px-4 py-3 rounded-xl border text-sm font-medium flex items-center justify-between transition ${
                              transport === tr
                                ? "bg-forest-tint border-forest text-forest font-semibold"
                                : "bg-ivory/60 border-ivory-stone text-charcoal hover:bg-white"
                            }`}
                          >
                            <span>{tr}</span>
                            {transport === tr && <Check className="w-4 h-4 text-forest" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </Motion.div>
              )}

              {/* STEP 5: GENERATE TRIP LOADING STATE */}
              {step === 5 && (
                <Motion.div
                  key="step-5"
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="py-10 text-center max-w-lg mx-auto"
                >
                  <div className="w-20 h-20 rounded-3xl bg-forest text-ivory flex items-center justify-center mx-auto mb-6 shadow-editorial relative">
                    <Compass className="w-9 h-9 animate-spin" style={{ animationDuration: "5s" }} />
                    <span className="absolute -top-1.5 -right-1.5 w-6 h-6 rounded-full bg-sunset text-white flex items-center justify-center shadow">
                      <Sparkles className="w-3.5 h-3.5" />
                    </span>
                  </div>

                  <h2 className="font-serif text-3xl font-bold text-charcoal mb-2">
                    Designing your {destination} itinerary
                  </h2>
                  <p className="text-sm text-muted min-h-[24px] transition-all">
                    {GENERATION_MESSAGES[genMsgIdx]}
                  </p>

                  {/* Progress bar */}
                  <div className="w-full h-2.5 bg-ivory-warm rounded-full overflow-hidden mt-7 mb-4 border border-ivory-stone">
                    <Motion.div
                      animate={{ width: `${genProgress}%` }}
                      transition={{ duration: 0.35 }}
                      className="h-full bg-gradient-to-r from-forest via-forest-light to-sunset rounded-full"
                    />
                  </div>

                  <div className="flex items-center justify-center gap-4 text-xs text-muted mt-4">
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-forest" /> {daysCount} Days
                    </span>
                    <span>•</span>
                    <span>{travellers} Guests</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin" /> {genProgress}%
                    </span>
                  </div>
                </Motion.div>
              )}
            </AnimatePresence>

            {/* Error Notice */}
            {error && (
              <div className="mt-5 px-4 py-3 rounded-xl bg-sunset-tint border border-sunset/30 text-sunset-dark text-sm font-medium">
                {error}
              </div>
            )}

            {/* Wizard Footer Navigation */}
            {step < 5 && (
              <div className="mt-9 pt-6 border-t border-ivory-stone flex items-center justify-between gap-4">
                {step > 1 ? (
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setError("");
                      setStep((s) => s - 1);
                    }}
                  >
                    <ArrowLeft className="w-4 h-4" /> Back
                  </Button>
                ) : (
                  <div className="text-xs text-muted hidden sm:block">
                    Step 1 of 4 · Takes less than a minute
                  </div>
                )}

                <Button
                  type="button"
                  variant={step === 4 ? "accent" : "primary"}
                  size="lg"
                  onClick={handleNext}
                  iconRight={
                    step === 4 ? <Sparkles className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />
                  }
                >
                  {step === 4 ? "Generate My Trip" : "Continue"}
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </PageShell>
  );
}
