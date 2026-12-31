import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion as Motion, AnimatePresence } from "framer-motion";
import {
  MapPin,
  Calendar,
  Users,
  Sparkles,
  Compass,
  CloudSun,
  Wallet,
  Map as MapIcon,
  FolderKanban,
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Star,
  Quote,
  CheckCircle2,
  Wand2,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import DestinationCard from "../components/DestinationCard";
import { Button, SectionHeader } from "../components/ui/Primitives";
import { DESTINATIONS } from "../data/destinations";

const HERO_IMAGE =
  "https://images.unsplash.com/photo-1506929562872-bb421503ef21?q=80&w=2070&auto=format&fit=crop";

const FEATURES = [
  {
    icon: Sparkles,
    title: "AI-Powered Itineraries",
    desc: "Day-by-day schedules thoughtfully paced around morning light, transit flow, and evening energy.",
  },
  {
    icon: Compass,
    title: "Personalized Recommendations",
    desc: "Tailored stays, hidden alley cafés, and cultural landmarks matched to your travel style.",
  },
  {
    icon: Wallet,
    title: "Smart Budget Planning",
    desc: "Transparent cost breakdowns across INR, USD, EUR, and GBP so every day stays effortlessly balanced.",
  },
  {
    icon: CloudSun,
    title: "Weather-Aware Suggestions",
    desc: "Live WeatherAPI forecasts integrated with packing, outfit, and outdoor activity timing.",
  },
  {
    icon: MapIcon,
    title: "Interactive Route Maps",
    desc: "Explore Leaflet pins, day-wise route polylines, and nearby points of interest in one synced canvas.",
  },
  {
    icon: FolderKanban,
    title: "Effortless Trip Management",
    desc: "Save upcoming journeys, adjust activities inline, bookmark dream destinations, and share trip cards.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Tell us where you want to go",
    desc: "Pick a dream destination, travel dates, group size, and the pace that feels right for this chapter.",
    image:
      "https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=900&auto=format&fit=crop",
  },
  {
    num: "02",
    title: "Let AI design your itinerary",
    desc: "Safarnama weaves live weather, local culinary gems, commute times, and balanced budgets into a cohesive plan.",
    image:
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=900&auto=format&fit=crop",
  },
  {
    num: "03",
    title: "Explore, customize & enjoy",
    desc: "Fine-tune stops, filter routes on the interactive map, save to My Trips, and travel with calm confidence.",
    image:
      "https://images.unsplash.com/photo-1530789253388-582c481c54b0?q=80&w=900&auto=format&fit=crop",
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Safarnama turned five scattered bookmarks into a calm, realistic Kyoto itinerary—complete with train times between Fushimi Inari and Nishiki Market.",
    name: "Ananya Kapoor",
    role: "Architectural Designer · 5 days in Kyoto",
    avatar:
      "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=300&auto=format&fit=crop",
    rating: 5,
  },
  {
    quote:
      "The budget breakdown and weather-aware packing notes saved us in Bali. Everything felt curated by a well-traveled friend rather than an algorithm.",
    name: "Rohan & Meera Nair",
    role: "Product Founders · 6 days in Bali",
    avatar:
      "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=300&auto=format&fit=crop",
    rating: 5,
  },
  {
    quote:
      "Seeing every day plotted on the map with morning, afternoon, and evening timings made our Jaipur family trip effortless from day one.",
    name: "Vikramaditya Sen",
    role: "Photographer · 4 days in Jaipur",
    avatar:
      "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=300&auto=format&fit=crop",
    rating: 5,
  },
];

export default function Landing() {
  const navigate = useNavigate();
  const carouselRef = useRef(null);

  const [destination, setDestination] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [startDate, setStartDate] = useState("2027-02-14");
  const [endDate, setEndDate] = useState("2027-02-18");
  const [travellers, setTravellers] = useState(2);

  const filteredDestinations = destination.trim()
    ? DESTINATIONS.filter(
        (d) =>
          d.name.toLowerCase().includes(destination.toLowerCase()) ||
          d.country.toLowerCase().includes(destination.toLowerCase())
      )
    : DESTINATIONS.slice(0, 5);

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    navigate("/planner", {
      state: {
        destination: destination.trim() || "Bali",
        startDate,
        endDate,
        travellers,
      },
    });
  };

  const scrollCarousel = (dir) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({ left: dir * 360, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-ivory text-charcoal flex flex-col">
      <Navbar transparentOnTop />

      {/* ═══ HERO SECTION ═══ */}
      <section className="relative min-h-[94vh] flex items-center pt-24 pb-20 overflow-hidden">
        {/* Cinematic Background */}
        <div
          className="absolute inset-0 bg-cover bg-center scale-[1.02]"
          style={{ backgroundImage: `url(${HERO_IMAGE})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/65 via-black/45 to-[#173F35]/80" />

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full">
          <div className="grid lg:grid-cols-12 gap-10 items-center">
            {/* Left Copy & Search Console */}
            <div className="lg:col-span-8">
              <Motion.div
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-ivory text-xs font-medium tracking-wider uppercase mb-6"
              >
                <Sparkles className="w-3.5 h-3.5 text-sunset" />
                AI-Powered Editorial Travel Companion
              </Motion.div>

              <Motion.h1
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.08 }}
                className="font-serif text-4xl sm:text-5xl md:text-6xl lg:text-[4.15rem] font-bold text-white leading-[1.08] tracking-tight"
              >
                Your Journey. Your Story.{" "}
                <span className="italic font-medium text-sage">Your Safarnama.</span>
              </Motion.h1>

              <Motion.p
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.16 }}
                className="text-white/85 text-base sm:text-lg md:text-xl mt-5 max-w-2xl leading-relaxed"
              >
                Discover extraordinary places and create journeys that feel uniquely yours,
                powered by AI.
              </Motion.p>

              {/* Hero Search & Planning Bar */}
              <Motion.form
                onSubmit={handleHeroSubmit}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: 0.24 }}
                className="mt-9 bg-ivory rounded-3xl lg:rounded-full p-3 shadow-2xl border border-white/40"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-2 items-center">
                  {/* Destination */}
                  <div className="relative lg:col-span-4 px-4 py-2.5 rounded-2xl lg:rounded-full hover:bg-ivory-warm transition">
                    <label
                      htmlFor="hero-destination"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-0.5"
                    >
                      Destination
                    </label>
                    <div className="flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-forest shrink-0" />
                      <input
                        id="hero-destination"
                        type="text"
                        value={destination}
                        onFocus={() => setShowSuggestions(true)}
                        onBlur={() => setTimeout(() => setShowSuggestions(false), 180)}
                        onChange={(e) => setDestination(e.target.value)}
                        placeholder="Where to? (Bali, Kyoto...)"
                        className="w-full bg-transparent text-sm font-semibold text-charcoal placeholder-muted/70 outline-none"
                      />
                    </div>

                    <AnimatePresence>
                      {showSuggestions && filteredDestinations.length > 0 && (
                        <Motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          className="absolute left-0 top-full mt-3 w-72 bg-white rounded-2xl border border-ivory-stone shadow-2xl overflow-hidden z-40"
                        >
                          <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted bg-ivory-warm">
                            Curated Destinations
                          </div>
                          {filteredDestinations.map((item) => (
                            <button
                              type="button"
                              key={item.id}
                              onMouseDown={() => {
                                setDestination(item.name);
                                setShowSuggestions(false);
                              }}
                              className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-ivory-warm transition"
                            >
                              <img
                                src={item.image}
                                alt={item.name}
                                className="w-9 h-9 rounded-lg object-cover shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-sm font-semibold text-charcoal truncate">
                                  {item.name}
                                </p>
                                <p className="text-xs text-muted truncate">
                                  {item.country} · {item.bestTime}
                                </p>
                              </div>
                            </button>
                          ))}
                        </Motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Dates */}
                  <div className="lg:col-span-4 px-4 py-2.5 rounded-2xl lg:rounded-full hover:bg-ivory-warm transition lg:border-l border-ivory-stone">
                    <span className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-0.5">
                      Travel Dates
                    </span>
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-charcoal">
                      <Calendar className="w-4 h-4 text-forest shrink-0" />
                      <input
                        type="date"
                        aria-label="Start date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-transparent outline-none w-full min-w-0"
                      />
                      <span className="text-muted">→</span>
                      <input
                        type="date"
                        aria-label="End date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="bg-transparent outline-none w-full min-w-0"
                      />
                    </div>
                  </div>

                  {/* Travellers */}
                  <div className="lg:col-span-2 px-4 py-2.5 rounded-2xl lg:rounded-full hover:bg-ivory-warm transition lg:border-l border-ivory-stone">
                    <label
                      htmlFor="hero-travellers"
                      className="block text-[11px] font-semibold uppercase tracking-wider text-muted mb-0.5"
                    >
                      Travellers
                    </label>
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-forest shrink-0" />
                      <select
                        id="hero-travellers"
                        value={travellers}
                        onChange={(e) => setTravellers(Number(e.target.value))}
                        className="bg-transparent text-sm font-semibold text-charcoal outline-none w-full cursor-pointer"
                      >
                        {[1, 2, 3, 4, 5, 6, 8].map((n) => (
                          <option key={n} value={n}>
                            {n} {n === 1 ? "Guest" : "Guests"}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Submit CTA */}
                  <div className="lg:col-span-2 flex justify-end">
                    <Button
                      type="submit"
                      variant="primary"
                      className="w-full py-3.5 px-5"
                      iconRight={<ArrowRight className="w-4 h-4" />}
                    >
                      Plan Trip
                    </Button>
                  </div>
                </div>
              </Motion.form>

              {/* Secondary Hero Actions */}
              <Motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.6, delay: 0.34 }}
                className="flex flex-wrap items-center gap-4 mt-6"
              >
                <Button
                  variant="accent"
                  onClick={() => navigate("/explore")}
                  iconRight={<Compass className="w-4 h-4" />}
                >
                  Explore Destinations
                </Button>
                <button
                  type="button"
                  onClick={() => navigate("/ai-planner")}
                  className="inline-flex items-center gap-2 text-sm font-medium text-white/90 hover:text-white px-4 py-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 backdrop-blur-sm transition"
                >
                  <Wand2 className="w-4 h-4 text-sunset" />
                  Ask AI Concierge
                </button>
              </Motion.div>
            </div>

            {/* Right Floating Travel Info Cards */}
            <div className="hidden lg:flex lg:col-span-4 flex-col gap-4 items-end">
              <Motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.65, delay: 0.3 }}
                className="w-72 bg-ivory/95 backdrop-blur-md rounded-2xl p-4 shadow-2xl border border-white/60"
              >
                <div className="flex items-center gap-3">
                  <img
                    src={DESTINATIONS[6].image}
                    alt="Kyoto"
                    className="w-14 h-14 rounded-xl object-cover shrink-0"
                  />
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-widest text-sunset">
                      AI Pick · Spring
                    </span>
                    <h3 className="font-serif text-lg font-semibold text-charcoal leading-tight">
                      Kyoto, Japan
                    </h3>
                    <p className="text-xs text-muted mt-0.5">5 Days · ₹1.35L est.</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-ivory-stone flex items-center justify-between text-xs">
                  <span className="inline-flex items-center gap-1 text-forest font-medium">
                    <CloudSun className="w-3.5 h-3.5 text-sunset" /> 19°C Blossom Clear
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate("/planner", { state: { destination: "Kyoto" } })}
                    className="font-semibold text-forest hover:text-sunset transition"
                  >
                    Open →
                  </button>
                </div>
              </Motion.div>

              <Motion.div
                initial={{ opacity: 0, x: 24 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.65, delay: 0.44 }}
                className="w-64 bg-forest/95 backdrop-blur-md text-ivory rounded-2xl p-4 shadow-2xl border border-white/15 mr-6"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] uppercase tracking-wider text-sage font-semibold">
                    Live Intelligence
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-sunset" />
                </div>
                <p className="text-sm font-medium leading-snug">
                  Morning, afternoon & evening routes synced with live weather and Leaflet maps.
                </p>
                <div className="mt-3 flex items-center gap-2 text-xs text-ivory/75">
                  <Star className="w-3.5 h-3.5 text-sunset fill-sunset" />
                  <span>Trusted by 12,000+ planners</span>
                </div>
              </Motion.div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══ POPULAR DESTINATIONS CAROUSEL / GRID ═══ */}
      <section className="py-20 md:py-24 max-w-7xl mx-auto px-5 sm:px-8 w-full">
        <SectionHeader
          eyebrow="Curated Atlas"
          title="Popular destinations worth lingering in"
          subtitle="Handpicked coastlines, historic quarters, and alpine valleys complete with seasonal timing and realistic trip budgets."
          action={
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => scrollCarousel(-1)}
                aria-label="Previous destinations"
                className="w-10 h-10 rounded-full border border-ivory-stone bg-white flex items-center justify-center text-charcoal hover:border-forest hover:text-forest transition"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => scrollCarousel(1)}
                aria-label="Next destinations"
                className="w-10 h-10 rounded-full border border-ivory-stone bg-white flex items-center justify-center text-charcoal hover:border-forest hover:text-forest transition"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <Button variant="secondary" size="sm" onClick={() => navigate("/explore")}>
                View All
              </Button>
            </div>
          }
        />

        {/* Horizontal Carousel on Desktop/Mobile with Snap */}
        <div
          ref={carouselRef}
          className="flex gap-6 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-4"
        >
          {DESTINATIONS.slice(0, 8).map((dest, idx) => (
            <div key={dest.id} className="min-w-[290px] sm:min-w-[330px] max-w-[340px] snap-start">
              <DestinationCard destination={dest} index={idx} />
            </div>
          ))}
        </div>
      </section>

      {/* ═══ WHY SAFARNAMA ═══ */}
      <section className="py-20 md:py-24 bg-ivory-warm border-y border-ivory-stone">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Why Safarnama"
            title="Built for thoughtful travelers, powered by calm intelligence"
            subtitle="Everything you need to move from vague inspiration to a map-ready, weather-checked itinerary in minutes."
            align="center"
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <Motion.div
                  key={feat.title}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.06 }}
                  className="bg-white rounded-2xl border border-ivory-stone p-7 shadow-soft hover:shadow-editorial transition-shadow"
                >
                  <div className="w-12 h-12 rounded-2xl bg-forest-tint text-forest flex items-center justify-center mb-5">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-charcoal mb-2">
                    {feat.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">{feat.desc}</p>
                </Motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ═══ HOW IT WORKS ═══ */}
      <section className="py-20 md:py-24 max-w-7xl mx-auto px-5 sm:px-8 w-full">
        <SectionHeader
          eyebrow="How It Works"
          title="Three quiet steps to a memorable journey"
          subtitle="No tangled spreadsheets or twenty open browser tabs. Just clarity from departure to return."
        />

        <div className="grid md:grid-cols-3 gap-8">
          {STEPS.map((step, idx) => (
            <Motion.div
              key={step.num}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.45, delay: idx * 0.1 }}
              className="group"
            >
              <div className="relative h-60 rounded-2xl overflow-hidden mb-5 border border-ivory-stone shadow-card">
                <img
                  src={step.image}
                  alt={step.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                />
                <div className="absolute top-4 left-4 bg-ivory/95 backdrop-blur-sm text-forest font-serif font-bold text-lg px-3.5 py-1 rounded-full shadow-sm">
                  {step.num}
                </div>
              </div>
              <h3 className="font-serif text-2xl font-semibold text-charcoal mb-2">
                {step.title}
              </h3>
              <p className="text-sm text-muted leading-relaxed">{step.desc}</p>
            </Motion.div>
          ))}
        </div>
      </section>

      {/* ═══ TESTIMONIALS ═══ */}
      <section className="py-20 bg-ivory-warm border-t border-ivory-stone">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          <SectionHeader
            eyebrow="Traveler Stories"
            title="Journeys planned with Safarnama"
            align="center"
          />

          <div className="grid md:grid-cols-3 gap-6">
            {TESTIMONIALS.map((item, idx) => (
              <Motion.div
                key={item.name}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.4, delay: idx * 0.08 }}
                className="bg-white rounded-2xl border border-ivory-stone p-7 shadow-soft flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <Quote className="w-6 h-6 text-sage" />
                    <div className="flex gap-0.5">
                      {Array.from({ length: item.rating }).map((_, s) => (
                        <Star key={s} className="w-3.5 h-3.5 text-sunset fill-sunset" />
                      ))}
                    </div>
                  </div>
                  <p className="text-sm text-charcoal/90 leading-relaxed italic">
                    “{item.quote}”
                  </p>
                </div>

                <div className="flex items-center gap-3 mt-6 pt-5 border-t border-ivory-stone">
                  <img
                    src={item.avatar}
                    alt={item.name}
                    className="w-10 h-10 rounded-full object-cover"
                  />
                  <div>
                    <p className="text-sm font-semibold text-charcoal">{item.name}</p>
                    <p className="text-xs text-muted">{item.role}</p>
                  </div>
                </div>
              </Motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ═══ FINAL EDITORIAL CTA ═══ */}
      <section className="py-20 max-w-7xl mx-auto px-5 sm:px-8 w-full">
        <div className="relative rounded-3xl overflow-hidden bg-forest text-ivory p-10 md:p-16 shadow-editorial">
          <div
            className="absolute inset-0 opacity-25 bg-cover bg-center"
            style={{
              backgroundImage:
                "url('https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1600&auto=format&fit=crop')",
            }}
          />
          <div className="relative z-10 max-w-2xl">
            <span className="inline-block text-xs font-semibold uppercase tracking-[0.2em] text-sage mb-3">
              Begin Today
            </span>
            <h2 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold leading-tight">
              Your next adventure is waiting.
            </h2>
            <p className="text-ivory/80 text-base md:text-lg mt-4 leading-relaxed">
              Launch our 5-step AI Trip Studio to shape your route, check live forecasts, and save
              every detail in one calm workspace.
            </p>
            <div className="flex flex-wrap gap-4 mt-8">
              <Button
                variant="accent"
                size="lg"
                onClick={() => navigate("/planner")}
                iconRight={<Sparkles className="w-4 h-4" />}
              >
                Start Planning Your Trip
              </Button>
              <Button
                variant="light"
                size="lg"
                onClick={() => navigate("/explore")}
              >
                Browse Destinations
              </Button>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
