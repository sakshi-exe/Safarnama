import { CheckSquare } from "lucide-react";

function PackingChecklist(){

const items=[
"Passport",
"Phone Charger",
"Sunglasses",
"Comfort Shoes",
"Camera",
"Travel Documents"
];

return(

<div className="rounded-2xl backdrop-blur-xl bg-green-500/10 border border-green-300/30 p-6 shadow-xl">

<h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
<CheckSquare className="text-green-400"/>
Packing Checklist
</h2>

<ul>

{items.map((item,i)=>(
<li key={i}>• {item}</li>
))}

</ul>

</div>

);

}

export default PackingChecklist;