import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { MapPin, Sparkles, Wallet } from "lucide-react";

export default function PlannerSearch() {

  const navigate = useNavigate();

  const [destination, setDestination] = useState("");
  const [mood, setMood] = useState("Adventure");
  const [budget, setBudget] = useState("Budget");

  const handleSearch = () => {

    if (!destination) return;

    navigate("/results", {
      state: { destination, mood, budget }
    });

  };

  return (

    <div className="max-w-6xl mx-auto px-6">

      {/* Glass Card */}

      <div className="bg-white/80 backdrop-blur-lg border border-gray-200 shadow-2xl rounded-3xl p-8">

        <h2 className="text-2xl font-semibold text-gray-800 mb-6">
          Plan your next journey ✨
        </h2>

        <div className="grid md:grid-cols-4 gap-6">

          {/* Destination */}

          <div>

            <label className="text-sm text-gray-500">
              Destination
            </label>

            <div className="flex items-center border rounded-xl px-3 mt-1 focus-within:ring-2 focus-within:ring-blue-400">

              <MapPin className="text-gray-400 mr-2" size={18} />

              <input
                type="text"
                placeholder="Where to?"
                className="w-full py-2 outline-none bg-transparent"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
              />

            </div>

          </div>

          {/* Mood */}

          <div>

            <label className="text-sm text-gray-500">
              Travel Mood
            </label>

            <div className="flex items-center border rounded-xl px-3 mt-1 focus-within:ring-2 focus-within:ring-purple-400">

              <Sparkles className="text-gray-400 mr-2" size={18} />

              <select
                className="w-full py-2 outline-none bg-transparent"
                value={mood}
                onChange={(e) => setMood(e.target.value)}
              >
                <option>Adventure</option>
                <option>Relax</option>
                <option>Romantic</option>
                <option>Party</option>
                <option>Nature</option>
              </select>

            </div>

          </div>

          {/* Budget */}

          <div>

            <label className="text-sm text-gray-500">
              Budget
            </label>

            <div className="flex items-center border rounded-xl px-3 mt-1 focus-within:ring-2 focus-within:ring-green-400">

              <Wallet className="text-gray-400 mr-2" size={18} />

              <select
                className="w-full py-2 outline-none bg-transparent"
                value={budget}
                onChange={(e) => setBudget(e.target.value)}
              >
                <option>Budget</option>
                <option>Standard</option>
                <option>Luxury</option>
              </select>

            </div>

          </div>

          {/* Button */}

          <div className="flex items-end">

            <button
              onClick={handleSearch}
              className="w-full py-3 rounded-xl font-medium text-white 
              bg-gradient-to-r from-blue-600 to-indigo-600 
              hover:scale-105 hover:shadow-xl 
              transition-all duration-300"
            >
              Generate Trip ✈️
            </button>

          </div>

        </div>

      </div>

    </div>

  );
}