import { useEffect, useState } from "react";
import { CloudSun } from "lucide-react";
import { fetchLiveWeather } from "../services/tripService";

function WeatherSection({ destination, setWeatherData }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    if (!destination) {
      return;
    }

    fetchLiveWeather(destination).then((data) => {
      if (cancelled) return;
      setWeather(data);
      setWeatherData?.(data);
      setLoading(false);
    });

    return () => {
      cancelled = true;
    };
  }, [destination, setWeatherData]);

  if (loading) {
    return (
      <div className="bg-white border border-ivory-stone rounded-2xl p-6 text-muted text-sm shadow-soft">
        Loading weather...
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="bg-white border border-ivory-stone rounded-2xl p-6 text-muted text-sm shadow-soft">
        Weather unavailable
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-forest text-ivory p-6 shadow-soft mb-12">
      <h2 className="font-serif text-xl font-semibold flex items-center gap-2 mb-4">
        <CloudSun className="text-sunset w-5 h-5" />
        Weather Forecast
      </h2>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div>
          <p className="text-xs text-ivory/70">City</p>
          <p className="font-medium">{weather.city}</p>
        </div>
        <div>
          <p className="text-xs text-ivory/70">Temperature</p>
          <p className="font-medium">{weather.tempC} °C</p>
        </div>
        <div>
          <p className="text-xs text-ivory/70">Condition</p>
          <p className="font-medium">{weather.condition}</p>
        </div>
        <div>
          <p className="text-xs text-ivory/70">Wind</p>
          <p className="font-medium">{weather.windKph} km/h</p>
        </div>
        <div>
          <p className="text-xs text-ivory/70">Humidity</p>
          <p className="font-medium">{weather.humidity}%</p>
        </div>
        <div>
          <p className="text-xs text-ivory/70">UV Index</p>
          <p className="font-medium">{weather.uv}</p>
        </div>
      </div>
    </div>
  );
}

export default WeatherSection;
