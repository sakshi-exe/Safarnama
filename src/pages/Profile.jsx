import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bookmark, Compass, MapPin, Pencil, Check, Sparkles, LogOut } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Button, PageShell } from "../components/ui/Primitives";
import { useSafarnama } from "../context/SafarnamaContext";

export default function Profile() {
  const navigate = useNavigate();
  const { user, savedTrips, savedDestinations, updatePreferences, logoutUser } = useSafarnama();

  const [editing, setEditing] = useState(false);
  const [name, setName] = useState(user.name || "");
  const [city, setCity] = useState(user.city || "");
  const [mood, setMood] = useState(user.mood || "Culture & Heritage");

  const handleSave = () => {
    updatePreferences({ name, city, mood });
    setEditing(false);
  };

  return (
    <PageShell>
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-4xl mx-auto px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sunset">
                Traveler Account
              </span>
              <h1 className="font-serif text-4xl font-bold text-charcoal mt-1">My Profile</h1>
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => (editing ? handleSave() : setEditing(true))}
                iconRight={editing ? <Check className="w-3.5 h-3.5" /> : <Pencil className="w-3.5 h-3.5" />}
              >
                {editing ? "Save Changes" : "Edit Profile"}
              </Button>
              {user.isAuthenticated && (
                <button
                  type="button"
                  onClick={() => {
                    logoutUser();
                    navigate("/");
                  }}
                  className="px-4 py-2 rounded-full border border-ivory-stone text-xs font-semibold text-muted hover:text-charcoal inline-flex items-center gap-1.5 transition"
                >
                  <LogOut className="w-3.5 h-3.5" /> Sign Out
                </button>
              )}
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-ivory-stone shadow-card p-7 sm:p-10 space-y-8">
            {/* Avatar & Bio */}
            <div className="flex flex-col sm:flex-row sm:items-center gap-6">
              <div className="w-20 h-20 rounded-2xl bg-forest text-ivory font-serif text-3xl font-bold flex items-center justify-center shadow-soft shrink-0">
                {user.name?.[0]?.toUpperCase() || "S"}
              </div>

              {editing ? (
                <div className="flex-1 grid sm:grid-cols-3 gap-3">
                  <input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Full Name"
                    className="px-3.5 py-2.5 rounded-xl bg-ivory border border-ivory-stone text-sm font-medium outline-none"
                  />
                  <input
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="Home City"
                    className="px-3.5 py-2.5 rounded-xl bg-ivory border border-ivory-stone text-sm font-medium outline-none"
                  />
                  <input
                    value={mood}
                    onChange={(e) => setMood(e.target.value)}
                    placeholder="Travel Style"
                    className="px-3.5 py-2.5 rounded-xl bg-ivory border border-ivory-stone text-sm font-medium outline-none"
                  />
                </div>
              ) : (
                <div>
                  <h2 className="font-serif text-2xl font-bold text-charcoal">{user.name}</h2>
                  <p className="text-sm text-muted flex flex-wrap items-center gap-3 mt-1">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-forest" /> {user.city || "Mumbai"}
                    </span>
                    <span>•</span>
                    <span>{user.email}</span>
                  </p>
                </div>
              )}
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              <div className="bg-ivory rounded-2xl border border-ivory-stone p-5 text-center">
                <p className="font-serif text-3xl font-bold text-forest">{savedTrips.length}</p>
                <p className="text-xs text-muted mt-1">Saved Trips</p>
              </div>
              <div className="bg-ivory rounded-2xl border border-ivory-stone p-5 text-center">
                <p className="font-serif text-3xl font-bold text-sunset">
                  {savedDestinations.length}
                </p>
                <p className="text-xs text-muted mt-1">Bookmarks</p>
              </div>
              <div className="bg-ivory rounded-2xl border border-ivory-stone p-5 text-center">
                <p className="font-serif text-3xl font-bold text-charcoal">
                  {user.joinedYear || 2026}
                </p>
                <p className="text-xs text-muted mt-1">Member Since</p>
              </div>
            </div>

            {/* Preferences */}
            <div className="bg-ivory/60 rounded-2xl border border-ivory-stone divide-y divide-ivory-stone">
              <div className="flex justify-between items-center px-5 py-4 text-sm">
                <span className="text-muted">Preferred Style</span>
                <span className="font-semibold text-charcoal">{user.mood}</span>
              </div>
              <div className="flex justify-between items-center px-5 py-4 text-sm">
                <span className="text-muted">Budget Tier</span>
                <span className="font-semibold text-charcoal">{user.budget}</span>
              </div>
              <div className="flex justify-between items-center px-5 py-4 text-sm">
                <span className="text-muted">Climate Preference</span>
                <span className="font-semibold text-charcoal">{user.weatherPref}</span>
              </div>
              <div className="flex flex-wrap justify-between items-center gap-3 px-5 py-4 text-sm">
                <span className="text-muted">Interests</span>
                <div className="flex flex-wrap gap-1.5">
                  {(user.interests || []).map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 rounded-full bg-forest-tint text-forest text-xs font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3 pt-2">
              <Button
                variant="primary"
                onClick={() => navigate("/my-trips")}
                iconRight={<Bookmark className="w-4 h-4" />}
              >
                Open My Trips
              </Button>
              <Button
                variant="secondary"
                onClick={() => navigate("/personalize")}
                iconRight={<Compass className="w-4 h-4" />}
              >
                Update Preferences
              </Button>
              <Button
                variant="accent"
                onClick={() => navigate("/planner")}
                iconRight={<Sparkles className="w-4 h-4" />}
              >
                Plan New Trip
              </Button>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </PageShell>
  );
}
