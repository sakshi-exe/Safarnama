import { motion as Motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export default function MoodSuggestions({ suggestions = [], onSelect }) {
  if (!suggestions.length) return null;

  return (
    <div className="mt-8">
      <h2 className="font-serif text-xl font-semibold mb-4 text-charcoal">
        Suggested Destinations
      </h2>

      <div className="grid md:grid-cols-3 gap-4">
        {suggestions.map((place, index) => (
          <Motion.div
            key={index}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.08 }}
            whileHover={{ y: -3 }}
            onClick={() => onSelect(place.city)}
            className="cursor-pointer p-5 bg-white shadow-soft rounded-2xl border border-ivory-stone hover:shadow-editorial transition-all"
          >
            <p className="text-xs font-semibold uppercase tracking-wider text-sunset">
              {place.country}
            </p>
            <h3 className="font-serif text-xl font-semibold text-charcoal mt-0.5">{place.city}</h3>
            <p className="text-sm mt-2 text-muted">{place.vibe}</p>
            <div className="mt-4 inline-flex items-center gap-1 text-forest text-xs font-semibold">
              Plan trip <ArrowRight className="w-3.5 h-3.5" />
            </div>
          </Motion.div>
        ))}
      </div>
    </div>
  );
}
