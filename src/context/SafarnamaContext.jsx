import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { DESTINATIONS } from "../data/destinations.js";
import {
  getEdgeFunctionUrl,
  getPublishableKey,
  isSupabaseConfigured,
  supabase,
} from "../lib/supabaseClient.js";

const SafarnamaContext = createContext(null);

const STORAGE_KEYS = {
  USER: "safarnama_user_v2",
  TRIPS: "safarnama_trips_v2",
  SAVED_DESTS: "safarnama_saved_dests_v2",
  RECENT: "safarnama_recent_v2",
  ACTIVE_TRIP: "safarnama_active_trip_v2",
};

const SEED_TRIPS = [
  {
    id: "seed-kyoto-spring",
    destination: "Kyoto",
    country: "Japan",
    departure: "Bengaluru",
    startDate: "2027-04-12",
    endDate: "2027-04-16",
    daysCount: 5,
    travellers: 2,
    travelType: "Couple",
    preferences: ["Culture & Heritage", "Food Exploration", "Nature"],
    budgetTier: "Balanced",
    estimatedTotalUSD: 1620,
    currency: "INR",
    accommodation: "Boutique Ryokan",
    transport: "Scenic Rail",
    heroImage: DESTINATIONS.find((d) => d.id === "kyoto")?.image,
    status: "upcoming",
    usedLiveBackend: false,
    isSeed: true,
    createdAt: "2026-12-20T10:00:00.000Z",
    weather: {
      available: false,
      source: "Seasonal Guide",
      city: "Kyoto",
      tempC: 19,
      condition: "Spring Cherry Blossom Season",
      lat: 35.0116,
      lon: 135.7681,
    },
    itinerary: [
      {
        day: 1,
        title: "Torii Gates & Uji Matcha Heritage",
        activities: [
          {
            id: "sk-1",
            timeSlot: "Morning",
            title: "Fushimi Inari Taisha",
            description: "Ascend vermilion torii paths through cedar groves before midday crowds arrive.",
            costUSD: 0,
            travelTime: "12 min JR train",
            category: "temple",
            coords: [34.9671, 135.7727],
          },
          {
            id: "sk-2",
            timeSlot: "Afternoon",
            title: "Nishiki Market Culinary Walk",
            description: "Sample yuba tofu, sesame gelato, and handmade pottery across Kyoto's historic pantry.",
            costUSD: 25,
            travelTime: "15 min subway",
            category: "restaurant",
            coords: [35.005, 135.7649],
          },
          {
            id: "sk-3",
            timeSlot: "Evening",
            title: "Gion Shirakawa Lantern Walk",
            description: "Quiet canal-side stroll along willow trees and historic wooden teahouses.",
            costUSD: 18,
            travelTime: "10 min walk",
            category: "culture",
            coords: [35.0037, 135.7756],
          },
        ],
        food: ["Nishiki Market", "Nakamura Tokichi"],
        stay: "Ace Hotel Kyoto",
        tips: "Bring comfortable slip-on shoes for temple tatami halls.",
      },
    ],
  },
  {
    id: "seed-jaipur-winter",
    destination: "Jaipur",
    country: "India",
    departure: "New Delhi",
    startDate: "2026-11-18",
    endDate: "2026-11-21",
    daysCount: 4,
    travellers: 3,
    travelType: "Friends",
    preferences: ["Culture & Heritage", "Shopping", "Food Exploration"],
    budgetTier: "Balanced",
    estimatedTotalUSD: 340,
    currency: "INR",
    accommodation: "Heritage Haveli",
    transport: "Private Car",
    heroImage: DESTINATIONS.find((d) => d.id === "jaipur")?.image,
    status: "past",
    usedLiveBackend: false,
    isSeed: true,
    createdAt: "2026-11-05T10:00:00.000Z",
    weather: {
      available: false,
      source: "Seasonal Guide",
      city: "Jaipur",
      tempC: 25,
      condition: "Clear Desert Sun",
      lat: 26.9124,
      lon: 75.7873,
    },
    itinerary: [
      {
        day: 1,
        title: "Amber Ramparts & Pink City Bazaars",
        activities: [
          {
            id: "sj-1",
            timeSlot: "Morning",
            title: "Amer Fort & Sheesh Mahal",
            description: "Morning climb through sandstone gates overlooking Maota Lake.",
            costUSD: 8,
            travelTime: "25 min drive",
            category: "culture",
            coords: [26.9855, 75.8513],
          },
          {
            id: "sj-2",
            timeSlot: "Afternoon",
            title: "Hawa Mahal & Johari Bazaar",
            description: "Explore Old City textile workshops and historic honeycomb facades.",
            costUSD: 20,
            travelTime: "18 min drive",
            category: "shopping",
            coords: [26.9239, 75.8267],
          },
          {
            id: "sj-3",
            timeSlot: "Evening",
            title: "Nahargarh Fort Sunset",
            description: "Golden panoramic views over the illuminated city below.",
            costUSD: 12,
            travelTime: "25 min hill road",
            category: "nature",
            coords: [26.9373, 75.8155],
          },
        ],
        food: ["Bar Palladio", "Lassiwala MI Road"],
        stay: "Samode Haveli",
        tips: "Start Amer Fort by 8:30 AM for golden light.",
      },
    ],
  },
];

function loadJson(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function mapDbTripToClient(row) {
  return {
    id: row.client_trip_id || row.id,
    dbId: row.id,
    destination: row.destination,
    country: row.country || "",
    departure: row.departure || "",
    startDate: row.start_date || "",
    endDate: row.end_date || "",
    daysCount: row.days_count,
    travellers: row.travellers,
    travelType: row.travel_type,
    preferences: row.preferences || [],
    budgetTier: row.budget_tier,
    budgetAmountUSD: Number(row.budget_amount_usd || 0),
    estimatedTotalUSD: Number(row.estimated_total_usd || 0),
    currency: row.currency || "INR",
    accommodation: row.accommodation || "",
    transport: row.transport || "",
    heroImage:
      row.hero_image ||
      DESTINATIONS.find((d) => d.name.toLowerCase() === row.destination?.toLowerCase())?.image ||
      "https://images.unsplash.com/photo-1501785888041-af3ef285b470?q=80&w=1200&auto=format&fit=crop",
    status: row.status || "upcoming",
    usedLiveBackend: Boolean(row.used_live_ai),
    itinerary: row.itinerary || [],
    weather: row.weather_snapshot || null,
    highlights: row.metadata?.highlights || [],
    foodSpots: row.metadata?.foodSpots || [],
    accommodations: row.metadata?.accommodations || [],
    gallery: row.metadata?.gallery || [],
    budgetBreakdown: row.metadata?.budgetBreakdown || null,
    createdAt: row.created_at,
  };
}

export function SafarnamaProvider({ children }) {
  const [authLoading, setAuthLoading] = useState(Boolean(isSupabaseConfigured));
  const [user, setUser] = useState(() =>
    loadJson(STORAGE_KEYS.USER, {
      id: null,
      isAuthenticated: false,
      name: "Explorer",
      email: "",
      phone: "",
      city: "Mumbai",
      age: "",
      mood: "Culture & Heritage",
      budget: "Balanced",
      weatherPref: "Crisp & Mild",
      interests: ["Photography", "Local Food", "Architecture"],
      joinedYear: 2026,
    })
  );

  const [savedTrips, setSavedTrips] = useState(() => loadJson(STORAGE_KEYS.TRIPS, SEED_TRIPS));
  const [savedDestinations, setSavedDestinations] = useState(() =>
    loadJson(STORAGE_KEYS.SAVED_DESTS, ["bali", "kyoto", "udaipur"])
  );
  const [recentItineraries, setRecentItineraries] = useState(() => loadJson(STORAGE_KEYS.RECENT, []));
  const [activeTrip, setActiveTrip] = useState(() => loadJson(STORAGE_KEYS.ACTIVE_TRIP, null));
  const [quota, setQuota] = useState({
    itineraryUsed: 0,
    itineraryLimit: 8,
    chatUsed: 0,
    chatLimit: 25,
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.TRIPS, JSON.stringify(savedTrips));
  }, [savedTrips]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.SAVED_DESTS, JSON.stringify(savedDestinations));
  }, [savedDestinations]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.RECENT, JSON.stringify(recentItineraries));
  }, [recentItineraries]);

  useEffect(() => {
    if (activeTrip) {
      localStorage.setItem(STORAGE_KEYS.ACTIVE_TRIP, JSON.stringify(activeTrip));
    }
  }, [activeTrip]);

  const syncCloudState = useCallback(async (session) => {
    if (!supabase || !session?.user) return;
    const authUser = session.user;

    try {
      const pubKey = getPublishableKey();
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
        ...(pubKey ? { apikey: pubKey } : {}),
      };

      // Fetch profile, preferences, saved destinations, and quota
      const profileRes = await fetch(getEdgeFunctionUrl("manage-profile"), {
        method: "GET",
        headers,
      });

      if (profileRes.ok) {
        const pData = await profileRes.json();
        setUser({
          id: authUser.id,
          isAuthenticated: true,
          name:
            pData.profile?.full_name ||
            authUser.user_metadata?.full_name ||
            authUser.email?.split("@")[0] ||
            "Explorer",
          email: pData.profile?.email || authUser.email || "",
          phone: pData.profile?.phone || "",
          city: pData.profile?.city || authUser.user_metadata?.city || "Mumbai",
          age: pData.profile?.age ? String(pData.profile.age) : "",
          mood: pData.preferences?.mood || "Culture & Heritage",
          budget: pData.preferences?.budget_tier || "Balanced",
          weatherPref: pData.preferences?.weather_pref || "Crisp & Mild",
          interests: pData.preferences?.interests?.length
            ? pData.preferences.interests
            : ["Photography", "Local Food"],
          joinedYear: new Date(authUser.created_at || Date.now()).getFullYear(),
        });

        if (Array.isArray(pData.savedDestinations) && pData.savedDestinations.length > 0) {
          setSavedDestinations(pData.savedDestinations.map((d) => d.destination_id));
        }
        if (pData.quota) setQuota(pData.quota);
      }

      // Migrate any non-seed localStorage trips cleanly to PostgreSQL via client_trip_id upsert
      const localTrips = loadJson(STORAGE_KEYS.TRIPS, []).filter((t) => !t.isSeed && !t.dbId);
      for (const localTrip of localTrips) {
        await fetch(getEdgeFunctionUrl("save-trip"), {
          method: "POST",
          headers,
          body: JSON.stringify(localTrip),
        }).catch(() => {});
      }

      // Fetch authoritative user trips from Postgres (preserving local seed trips alongside)
      const tripsRes = await fetch(getEdgeFunctionUrl("save-trip"), {
        method: "GET",
        headers,
      });

      if (tripsRes.ok) {
        const tData = await tripsRes.json();
        const cloudTrips = (tData.trips || []).map(mapDbTripToClient);
        const existingLocalSeeds = loadJson(STORAGE_KEYS.TRIPS, SEED_TRIPS).filter((t) => t.isSeed);
        const mergedIds = new Set(cloudTrips.map((t) => t.id));
        const combined = [
          ...cloudTrips,
          ...existingLocalSeeds.filter((s) => !mergedIds.has(s.id)),
        ];
        setSavedTrips(combined);
      }
    } catch {
      // Retain local state gracefully on transient network issue
    }
  }, []);

  useEffect(() => {
    if (!supabase) return;

    let mounted = true;
    supabase.auth.getSession().then(async ({ data }) => {
      if (!mounted) return;
      if (data?.session?.user) {
        await syncCloudState(data.session);
      }
      if (mounted) setAuthLoading(false);
    });

    const { data: sub } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        syncCloudState(session);
      } else {
        setUser((prev) => ({
          ...prev,
          id: null,
          isAuthenticated: false,
        }));
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [syncCloudState]);

  const loginUser = (details = {}) => {
    setUser((prev) => ({ ...prev, ...details, isAuthenticated: true }));
  };

  const logoutUser = async () => {
    if (supabase) {
      await supabase.auth.signOut().catch(() => {});
    }
    setUser((prev) => ({ ...prev, id: null, isAuthenticated: false }));
  };

  const updatePreferences = async (prefs) => {
    setUser((prev) => ({ ...prev, ...prefs }));

    if (supabase) {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (token) {
        const pubKey = getPublishableKey();
        await fetch(getEdgeFunctionUrl("manage-profile"), {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...(pubKey ? { apikey: pubKey } : {}),
          },
          body: JSON.stringify({
            profile: {
              name: prefs.name ?? user.name,
              city: prefs.city ?? user.city,
              age: prefs.age ?? user.age,
              phone: prefs.phone ?? user.phone,
            },
            preferences: {
              mood: prefs.mood ?? user.mood,
              budget: prefs.budget ?? user.budget,
              weatherPref: prefs.weatherPref ?? user.weatherPref,
              interests: prefs.interests ?? user.interests,
            },
          }),
        }).catch(() => {});
      }
    }
  };

  const recordRecentTrip = (trip) => {
    if (!trip) return;
    setActiveTrip(trip);
    setRecentItineraries((prev) => {
      const filtered = prev.filter((t) => t.id !== trip.id);
      return [trip, ...filtered].slice(0, 6);
    });
  };

  const saveTrip = async (trip) => {
    if (!trip) return;
    const cleaned = { ...trip, isSeed: false };
    setSavedTrips((prev) => {
      const exists = prev.some((t) => t.id === cleaned.id);
      return exists ? prev.map((t) => (t.id === cleaned.id ? cleaned : t)) : [cleaned, ...prev];
    });

    if (supabase) {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (token) {
        const pubKey = getPublishableKey();
        const res = await fetch(getEdgeFunctionUrl("save-trip"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...(pubKey ? { apikey: pubKey } : {}),
          },
          body: JSON.stringify(cleaned),
        }).catch(() => null);

        if (res?.ok) {
          const savedData = await res.json();
          if (savedData?.trip?.id) {
            setSavedTrips((prev) =>
              prev.map((t) => (t.id === cleaned.id ? { ...t, dbId: savedData.trip.id } : t))
            );
          }
        }
      }
    }
  };

  const deleteTrip = async (tripId) => {
    const target = savedTrips.find((t) => t.id === tripId);
    setSavedTrips((prev) => prev.filter((t) => t.id !== tripId));

    if (supabase && target?.dbId) {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (token) {
        const pubKey = getPublishableKey();
        await fetch(`${getEdgeFunctionUrl("save-trip")}?id=${encodeURIComponent(target.dbId)}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${token}`,
            ...(pubKey ? { apikey: pubKey } : {}),
          },
        }).catch(() => {});
      }
    }
  };

  const toggleTripStatus = async (tripId) => {
    const target = savedTrips.find((t) => t.id === tripId);
    if (!target) return;
    const nextStatus = target.status === "upcoming" ? "past" : "upcoming";

    setSavedTrips((prev) =>
      prev.map((t) => (t.id === tripId ? { ...t, status: nextStatus } : t))
    );

    if (supabase && target.dbId) {
      const { data } = await supabase.auth.getSession();
      const token = data?.session?.access_token;
      if (token) {
        const pubKey = getPublishableKey();
        await fetch(getEdgeFunctionUrl("save-trip"), {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...(pubKey ? { apikey: pubKey } : {}),
          },
          body: JSON.stringify({ id: target.dbId, status: nextStatus }),
        }).catch(() => {});
      }
    }
  };

  const toggleSaveDestination = async (destId) => {
    const normalized = destId.toLowerCase();
    const removing = savedDestinations.includes(normalized);
    setSavedDestinations((prev) =>
      removing ? prev.filter((id) => id !== normalized) : [normalized, ...prev]
    );

    if (supabase && user.id) {
      if (removing) {
        await supabase
          .from("saved_destinations")
          .delete()
          .eq("user_id", user.id)
          .eq("destination_id", normalized)
          .catch(() => {});
      } else {
        const destObj = DESTINATIONS.find((d) => d.id.toLowerCase() === normalized);
        await supabase
          .from("saved_destinations")
          .upsert(
            {
              user_id: user.id,
              destination_id: normalized,
              destination_name: destObj?.name || destId,
              country: destObj?.country || null,
              image_url: destObj?.image || null,
            },
            { onConflict: "user_id,destination_id" }
          )
          .catch(() => {});
      }
    }
  };

  return (
    <SafarnamaContext.Provider
      value={{
        authLoading,
        user,
        quota,
        savedTrips,
        savedDestinations,
        recentItineraries,
        activeTrip,
        setActiveTrip,
        loginUser,
        logoutUser,
        updatePreferences,
        recordRecentTrip,
        saveTrip,
        deleteTrip,
        toggleTripStatus,
        toggleSaveDestination,
      }}
    >
      {children}
    </SafarnamaContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useSafarnama() {
  const ctx = useContext(SafarnamaContext);
  if (!ctx) {
    throw new Error("useSafarnama must be used inside SafarnamaProvider");
  }
  return ctx;
}
