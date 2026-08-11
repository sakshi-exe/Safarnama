import { useState } from "react";
import { Search, MapPin, TrendingUp } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const destinations = [
  {
    name: "Bali",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e"
  },
  {
    name: "Paris",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34"
  },
  {
    name: "Dubai",
    image: "https://images.unsplash.com/photo-1512453979798-5ea266f8880c"
  },
  {
    name: "Tokyo",
    image: "https://images.unsplash.com/photo-1549692520-acc6669e2f0c"
  },
  {
    name: "Maldives",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e"
  },
  {
    name: "Manali",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23"
  },
  {
    name: "Goa",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2"
  }
];

export default function SuperSearchBar({ destination, setDestination }) {

  const [suggestions,setSuggestions] = useState([]);
  const [hovered,setHovered] = useState(null);
  const [focused,setFocused] = useState(false);

  const handleChange = (e) => {

    const value = e.target.value;
    setDestination(value);

    if(value===""){
      setSuggestions(destinations.slice(0,5)); // trending
      return;
    }

    const filtered = destinations.filter(d =>
      d.name.toLowerCase().includes(value.toLowerCase())
    );

    setSuggestions(filtered);
  };

  return (

<div className="relative">

{/* SEARCH BAR */}

<motion.div
animate={{ scale: focused ? 1.02 : 1 }}
className={`flex items-center gap-3 px-4 py-3 rounded-full border backdrop-blur-xl transition-all duration-300

${focused
? "bg-white/10 border-white/30 shadow-lg shadow-blue-500/20"
: "bg-white/5 border-white/10"
}
`}
>

<Search size={18} className="text-white/50"/>

<input
value={destination}
onFocus={()=>{
setFocused(true)
setSuggestions(destinations.slice(0,5))
}}
onBlur={()=>setTimeout(()=>setFocused(false),200)}
onChange={handleChange}
placeholder="Search destinations, beaches, mountains..."
className="w-full bg-transparent outline-none placeholder-white/40"
/>

</motion.div>

{/* DROPDOWN */}

<AnimatePresence>

{suggestions.length>0 && focused && (

<motion.div
initial={{opacity:0,y:-10}}
animate={{opacity:1,y:0}}
exit={{opacity:0}}
className="absolute w-full mt-3 bg-white text-black rounded-2xl shadow-2xl overflow-hidden z-30"
>

{destination === "" && (
<div className="px-4 py-2 text-xs text-gray-500 flex items-center gap-2">
<TrendingUp size={14}/> Trending Destinations
</div>
)}

{suggestions.map((item,i)=>(
<div
key={i}
onMouseEnter={()=>setHovered(item)}
onMouseLeave={()=>setHovered(null)}
onClick={()=>{
setDestination(item.name)
setSuggestions([])
}}
className="flex items-center gap-3 px-4 py-3 hover:bg-gray-100 cursor-pointer text-sm"
>

<MapPin size={16}/>

{item.name}

</div>
))}

</motion.div>

)}

</AnimatePresence>

{/* HOVER PREVIEW */}

<AnimatePresence>

{hovered && (

<motion.img
initial={{opacity:0,scale:0.95}}
animate={{opacity:1,scale:1}}
exit={{opacity:0}}
src={hovered.image}
className="absolute left-full top-0 ml-4 w-64 h-40 object-cover rounded-xl shadow-2xl"
/>

)}

</AnimatePresence>

</div>

);

}