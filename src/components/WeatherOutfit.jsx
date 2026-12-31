import { useEffect, useState } from "react";
import { CloudSun } from "lucide-react";
import { fetchLiveWeather } from "../services/tripService";

function WeatherOutfit({ destination }) {
  const [weather, setWeather] = useState(null);

  useEffect(() => {
    let cancelled = false;
    fetchLiveWeather(destination).then((data) => {
      if (!cancelled) setWeather(data);
    });
    return () => {
      cancelled = true;
    };
  }, [destination]);

  if (!weather) {
    return (
      <div className="bg-white rounded-2xl border border-ivory-stone p-6 shadow-soft text-sm text-muted">
        Loading weather...
      </div>
    );
  }

  const temp = weather.tempC;

  let outfits = [];
  if (temp > 30) {
    outfits = ["Cotton clothes", "Shorts", "Sunglasses", "Sandals"];
  } else if (temp > 18) {
    outfits = ["T-shirt", "Jeans", "Sneakers"];
  } else {
    outfits = ["Warm jacket", "Sweater", "Boots"];
  }

  return (
    <div className="bg-white rounded-2xl border border-ivory-stone p-6 shadow-soft">
      <h2 className="font-serif text-xl font-semibold flex items-center gap-2 mb-4 text-charcoal">
        <CloudSun className="text-sunset w-5 h-5" />
        Weather & Outfit
      </h2>

      <p className="text-sm font-semibold text-forest">Temperature: {temp}°C</p>
      <p className="text-xs text-muted mb-3">{weather.condition}</p>

      <ul className="space-y-1 text-sm text-charcoal">
        {outfits.map((o, i) => (
          <li key={i}>• {o}</li>
        ))}
      </ul>
    </div>
  );
}

export default WeatherOutfit;
