import { motion as Motion } from "framer-motion";

const moods = [
  { name: "Chill", label: "Slow & Coastal" },
  { name: "Adventure", label: "Alpine & Active" },
  { name: "Romantic", label: "Intimate & Scenic" },
  { name: "Party", label: "Vibrant Nights" },
  { name: "Food", label: "Culinary Trails" },
];

export default function MoodSelector({ selectedMood, setSelectedMood }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2.5">
      {moods.map((mood) => {
        const active = selectedMood === mood.name;
        return (
          <Motion.button
            key={mood.name}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => setSelectedMood(mood.name)}
            className={`px-5 py-2.5 rounded-full border text-sm font-medium transition ${
              active
                ? "bg-forest text-ivory border-forest shadow-soft"
                : "bg-white text-charcoal border-ivory-stone hover:border-forest/40"
            }`}
          >
            {mood.label}
          </Motion.button>
        );
      })}
    </div>
  );
}
