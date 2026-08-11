import { useEffect, useState } from "react";
import { CloudSun } from "lucide-react";

function WeatherSection({ destination, setWeatherData }) {

  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {

    const fetchWeather = async () => {

      try {

        const res = await fetch(
          `http://api.weatherapi.com/v1/current.json?key=dbb329a641694c70a35151526251309&q=${destination}&aqi=yes`
        );

        const data = await res.json();

        setWeather(data);
        setWeatherData(data);

      } catch (err) {
        console.log("Weather error:", err);
      }

      setLoading(false);
    };

    if (destination) {
      fetchWeather();
    }

  }, [destination, setWeatherData]);

  if (loading) {
    return (
      <div className="bg-blue-500/10 border border-blue-300/30 rounded-xl p-6 text-white">
        Loading weather...
      </div>
    );
  }

  if (!weather) {
    return (
      <div className="bg-blue-500/10 border border-blue-300/30 rounded-xl p-6 text-white">
        Weather unavailable
      </div>
    );
  }

  return (

    <div className="rounded-2xl backdrop-blur-xl bg-blue-500/10 border border-blue-300/30 p-6 shadow-xl mb-12">

      <h2 className="text-xl font-semibold flex items-center gap-2 mb-4">

        <CloudSun className="text-blue-400"/>

        Weather Forecast

      </h2>

      <div className="grid md:grid-cols-4 gap-4 text-white/80">

        <div>
          <p className="text-sm text-gray-300">City</p>
          <p className="font-medium">{weather.location.name}</p>
        </div>

        <div>
          <p className="text-sm text-gray-300">Temperature</p>
          <p className="font-medium">{weather.current.temp_c} °C</p>
        </div>

        <div>
          <p className="text-sm text-gray-300">Condition</p>
          <p className="font-medium">{weather.current.condition.text}</p>
        </div>

        <div>
          <p className="text-sm text-gray-300">Wind</p>
          <p className="font-medium">{weather.current.wind_kph} km/h</p>
        </div>

        <div>
          <p className="text-sm text-gray-300">Humidity</p>
          <p className="font-medium">{weather.current.humidity}%</p>
        </div>

        <div>
          <p className="text-sm text-gray-300">UV Index</p>
          <p className="font-medium">{weather.current.uv}</p>
        </div>

      </div>

    </div>

  );
}

export default WeatherSection;