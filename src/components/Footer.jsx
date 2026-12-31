import { Link } from "react-router-dom";
import { BrandLogo } from "./ui/Primitives";
import { Compass, Mail, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="bg-forest text-ivory mt-auto">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 py-14 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/15">
          <div className="md:col-span-5">
            <BrandLogo light />
            <p className="text-ivory/75 text-sm leading-relaxed mt-5 max-w-sm">
              Your AI-powered travel studio for discovering extraordinary places, crafting
              weather-aware itineraries, and navigating journeys with clarity.
            </p>
            <div className="flex items-center gap-4 mt-6 text-xs text-ivory/70">
              <span className="inline-flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5 text-sunset" /> Curated Global Routes
              </span>
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="w-3.5 h-3.5 text-sage" /> Live Weather & Maps
              </span>
            </div>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-sage mb-4">
              Explore
            </h4>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link to="/explore" className="hover:text-white transition">
                  Destinations
                </Link>
              </li>
              <li>
                <Link to="/planner" className="hover:text-white transition">
                  AI Trip Planner
                </Link>
              </li>
              <li>
                <Link to="/ai-planner" className="hover:text-white transition">
                  AI Concierge Chat
                </Link>
              </li>
              <li>
                <Link to="/my-trips" className="hover:text-white transition">
                  My Trips
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-sage mb-4">
              Company
            </h4>
            <ul className="space-y-2.5 text-sm text-ivory/80">
              <li>
                <Link to="/about" className="hover:text-white transition">
                  About Safarnama
                </Link>
              </li>
              <li>
                <Link to="/profile" className="hover:text-white transition">
                  Traveler Profile
                </Link>
              </li>
              <li>
                <Link to="/login" className="hover:text-white transition">
                  Sign In
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white transition">
                  Create Account
                </Link>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3">
            <h4 className="text-xs font-semibold uppercase tracking-[0.16em] text-sage mb-4">
              Travel Journal
            </h4>
            <p className="text-xs text-ivory/75 leading-relaxed mb-3">
              Seasonal guides, hidden cafés, and route inspiration delivered thoughtfully.
            </p>
            <div className="flex items-center gap-2 bg-white/10 border border-white/15 rounded-full p-1 pl-4">
              <Mail className="w-4 h-4 text-sage shrink-0" />
              <input
                type="email"
                placeholder="you@domain.com"
                aria-label="Newsletter email"
                className="bg-transparent text-xs text-white placeholder-white/50 outline-none w-full"
              />
              <button
                type="button"
                className="bg-sunset hover:bg-sunset-dark text-white text-xs font-semibold px-4 py-2 rounded-full transition shrink-0"
              >
                Join
              </button>
            </div>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/60">
          <p>© {new Date().getFullYear()} Safarnama Travel Studio. Crafted for thoughtful explorers.</p>
          <div className="flex items-center gap-5">
            <span>Privacy</span>
            <span>Terms</span>
            <span>OpenStreetMap & WeatherAPI</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
