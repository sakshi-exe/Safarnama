import { motion as Motion } from "framer-motion";

export default function ItineraryTimeline({ itinerary = [] }) {
  return (
    <div className="space-y-4">
      {itinerary.map((item, i) => (
        <Motion.div
          key={i}
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.1 }}
          className="bg-white p-6 rounded-2xl shadow-soft border border-ivory-stone hover:shadow-card transition-all flex gap-5 items-start"
        >
          <div className="min-w-[64px] h-[56px] bg-forest rounded-xl flex items-center justify-center text-ivory font-semibold text-xs uppercase tracking-wider">
            {item.day}
          </div>
          <div>
            <h3 className="font-serif font-semibold text-lg text-charcoal">{item.title}</h3>
            <p className="text-muted text-sm mt-1 leading-relaxed">{item.desc}</p>
          </div>
        </Motion.div>
      ))}
    </div>
  );
}
