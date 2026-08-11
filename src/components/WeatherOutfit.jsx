import { useEffect, useState } from "react";
import { CloudSun } from "lucide-react";

function WeatherOutfit({ destination }) {

const [weather,setWeather] = useState(null);

useEffect(()=>{

const fetchWeather = async()=>{

const res = await fetch(
`https://api.weatherapi.com/v1/current.json?key=dbb329a641694c70a35151526251309&q=${destination}&aqi=yes`
);

const data = await res.json();
setWeather(data);

};

fetchWeather();

},[destination]);

if(!weather) return <div>Loading weather...</div>;

const temp = weather.current.temp_c;

let outfits = [];

if(temp > 30){
outfits=["Cotton clothes","Shorts","Sunglasses","Sandals"];
}
else if(temp>18){
outfits=["T-shirt","Jeans","Sneakers"];
}
else{
outfits=["Warm jacket","Sweater","Boots"];
}

return(

<div className="rounded-2xl backdrop-blur-xl bg-blue-500/10 border border-blue-300/30 p-6 shadow-xl">

<h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
<CloudSun className="text-blue-400"/>
Weather & Outfit
</h2>

<p>Temperature: {temp}°C</p>
<p className="mb-3">{weather.current.condition.text}</p>

<ul>
{outfits.map((o,i)=>(
<li key={i}>• {o}</li>
))}
</ul>

</div>

);

}

export default WeatherOutfit;