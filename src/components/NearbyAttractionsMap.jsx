import { useEffect, useState } from "react";
import { MapContainer, Marker, Popup, TileLayer } from "react-leaflet";
import { Compass } from "lucide-react";

const FILTERS = [
  { id: "all", label: "All Nearby" },
  { id: "cafe", label: "Cafés", tag: '["amenity"="cafe"]' },
  { id: "restaurant", label: "Dining", tag: '["amenity"="restaurant"]' },
  { id: "tourism", label: "Sights", tag: '["tourism"]' },
];

export default function NearbyAttractionsMap({ lat = 28.6139, lon = 77.209 }) {
  const [places, setPlaces] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const fetchPlaces = async () => {
      setLoading(true);
      try {
        const selected = FILTERS.find((f) => f.id === filter);
        const tagFilter = selected?.tag || '["name"]';
        const query = `[out:json][timeout:10];node(around:3500,${lat},${lon})${tagFilter};out 18;`;
        const url = "https://overpass-api.de/api/interpreter?data=" + encodeURIComponent(query);
        const res = await fetch(url);
        if (res.ok) {
          const data = await res.json();
          if (!cancelled) {
            setPlaces((data.elements || []).filter((el) => el.tags?.name).slice(0, 15));
          }
        }
      } catch {
        if (!cancelled) setPlaces([]);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchPlaces();
    return () => {
      cancelled = true;
    };
  }, [lat, lon, filter]);

  return (
    <div className="bg-white rounded-3xl border border-ivory-stone shadow-card overflow-hidden">
      <div className="px-6 py-4 border-b border-ivory-stone bg-ivory/60 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Compass className="w-4 h-4 text-forest" />
          <h3 className="font-serif text-lg font-semibold text-charcoal">
            Live OpenStreetMap Discovery
          </h3>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`px-3 py-1 rounded-full text-xs font-semibold transition ${
                filter === f.id
                  ? "bg-forest text-ivory"
                  : "bg-white border border-ivory-stone text-charcoal hover:border-forest/40"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[340px] relative">
        {loading && (
          <div className="absolute top-3 right-3 z-[400] bg-ivory/95 px-3 py-1 rounded-full text-xs font-medium text-forest border border-ivory-stone shadow-sm">
            Discovering nearby spots...
          </div>
        )}
        <MapContainer center={[lat, lon]} zoom={13} scrollWheelZoom={false} className="h-full w-full">
          <TileLayer
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />
          {places.map((place) => (
            <Marker key={place.id} position={[place.lat, place.lon]}>
              <Popup>
                <div className="text-xs font-semibold text-charcoal">
                  {place.tags?.name || "Local Spot"}
                </div>
                {place.tags?.amenity && (
                  <div className="text-[11px] text-muted capitalize">{place.tags.amenity}</div>
                )}
              </Popup>
            </Marker>
          ))}
        </MapContainer>
      </div>
    </div>
  );
}
