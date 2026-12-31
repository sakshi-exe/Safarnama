import { Shirt } from "lucide-react";

const OUTFITS_BY_MOOD = {
  Adventure: [
    {
      name: "Layered Trail & Ridge Kit",
      note: "Breathable base + windproof shell",
      img: "https://images.unsplash.com/photo-1551632811-561732d1e306?q=80&w=600&auto=format&fit=crop",
    },
    {
      name: "All-Day Explorer Sneakers",
      note: "Grippy soles & lightweight pack",
      img: "https://images.unsplash.com/photo-1514996937319-344454492b37?q=80&w=600&auto=format&fit=crop",
    },
  ],
  Relaxation: [
    {
      name: "Coastal Linen Resort Wear",
      note: "Airy cotton-linen for warm afternoons",
      img: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c?q=80&w=600&auto=format&fit=crop",
    },
    {
      name: "Sunset Terrace Attire",
      note: "Relaxed silhouette & woven sandals",
      img: "https://images.unsplash.com/photo-1520974735194-92f2c4b8d3c0?q=80&w=600&auto=format&fit=crop",
    },
  ],
  Romantic: [
    {
      name: "Evening Bistro Elegance",
      note: "Tailored light jacket & classic watch",
      img: "https://images.unsplash.com/photo-1520975916090-3105956dac38?q=80&w=600&auto=format&fit=crop",
    },
    {
      name: "Golden Hour Stroll",
      note: "Warm earth tones & soft fabrics",
      img: "https://images.unsplash.com/photo-1509631179647-0177331693ae?q=80&w=600&auto=format&fit=crop",
    },
  ],
};

export default function OutfitSuggestions({ mood = "Adventure", tempC = 24 }) {
  const key = mood?.toLowerCase().includes("relax")
    ? "Relaxation"
    : mood?.toLowerCase().includes("roman")
    ? "Romantic"
    : "Adventure";

  const items = OUTFITS_BY_MOOD[key];

  return (
    <div className="bg-white rounded-2xl border border-ivory-stone p-6 shadow-soft">
      <div className="flex items-center justify-between mb-4">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest">
          <Shirt className="w-4 h-4 text-sunset" /> Style & Outfit Notes
        </span>
        <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-ivory-warm text-charcoal">
          {tempC}°C Guide
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3.5">
        {items.map((item) => (
          <div
            key={item.name}
            className="rounded-xl overflow-hidden border border-ivory-stone bg-ivory/50"
          >
            <img
              src={item.img}
              alt={item.name}
              loading="lazy"
              className="h-28 w-full object-cover"
            />
            <div className="p-3">
              <p className="text-xs font-semibold text-charcoal leading-snug">{item.name}</p>
              <p className="text-[11px] text-muted mt-0.5">{item.note}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
