import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import {
  Calendar,
  MapPin,
  Sparkles,
  Trash2,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Bookmark,
  Compass,
  Users,
} from "lucide-react";

import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import DestinationCard from "../components/DestinationCard";
import { Button, EmptyState, PageShell } from "../components/ui/Primitives";
import { useSafarnama } from "../context/SafarnamaContext";
import { DESTINATIONS } from "../data/destinations";
import { formatCurrency } from "../services/tripService";

export default function MyTrips() {
  const navigate = useNavigate();
  const {
    user,
    savedTrips,
    savedDestinations,
    recentItineraries,
    deleteTrip,
    toggleTripStatus,
  } = useSafarnama();

  const [tab, setTab] = useState("upcoming");

  const upcomingTrips = savedTrips.filter((t) => t.status !== "past");
  const pastTrips = savedTrips.filter((t) => t.status === "past");
  const bookmarkedDests = DESTINATIONS.filter((d) =>
    savedDestinations.includes(d.id.toLowerCase())
  );

  const visibleTrips = tab === "upcoming" ? upcomingTrips : pastTrips;

  return (
    <PageShell>
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sunset mb-2">
                <Compass className="w-3.5 h-3.5" /> Personal Travel Vault
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl font-bold text-charcoal">
                My Trips
              </h1>
              <p className="text-muted text-base mt-2">
                Manage your upcoming itineraries, revisit past journeys, and explore bookmarked
                destinations.
              </p>
              <p className="text-xs mt-2 font-medium text-forest">
                {user.isAuthenticated
                  ? `Synced with Supabase account (${user.email})`
                  : "Saved locally in this browser — sign in to sync across devices."}
              </p>
            </div>

            <Button
              variant="primary"
              onClick={() => navigate("/planner")}
              iconRight={<Sparkles className="w-4 h-4" />}
            >
              Plan New Trip
            </Button>
          </div>

          {/* Summary Stats */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
            <div className="bg-white rounded-2xl border border-ivory-stone p-5 shadow-soft">
              <span className="text-xs text-muted font-medium">Upcoming Trips</span>
              <p className="font-serif text-3xl font-bold text-forest mt-1">
                {upcomingTrips.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-ivory-stone p-5 shadow-soft">
              <span className="text-xs text-muted font-medium">Completed Journeys</span>
              <p className="font-serif text-3xl font-bold text-charcoal mt-1">
                {pastTrips.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-ivory-stone p-5 shadow-soft">
              <span className="text-xs text-muted font-medium">Saved Destinations</span>
              <p className="font-serif text-3xl font-bold text-sunset mt-1">
                {bookmarkedDests.length}
              </p>
            </div>
            <div className="bg-white rounded-2xl border border-ivory-stone p-5 shadow-soft">
              <span className="text-xs text-muted font-medium">Recently Generated</span>
              <p className="font-serif text-3xl font-bold text-charcoal mt-1">
                {recentItineraries.length}
              </p>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex flex-wrap items-center gap-2 mb-8 border-b border-ivory-stone pb-4">
            {[
              { id: "upcoming", label: `Upcoming (${upcomingTrips.length})` },
              { id: "past", label: `Past Trips (${pastTrips.length})` },
              { id: "saved", label: `Saved Destinations (${bookmarkedDests.length})` },
              { id: "recent", label: `Recently Generated (${recentItineraries.length})` },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setTab(item.id)}
                className={`px-5 py-2.5 rounded-full text-sm font-semibold transition ${
                  tab === item.id
                    ? "bg-forest text-ivory shadow-soft"
                    : "bg-white border border-ivory-stone text-charcoal hover:border-forest/40"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* UPCOMING & PAST TRIPS */}
          {(tab === "upcoming" || tab === "past") && (
            <>
              {visibleTrips.length === 0 ? (
                <EmptyState
                  title={
                    tab === "upcoming"
                      ? "No upcoming trips planned yet"
                      : "No past trips archived yet"
                  }
                  description="Design your next route in the 5-step AI Trip Studio and save it right here for effortless access."
                  actionLabel="Create an Itinerary"
                  onAction={() => navigate("/planner")}
                />
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {visibleTrips.map((trip, idx) => (
                    <Motion.article
                      key={trip.id}
                      initial={{ opacity: 0, y: 16 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.06 }}
                      className="bg-white rounded-2xl border border-ivory-stone shadow-card overflow-hidden flex flex-col justify-between group hover:shadow-editorial transition-shadow"
                    >
                      <div>
                        <div
                          onClick={() => navigate("/results", { state: { trip } })}
                          className="relative h-52 overflow-hidden cursor-pointer"
                        >
                          <img
                            src={trip.heroImage}
                            alt={trip.destination}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src =
                                "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1200&auto=format&fit=crop";
                            }}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />

                          <span
                            className={`absolute top-3.5 left-3.5 px-3 py-1 rounded-full text-xs font-semibold backdrop-blur-md ${
                              trip.status === "past"
                                ? "bg-black/55 text-white"
                                : "bg-forest text-ivory"
                            }`}
                          >
                            {trip.status === "past" ? "Completed" : "Upcoming"}
                          </span>

                          <div className="absolute bottom-4 left-4 right-4 text-white">
                            <p className="text-xs uppercase tracking-widest text-white/80">
                              {trip.country}
                            </p>
                            <h3 className="font-serif text-2xl font-bold">{trip.destination}</h3>
                          </div>
                        </div>

                        <div className="p-5 space-y-3">
                          <div className="flex flex-wrap items-center gap-3 text-xs text-muted">
                            <span className="inline-flex items-center gap-1 text-charcoal font-medium">
                              <Clock className="w-3.5 h-3.5 text-forest" /> {trip.daysCount} Days
                            </span>
                            <span>•</span>
                            <span className="inline-flex items-center gap-1">
                              <Users className="w-3.5 h-3.5 text-forest" /> {trip.travellers}{" "}
                              Travellers
                            </span>
                            {trip.startDate && (
                              <>
                                <span>•</span>
                                <span className="inline-flex items-center gap-1">
                                  <Calendar className="w-3.5 h-3.5 text-sunset" /> {trip.startDate}
                                </span>
                              </>
                            )}
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-ivory-stone text-xs">
                            <span className="text-muted">Estimated Budget</span>
                            <span className="font-semibold text-forest text-sm">
                              {formatCurrency(trip.estimatedTotalUSD || 900, trip.currency || "INR")}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Quick Actions */}
                      <div className="px-5 py-3.5 bg-ivory/60 border-t border-ivory-stone flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => navigate("/results", { state: { trip } })}
                          className="text-xs font-semibold text-forest hover:text-sunset inline-flex items-center gap-1 transition"
                        >
                          Open Itinerary <ArrowUpRight className="w-3.5 h-3.5" />
                        </button>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => toggleTripStatus(trip.id)}
                            title={
                              trip.status === "past" ? "Move to Upcoming" : "Mark as Completed"
                            }
                            className="p-2 rounded-full bg-white border border-ivory-stone text-forest hover:bg-forest-tint transition"
                          >
                            <CheckCircle2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteTrip(trip.id)}
                            title="Delete trip"
                            aria-label={`Delete ${trip.destination} trip`}
                            className="p-2 rounded-full bg-white border border-ivory-stone text-sunset-dark hover:bg-sunset-tint transition"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </Motion.article>
                  ))}
                </div>
              )}
            </>
          )}

          {/* SAVED DESTINATIONS */}
          {tab === "saved" && (
            <>
              {bookmarkedDests.length === 0 ? (
                <EmptyState
                  icon={Bookmark}
                  title="No saved destinations yet"
                  description="Tap the bookmark icon on any destination in Explore to collect places for future journeys."
                  actionLabel="Explore Destinations"
                  onAction={() => navigate("/explore")}
                />
              ) : (
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {bookmarkedDests.map((dest, idx) => (
                    <DestinationCard key={dest.id} destination={dest} index={idx} />
                  ))}
                </div>
              )}
            </>
          )}

          {/* RECENTLY GENERATED */}
          {tab === "recent" && (
            <>
              {recentItineraries.length === 0 ? (
                <EmptyState
                  title="No recently generated itineraries"
                  description="Any itinerary you create in the AI Trip Studio appears here automatically for quick review."
                  actionLabel="Generate First Itinerary"
                  onAction={() => navigate("/planner")}
                />
              ) : (
                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {recentItineraries.map((trip) => (
                    <div
                      key={trip.id}
                      onClick={() => navigate("/results", { state: { trip } })}
                      className="cursor-pointer bg-white rounded-2xl border border-ivory-stone p-5 shadow-soft hover:shadow-editorial transition flex items-center gap-4"
                    >
                      <img
                        src={trip.heroImage}
                        alt={trip.destination}
                        className="w-20 h-20 rounded-xl object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-sunset">
                          {trip.daysCount} Days · {trip.travelType}
                        </span>
                        <h3 className="font-serif text-xl font-semibold text-charcoal truncate">
                          {trip.destination}
                        </h3>
                        <p className="text-xs text-muted flex items-center gap-1 mt-1">
                          <MapPin className="w-3 h-3" /> {trip.country}
                        </p>
                      </div>
                      <ArrowUpRight className="w-4 h-4 text-forest shrink-0" />
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>

      <Footer />
    </PageShell>
  );
}
