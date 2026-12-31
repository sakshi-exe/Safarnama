import { useEffect, useMemo, useState } from "react";
import { MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from "react-leaflet";
import L from "leaflet";
import { Clock, MapPin, Navigation } from "lucide-react";
import { formatCurrency } from "../../services/tripService";

function MapFlyController({ center, zoom }) {
  const map = useMap();
  useEffect(() => {
    if (center && Array.isArray(center) && center.length === 2) {
      map.flyTo(center, zoom || 13, { duration: 0.75 });
    }
  }, [center, zoom, map]);
  return null;
}

function createPinIcon(number, isActive, slot) {
  const bg = isActive
    ? "#E58A54"
    : slot === "Evening"
    ? "#D1743D"
    : "#173F35";
  const ring = isActive ? "0 0 0 4px rgba(229,138,84,0.28)" : "0 4px 12px rgba(23,63,53,0.3)";

  return L.divIcon({
    className: "safarnama-pin",
    html: `<div style="
      width:30px;height:30px;border-radius:9999px;
      background:${bg};color:#FAF9F6;
      display:flex;align-items:center;justify-content:center;
      font-weight:700;font-size:12px;
      border:2px solid #FAF9F6;
      box-shadow:${ring};
      transition:transform 0.2s ease;
      transform:${isActive ? "scale(1.15)" : "scale(1)"};
    ">${number}</div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -16],
  });
}

export default function InteractiveItineraryMap({
  itinerary = [],
  currency = "INR",
  selectedDayFilter = "all",
  onSelectDayFilter,
  focusedActivityId = null,
  onSelectActivity,
}) {
  const [internalFilter, setInternalFilter] = useState(selectedDayFilter);
  const activeDay = onSelectDayFilter ? selectedDayFilter : internalFilter;
  const setDay = onSelectDayFilter || setInternalFilter;

  const [internalActiveId, setInternalActiveId] = useState(null);
  const currentActiveId = onSelectActivity ? focusedActivityId : internalActiveId || focusedActivityId;

  const setActiveStopId = (id, stopObj) => {
    setInternalActiveId(id);
    if (onSelectActivity && stopObj) {
      onSelectActivity(stopObj);
    } else if (onSelectActivity) {
      onSelectActivity({ id });
    }
  };

  const stops = useMemo(() => {
    const list = [];
    itinerary.forEach((dayObj) => {
      if (activeDay !== "all" && Number(activeDay) !== Number(dayObj.day)) return;
      (dayObj.activities || []).forEach((act) => {
        if (Array.isArray(act.coords) && act.coords.length === 2) {
          list.push({
            ...act,
            day: dayObj.day,
            dayTitle: dayObj.title,
          });
        }
      });
    });
    return list;
  }, [itinerary, activeDay]);

  const activeStop = useMemo(
    () => stops.find((s) => s.id === currentActiveId) || stops[0] || null,
    [stops, currentActiveId]
  );

  const center = activeStop?.coords || [28.6139, 77.209];
  const polylinePositions = stops.map((s) => s.coords);

  return (
    <div className="bg-white rounded-3xl border border-ivory-stone shadow-card overflow-hidden">
      {/* Header & Day Filter Tabs */}
      <div className="px-5 sm:px-6 py-4 border-b border-ivory-stone flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-ivory/60">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-forest-tint text-forest flex items-center justify-center">
            <Navigation className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-serif text-lg font-semibold text-charcoal leading-tight">
              Interactive Route Map
            </h3>
            <p className="text-xs text-muted">
              Click any stop to focus the map and inspect route flow
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 sm:pb-0">
          <button
            type="button"
            onClick={() => setDay("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition ${
              activeDay === "all"
                ? "bg-forest text-ivory"
                : "bg-white border border-ivory-stone text-charcoal hover:border-forest/40"
            }`}
          >
            All Days
          </button>
          {itinerary.map((d) => (
            <button
              key={d.day}
              type="button"
              onClick={() => setDay(String(d.day))}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold shrink-0 transition ${
                String(activeDay) === String(d.day)
                  ? "bg-forest text-ivory"
                  : "bg-white border border-ivory-stone text-charcoal hover:border-forest/40"
              }`}
            >
              Day {d.day}
            </button>
          ))}
        </div>
      </div>

      {/* Split Map + Clickable Stops */}
      <div className="grid lg:grid-cols-12">
        {/* Clickable Place List */}
        <div className="lg:col-span-4 max-h-[340px] lg:max-h-[460px] overflow-y-auto divide-y divide-ivory-stone border-b lg:border-b-0 lg:border-r border-ivory-stone">
          {stops.length === 0 ? (
            <div className="p-6 text-center text-sm text-muted">
              No mapped coordinates for this selection.
            </div>
          ) : (
            stops.map((stop, idx) => {
              const selected = activeStop?.id === stop.id;
              return (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => {
                    setActiveStopId(stop.id, stop);
                  }}
                  className={`w-full text-left p-4 transition flex items-start gap-3 ${
                    selected ? "bg-forest-tint/70" : "hover:bg-ivory-warm/70"
                  }`}
                >
                  <span
                    className={`w-6 h-6 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                      selected
                        ? "bg-sunset text-white"
                        : "bg-forest text-ivory"
                    }`}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-sunset">
                        Day {stop.day} · {stop.timeSlot}
                      </span>
                      <span className="text-[11px] font-semibold text-forest">
                        {stop.costUSD ? formatCurrency(stop.costUSD, currency) : "Free"}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-charcoal truncate mt-0.5">
                      {stop.title}
                    </p>
                    <p className="text-xs text-muted flex items-center gap-1 mt-1">
                      <Clock className="w-3 h-3" /> {stop.travelTime}
                    </p>
                  </div>
                </button>
              );
            })
          )}
        </div>

        {/* Leaflet Map Canvas */}
        <div className="lg:col-span-8 h-[340px] lg:h-[460px] relative">
          <MapContainer
            center={center}
            zoom={13}
            scrollWheelZoom={false}
            className="h-full w-full"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
            />
            <MapFlyController center={center} zoom={activeDay === "all" ? 12 : 13} />

            {polylinePositions.length > 1 && (
              <Polyline
                positions={polylinePositions}
                pathOptions={{
                  color: "#173F35",
                  weight: 3,
                  opacity: 0.75,
                  dashArray: "6 6",
                }}
              />
            )}

            {stops.map((stop, idx) => (
              <Marker
                key={stop.id}
                position={stop.coords}
                icon={createPinIcon(idx + 1, activeStop?.id === stop.id, stop.timeSlot)}
                eventHandlers={{
                  click: () => setActiveStopId(stop.id, stop),
                }}
              >
                <Popup>
                  <div className="min-w-[180px] p-1">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#E58A54]">
                      Day {stop.day} · {stop.timeSlot}
                    </p>
                    <h4 className="font-semibold text-sm text-[#202522] mt-0.5">
                      {stop.title}
                    </h4>
                    <p className="text-xs text-[#777C77] mt-1 line-clamp-2">
                      {stop.description}
                    </p>
                    <div className="mt-2 pt-2 border-t border-[#E6E2DA] flex items-center justify-between text-[11px] font-semibold text-[#173F35]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3 h-3" /> {stop.travelTime}
                      </span>
                      <span>
                        {stop.costUSD ? formatCurrency(stop.costUSD, currency) : "Free"}
                      </span>
                    </div>
                  </div>
                </Popup>
              </Marker>
            ))}
          </MapContainer>
        </div>
      </div>
    </div>
  );
}
