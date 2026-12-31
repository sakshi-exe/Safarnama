import { useEffect, useState } from "react";
import { Music } from "lucide-react";
import { fetchLiveWeather } from "../services/tripService";

export default function MusicPlaylist({ mood = "Adventure", destination = "Bali" }) {
  const [playlist, setPlaylist] = useState(
    "https://open.spotify.com/embed/playlist/37i9dQZF1DX0XUsuxWHRQd"
  );
  const [vibeLabel, setVibeLabel] = useState("Curated Road & Discovery Mix");

  useEffect(() => {
    let cancelled = false;
    fetchLiveWeather(destination).then((w) => {
      if (cancelled) return;
      const cond = (w?.condition || "").toLowerCase();
      if (cond.includes("rain")) {
        setPlaylist("https://open.spotify.com/embed/playlist/37i9dQZF1DXbvABJXBIyiY");
        setVibeLabel("Rainy Window Acoustic Mix");
      } else if (mood?.toLowerCase().includes("roman")) {
        setPlaylist("https://open.spotify.com/embed/playlist/37i9dQZF1DX50QitC6Oqtn");
        setVibeLabel("Twilight & Café Classics");
      } else if (mood?.toLowerCase().includes("relax")) {
        setPlaylist("https://open.spotify.com/embed/playlist/37i9dQZF1DX889U0CL85jj");
        setVibeLabel("Unhurried Chill Horizons");
      } else {
        setPlaylist("https://open.spotify.com/embed/playlist/37i9dQZF1DX0XUsuxWHRQd");
        setVibeLabel("Curated Road & Discovery Mix");
      }
    });
    return () => {
      cancelled = true;
    };
  }, [destination, mood]);

  return (
    <div className="bg-white rounded-2xl border border-ivory-stone p-6 shadow-soft">
      <div className="flex items-center justify-between mb-3">
        <span className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-forest">
          <Music className="w-4 h-4 text-sunset" /> Soundtrack for {destination}
        </span>
        <span className="text-[11px] text-muted">{vibeLabel}</span>
      </div>

      <iframe
        title={`Travel playlist for ${destination}`}
        src={playlist}
        width="100%"
        height="152"
        allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
        loading="lazy"
        className="rounded-xl border border-ivory-stone"
      />
    </div>
  );
}
