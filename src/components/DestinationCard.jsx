import { motion as Motion } from "framer-motion";
import { Bookmark, Calendar, ArrowUpRight, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useSafarnama } from "../context/SafarnamaContext";

export default function DestinationCard({ destination, index = 0, featured = false }) {
  const navigate = useNavigate();
  const { savedDestinations, toggleSaveDestination } = useSafarnama();
  const isSaved = savedDestinations.includes(destination.id.toLowerCase());

  const openDetails = () => {
    navigate("/destination", { state: { destination: destination.name, destinationData: destination } });
  };

  return (
    <Motion.article
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.4, delay: Math.min(index * 0.07, 0.3) }}
      whileHover={{ y: -5 }}
      onClick={openDetails}
      className={`group cursor-pointer bg-white rounded-2xl border border-ivory-stone shadow-card hover:shadow-editorial transition-all duration-300 overflow-hidden flex flex-col ${
        featured ? "md:col-span-2 lg:row-span-2" : ""
      }`}
    >
      <div className={`relative overflow-hidden ${featured ? "h-72 md:h-full min-h-[280px]" : "h-60"}`}>
        <img
          src={destination.image}
          alt={`${destination.name}, ${destination.country}`}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src =
              "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1200&auto=format&fit=crop";
          }}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700 ease-out"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />

        {/* Top badges */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2">
          <span className="px-3 py-1 rounded-full bg-ivory/95 backdrop-blur-sm text-forest text-xs font-semibold tracking-wide shadow-sm">
            {destination.region}
          </span>

          <button
            type="button"
            aria-label={isSaved ? `Remove ${destination.name} from saved` : `Save ${destination.name}`}
            onClick={(e) => {
              e.stopPropagation();
              toggleSaveDestination(destination.id);
            }}
            className={`w-9 h-9 rounded-full flex items-center justify-center backdrop-blur-md transition ${
              isSaved
                ? "bg-sunset text-white shadow-md"
                : "bg-black/35 text-white hover:bg-white hover:text-forest"
            }`}
          >
            <Bookmark className={`w-4 h-4 ${isSaved ? "fill-current" : ""}`} />
          </button>
        </div>

        {/* Bottom image overlay info */}
        <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between text-white">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-white/80 font-medium">
              {destination.country}
            </p>
            <h3 className={`font-serif font-semibold leading-tight mt-0.5 ${featured ? "text-3xl" : "text-2xl"}`}>
              {destination.name}
            </h3>
          </div>
          {destination.rating && (
            <div className="flex items-center gap-1 bg-black/45 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold">
              <Star className="w-3.5 h-3.5 text-sunset fill-sunset" />
              <span>{destination.rating}</span>
            </div>
          )}
        </div>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="text-sm text-muted leading-relaxed line-clamp-2">
            {destination.tagline || destination.description}
          </p>

          <div className="flex flex-wrap items-center gap-3 mt-4 pt-4 border-t border-ivory-stone text-xs">
            <div className="flex items-center gap-1.5 text-charcoal font-medium">
              <Calendar className="w-3.5 h-3.5 text-forest" />
              <span>Best: {destination.bestTime}</span>
            </div>
            <span className="text-ivory-stone">•</span>
            <div className="text-forest font-semibold">
              Est. {destination.estimatedBudget?.label || destination.estimatedBudget?.INR}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-1">
          <span className="text-xs font-semibold uppercase tracking-wider text-forest group-hover:text-sunset transition-colors inline-flex items-center gap-1">
            Explore destination
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </span>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate("/planner", { state: { destination: destination.name } });
            }}
            className="text-xs font-semibold px-3.5 py-1.5 rounded-full bg-forest-tint text-forest hover:bg-forest hover:text-ivory transition-colors"
          >
            Plan Trip
          </button>
        </div>
      </div>
    </Motion.article>
  );
}
