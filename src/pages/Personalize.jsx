import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion as Motion } from "framer-motion";
import { ArrowRight, Check, Sparkles } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Button, PageShell } from "../components/ui/Primitives";
import { useSafarnama } from "../context/SafarnamaContext";

const MOODS = [
  "Adventure",
  "Relaxation",
  "Romantic",
  "Culture & Heritage",
];

const INTERESTS = [
  "Local Food",
  "Mountain Trails",
  "Architecture",
  "Photography",
  "Artisan Markets",
  "Coastal Retreats",
];

export default function Personalize() {
  const navigate = useNavigate();
  const { user, updatePreferences } = useSafarnama();

  const [formData, setFormData] = useState({
    name: user.name || "",
    age: user.age || "",
    city: user.city || "",
    mood: user.mood || "Culture & Heritage",
    budget: user.budget || "Balanced",
    weatherPref: user.weatherPref || "Crisp & Mild",
    interests: user.interests || ["Local Food", "Photography"],
  });

  const toggleInterest = (interest) => {
    setFormData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleContinue = (e) => {
    e.preventDefault();
    updatePreferences(formData);
    navigate("/home");
  };

  return (
    <PageShell>
      <Navbar />

      <main className="flex-1 pt-28 pb-20 px-5">
        <Motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="max-w-2xl mx-auto bg-white rounded-3xl border border-ivory-stone shadow-editorial p-7 sm:p-10"
        >
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-widest text-sunset mb-2">
            <Sparkles className="w-3.5 h-3.5" /> Traveler Profile Setup
          </span>
          <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal">
            Personalize your Safarnama
          </h1>
          <p className="text-sm text-muted mt-1.5 mb-8">
            Share a few preferences so recommendations and itineraries feel tailored from day one.
          </p>

          <form onSubmit={handleContinue} className="space-y-6">
            <div className="grid sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Name
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-xl bg-ivory border border-ivory-stone text-sm font-medium outline-none focus:border-forest"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Age
                </label>
                <input
                  type="number"
                  value={formData.age}
                  onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                  placeholder="28"
                  className="w-full px-4 py-3 rounded-xl bg-ivory border border-ivory-stone text-sm font-medium outline-none focus:border-forest"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                Home City
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                placeholder="Where you usually depart from"
                className="w-full px-4 py-3 rounded-xl bg-ivory border border-ivory-stone text-sm font-medium outline-none focus:border-forest"
              />
            </div>

            {/* Mood */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2.5">
                Preferred Travel Mood
              </label>
              <div className="grid grid-cols-2 gap-2.5">
                {MOODS.map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setFormData({ ...formData, mood: m })}
                    className={`px-4 py-3 rounded-xl border text-sm font-medium text-left flex items-center justify-between transition ${
                      formData.mood === m
                        ? "bg-forest text-ivory border-forest"
                        : "bg-ivory/60 border-ivory-stone text-charcoal hover:bg-white"
                    }`}
                  >
                    <span>{m}</span>
                    {formData.mood === m && <Check className="w-4 h-4 text-sage" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Interests */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-2.5">
                Travel Interests
              </label>
              <div className="flex flex-wrap gap-2">
                {INTERESTS.map((interest) => {
                  const active = formData.interests.includes(interest);
                  return (
                    <button
                      key={interest}
                      type="button"
                      onClick={() => toggleInterest(interest)}
                      className={`px-4 py-2 rounded-full border text-xs font-semibold transition ${
                        active
                          ? "bg-sunset text-white border-sunset"
                          : "bg-ivory border-ivory-stone text-charcoal hover:border-forest/40"
                      }`}
                    >
                      {interest}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Budget & Weather */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Typical Budget
                </label>
                <select
                  value={formData.budget}
                  onChange={(e) => setFormData({ ...formData, budget: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-ivory border border-ivory-stone text-sm font-medium outline-none"
                >
                  <option value="Budget">Budget Friendly</option>
                  <option value="Balanced">Balanced Comfort</option>
                  <option value="Luxury">Luxury & Boutique</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5">
                  Climate Preference
                </label>
                <select
                  value={formData.weatherPref}
                  onChange={(e) => setFormData({ ...formData, weatherPref: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl bg-ivory border border-ivory-stone text-sm font-medium outline-none"
                >
                  <option>Crisp & Mild</option>
                  <option>Warm & Coastal</option>
                  <option>Alpine & Snowy</option>
                  <option>Tropical Lush</option>
                </select>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              className="w-full"
              iconRight={<ArrowRight className="w-4 h-4" />}
            >
              Save & Enter Safarnama
            </Button>
          </form>
        </Motion.div>
      </main>

      <Footer />
    </PageShell>
  );
}
