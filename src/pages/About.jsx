import { useNavigate } from "react-router-dom";
import { Compass, CloudSun, Map as MapIcon, Sparkles, ShieldCheck } from "lucide-react";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import { Button, PageShell, SectionHeader } from "../components/ui/Primitives";

export default function About() {
  const navigate = useNavigate();

  return (
    <PageShell>
      <Navbar />

      <main className="flex-1 pt-28 pb-20">
        <div className="max-w-6xl mx-auto px-5 sm:px-8">
          {/* Editorial Hero */}
          <div className="grid lg:grid-cols-12 gap-10 items-center mb-20">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-sunset mb-3">
                <Compass className="w-3.5 h-3.5" /> About Safarnama
              </span>
              <h1 className="font-serif text-4xl sm:text-5xl font-bold text-charcoal leading-tight">
                Crafted for travelers who care how a journey feels.
              </h1>
              <p className="text-muted text-base sm:text-lg mt-5 leading-relaxed">
                “Safarnama” means a chronicle of travels. We built this platform to replace chaotic
                spreadsheets and generic tourist checklists with an intelligent, serene planning
                studio—where AI synthesis meets real weather data, interactive route maps, and
                transparent budgeting.
              </p>
              <div className="flex flex-wrap gap-3 mt-8">
                <Button
                  variant="primary"
                  onClick={() => navigate("/planner")}
                  iconRight={<Sparkles className="w-4 h-4" />}
                >
                  Launch AI Trip Studio
                </Button>
                <Button variant="secondary" onClick={() => navigate("/explore")}>
                  Browse Destinations
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="rounded-3xl overflow-hidden border border-ivory-stone shadow-editorial h-80 sm:h-96">
                <img
                  src="https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?q=80&w=1200&auto=format&fit=crop"
                  alt="Travelers on an open mountain road"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Pillars */}
          <SectionHeader
            eyebrow="Our Architecture"
            title="What powers every Safarnama itinerary"
            align="center"
          />

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-16">
            {[
              {
                icon: Sparkles,
                title: "Contextual AI",
                desc: "Balances morning, afternoon, and twilight energy around your travel type and budget.",
              },
              {
                icon: CloudSun,
                title: "Live WeatherAPI",
                desc: "Real-time temperature, UV, and wind conditions matched with packing & outfit notes.",
              },
              {
                icon: MapIcon,
                title: "Leaflet Route Maps",
                desc: "Day-wise marker pins and connected route polylines so every commute makes sense.",
              },
              {
                icon: ShieldCheck,
                title: "Persistent Trip Vault",
                desc: "Edit stops inline, track upcoming and completed trips, and export or share cards.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="bg-white rounded-2xl border border-ivory-stone p-6 shadow-soft"
                >
                  <div className="w-11 h-11 rounded-xl bg-forest-tint text-forest flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-serif text-xl font-semibold text-charcoal mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-muted leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </PageShell>
  );
}
