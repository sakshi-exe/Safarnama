import { Shirt } from "lucide-react";

function OutfitSuggestions({ mood }) {

const outfits = {
Adventure: [
{ name: "Hiking Outfit", img: "https://images.unsplash.com/photo-1520975922284-7b5a0a94c2d0" },
{ name: "Sporty Travel Wear", img: "https://images.unsplash.com/photo-1514996937319-344454492b37" }
],

Relax: [
{ name: "Beach Casual", img: "https://images.unsplash.com/photo-1503342217505-b0a15ec3261c" },
{ name: "Resort Outfit", img: "https://images.unsplash.com/photo-1520974735194-92f2c4b8d3c0" }
],

Romantic: [
{ name: "Elegant Dinner Outfit", img: "https://images.unsplash.com/photo-1520975916090-3105956dac38" },
{ name: "Stylish Date Outfit", img: "https://images.unsplash.com/photo-1509631179647-0177331693ae" }
],

Spiritual: [
{ name: "Comfortable Ethnic Wear", img: "https://images.unsplash.com/photo-1530845644184-14b6e3d8b7e1" },
{ name: "Simple Cotton Outfit", img: "https://images.unsplash.com/photo-1520975627978-4c3c3f9cbd32" }
]
};

const items = outfits[mood] || outfits["Adventure"];

return (

<div className="rounded-2xl backdrop-blur-xl bg-pink-500/10 border border-pink-300/30 p-6 shadow-xl">

<h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
<Shirt className="text-pink-400"/>
Outfit Inspiration
</h2>

<div className="grid grid-cols-2 gap-4">

{items.map((item,i)=>(
<div key={i} className="rounded-xl overflow-hidden">

<img
src={item.img}
className="h-28 w-full object-cover"
/>

<p className="text-sm mt-2 text-white/80">
{item.name}
</p>

</div>
))}

</div>

</div>

);
}

export default OutfitSuggestions;