import { Music, Shirt, CheckSquare } from "lucide-react";

function SmartTravelAssistant({ mood, weather }) {

let playlist =
"https://open.spotify.com/embed/playlist/37i9dQZF1DX0XUsuxWHRQd";

if(weather?.weather?.[0]?.main === "Rain"){
playlist =
"https://open.spotify.com/embed/playlist/37i9dQZF1DXbvABJXBIyiY";
}

if(mood === "Romantic"){
playlist =
"https://open.spotify.com/embed/playlist/37i9dQZF1DX50QitC6Oqtn";
}

const temp = weather?.main?.temp ?? 25;

let outfits = [];
let packing = [];

if(temp > 30){

outfits = ["Cotton shirt","Shorts","Sunglasses","Sandals"];
packing = ["Sunscreen","Cap","Water bottle"];

}

else if(temp > 18){

outfits = ["T-shirt","Jeans","Sneakers"];
packing = ["Camera","Power bank","Comfort shoes"];

}

else{

outfits = ["Warm jacket","Sweater","Boots"];
packing = ["Gloves","Thermal wear","Lip balm"];

}

return(

<div className="grid md:grid-cols-3 gap-6 mb-16">

{/* Playlist */}

<div className="rounded-2xl backdrop-blur-xl bg-purple-500/10 border border-purple-300/30 p-6">

<h2 className="font-semibold mb-3 flex items-center gap-2">
<Music size={18}/> Travel Playlist
</h2>

<iframe
src={playlist}
width="100%"
height="200"
style={{borderRadius:"12px"}}
/>

</div>

{/* Outfit */}

<div className="rounded-2xl backdrop-blur-xl bg-pink-500/10 border border-pink-300/30 p-6">

<h2 className="font-semibold mb-3 flex items-center gap-2">
<Shirt size={18}/> Outfit Suggestions
</h2>

<ul className="space-y-1">

{outfits.map((o,i)=>(
<li key={i}>• {o}</li>
))}

</ul>

</div>

{/* Packing */}

<div className="rounded-2xl backdrop-blur-xl bg-green-500/10 border border-green-300/30 p-6">

<h2 className="font-semibold mb-3 flex items-center gap-2">
<CheckSquare size={18}/> Packing List
</h2>

<ul className="space-y-1">

{packing.map((p,i)=>(
<li key={i}>• {p}</li>
))}

</ul>

</div>

</div>

);

}

export default SmartTravelAssistant;