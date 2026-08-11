import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { Typewriter } from "react-simple-typewriter";
import ParticlesBackground from "../components/ParticlesBackground";
import SuperSearchBar from "../components/SuperSearchBar";

function Planner() {

  const navigate = useNavigate();

  const [destination,setDestination] = useState("");
  const [loading,setLoading] = useState(false);
  const [mood,setMood] = useState("");
  const [budget,setBudget] = useState("");
  const [days,setDays] = useState("");

  const generatePlan = () => {

    if(!destination){
      alert("Enter destination");
      return;
    }

    setLoading(true);

    setTimeout(()=>{
      setLoading(false);

      navigate("/results",{
        state:{destination,mood,budget,days}
      });

    },2000);
  };

  return (

<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-black via-indigo-950 to-black text-white relative overflow-hidden p-6">

<ParticlesBackground/>

{/* glowing background */}
<div className="absolute top-0 left-0 w-72 h-72 bg-purple-500/30 blur-[140px] rounded-full"/>
<div className="absolute bottom-0 right-0 w-72 h-72 bg-blue-500/30 blur-[140px] rounded-full"/>

<motion.div
initial={{opacity:0,y:40}}
animate={{opacity:1,y:0}}
transition={{duration:0.7}}
className="bg-white/5 backdrop-blur-3xl border border-white/10 p-10 rounded-3xl max-w-xl w-full shadow-2xl relative z-10"
>

<h1 className="text-3xl font-bold mb-3">

<Typewriter
words={[
"Plan your dream trip ✈️",
"Discover hidden gems 🏝",
"AI builds your itinerary 🤖"
]}
loop
cursor
/>

</h1>

<p className="text-white/50 text-sm mb-8">
Let AI craft the perfect itinerary
</p>

{/* SUPER SEARCH BAR */}

<div className="mb-6">
<SuperSearchBar
destination={destination}
setDestination={setDestination}
/>
</div>

{/* MOOD */}

<select
value={mood}
onChange={(e)=>setMood(e.target.value)}
className="w-full p-3 mb-4 rounded-xl bg-white/5 border border-white/10 outline-none"
>

<option value="">Select Mood</option>
<option>Adventure</option>
<option>Relax</option>
<option>Romantic</option>
<option>Spiritual</option>

</select>

{/* BUDGET */}

<select
value={budget}
onChange={(e)=>setBudget(e.target.value)}
className="w-full p-3 mb-4 rounded-xl bg-white/5 border border-white/10 outline-none"
>

<option value="">Select Budget</option>
<option>Low</option>
<option>Medium</option>
<option>Luxury</option>

</select>

{/* DAYS */}

<input
value={days}
onChange={(e)=>setDays(e.target.value)}
placeholder="Number of days"
type="number"
className="w-full p-3 mb-6 rounded-xl bg-white/5 border border-white/10 placeholder-white/30 outline-none"
/>

{/* BUTTON */}

<button
onClick={generatePlan}
disabled={loading}
className="w-full py-3.5 rounded-xl bg-gradient-to-r from-blue-500 to-purple-600 font-semibold flex items-center justify-center gap-2 hover:scale-[1.02] transition"
>

{loading ? "Planning..." : <> <Sparkles size={18}/> Generate AI Plan </>}

</button>

</motion.div>

</div>

);
}

export default Planner;