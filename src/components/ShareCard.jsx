import { useRef } from "react";
import { toPng } from "html-to-image";
import { saveAs } from "file-saver";
import { Download, Sparkles } from "lucide-react";
import { BrandLogo, Button } from "./ui/Primitives";

export default function ShareCard({ destination, days, mood, story }) {
  const ref = useRef(null);

  const downloadCard = async () => {
    if (!ref.current) return;
    const dataUrl = await toPng(ref.current, { pixelRatio: 2 });
    saveAs(dataUrl, `safarnama-${(destination || "trip").toLowerCase()}.png`);
  };

  return (
    <div className="space-y-4">
      <div
        ref={ref}
        className="relative rounded-3xl overflow-hidden bg-forest text-ivory p-8 sm:p-10 shadow-editorial border border-white/15"
      >
        <div
          className="absolute inset-0 opacity-25 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1506929562872-bb421503ef21?q=80&w=1200&auto=format&fit=crop')",
          }}
        />
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-10">
            <BrandLogo light size="sm" />
            <span className="px-3 py-1 rounded-full bg-white/15 text-xs font-semibold uppercase tracking-wider">
              AI Travel Journal
            </span>
          </div>

          <h2 className="font-serif text-4xl font-bold leading-tight">
            {destination || "Your Journey"}
          </h2>
          <p className="text-ivory/85 text-sm mt-3 max-w-md leading-relaxed">
            {story ||
              "Curated morning, afternoon, and twilight explorations crafted with Safarnama."}
          </p>

          <div className="flex flex-wrap gap-2 mt-6">
            {days && (
              <span className="px-3.5 py-1 rounded-full bg-sunset text-white text-xs font-semibold">
                {days} Days
              </span>
            )}
            {mood && (
              <span className="px-3.5 py-1 rounded-full bg-white/15 text-ivory text-xs font-semibold inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" /> {mood}
              </span>
            )}
          </div>
        </div>
      </div>

      <Button
        variant="primary"
        onClick={downloadCard}
        iconRight={<Download className="w-4 h-4" />}
      >
        Download Postcard PNG
      </Button>
    </div>
  );
}
