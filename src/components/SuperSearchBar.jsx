import { useState } from "react";
import { Search, MapPin, TrendingUp } from "lucide-react";
import { motion as Motion, AnimatePresence } from "framer-motion";
import { DESTINATIONS } from "../data/destinations";

export default function SuperSearchBar({ destination, setDestination }) {
  const [suggestions, setSuggestions] = useState([]);
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(false);

  const handleChange = (e) => {
    const value = e.target.value;
    setDestination(value);

    if (value === "") {
      setSuggestions(DESTINATIONS.slice(0, 5));
      return;
    }

    const filtered = DESTINATIONS.filter(
      (d) =>
        d.name.toLowerCase().includes(value.toLowerCase()) ||
        d.country.toLowerCase().includes(value.toLowerCase())
    );
    setSuggestions(filtered);
  };

  return (
    <div className="relative">
      <Motion.div
        animate={{ scale: focused ? 1.01 : 1 }}
        className={`flex items-center gap-3 px-4 py-3.5 rounded-2xl border bg-ivory transition ${
          focused ? "border-forest shadow-soft" : "border-ivory-stone"
        }`}
      >
        <Search size={18} className="text-forest shrink-0" />
        <input
          value={destination}
          onFocus={() => {
            setFocused(true);
            setSuggestions(DESTINATIONS.slice(0, 5));
          }}
          onBlur={() => setTimeout(() => setFocused(false), 200)}
          onChange={handleChange}
          placeholder="Search destinations, beaches, mountains..."
          className="w-full bg-transparent outline-none text-charcoal placeholder-muted text-sm font-medium"
        />
      </Motion.div>

      <AnimatePresence>
        {suggestions.length > 0 && focused && (
          <Motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="absolute w-full mt-2 bg-white text-charcoal rounded-2xl border border-ivory-stone shadow-editorial overflow-hidden z-30"
          >
            {destination === "" && (
              <div className="px-4 py-2 text-[11px] font-semibold uppercase tracking-wider text-muted bg-ivory-warm flex items-center gap-2">
                <TrendingUp size={13} className="text-sunset" /> Trending Destinations
              </div>
            )}

            {suggestions.map((item) => (
              <div
                key={item.id}
                onMouseEnter={() => setHovered(item)}
                onMouseLeave={() => setHovered(null)}
                onMouseDown={() => {
                  setDestination(item.name);
                  setSuggestions([]);
                }}
                className="flex items-center gap-3 px-4 py-3 hover:bg-ivory-warm cursor-pointer text-sm transition"
              >
                <MapPin size={15} className="text-forest shrink-0" />
                <span className="font-medium">{item.name}</span>
                <span className="text-xs text-muted ml-auto">{item.country}</span>
              </div>
            ))}
          </Motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {hovered && (
          <Motion.img
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            src={hovered.image}
            alt={hovered.name}
            className="hidden lg:block absolute left-full top-0 ml-4 w-56 h-36 object-cover rounded-2xl shadow-editorial border border-ivory-stone"
          />
        )}
      </AnimatePresence>
    </div>
  );
}
