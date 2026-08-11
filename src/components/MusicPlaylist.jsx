import { useEffect,useState } from "react";
import { Music } from "lucide-react";

function MusicPlaylist({ mood,destination }){

const [playlist,setPlaylist]=useState("");

useEffect(()=>{

const getWeather=async()=>{

const res=await fetch(
`https://api.weatherapi.com/v1/current.json?key=dbb329a641694c70a35151526251309&q=${destination}&aqi=yes`
);

const data=await res.json();

const weather=data.current.condition.text.toLowerCase();

let link="";

if(weather.includes("rain")){
link="https://open.spotify.com/embed/playlist/37i9dQZF1DXbvABJXBIyiY";
}
else if(mood==="Romantic"){
link="https://open.spotify.com/embed/playlist/37i9dQZF1DX50QitC6Oqtn";
}
else if(mood==="Relax"){
link="https://open.spotify.com/embed/playlist/37i9dQZF1DX889U0CL85jj";
}
else{
link="https://open.spotify.com/embed/playlist/37i9dQZF1DX0XUsuxWHRQd";
}

setPlaylist(link);

};

getWeather();

},[destination,mood]);

return(

<div className="rounded-2xl backdrop-blur-xl bg-purple-500/10 border border-purple-300/30 p-6 shadow-xl">

<h2 className="text-xl font-semibold flex items-center gap-2 mb-4">
<Music className="text-purple-400"/>
Travel Playlist
</h2>

{playlist && (

<iframe
src={playlist}
width="100%"
height="200"
style={{borderRadius:"12px"}}
/>

)}

</div>

);

}

export default MusicPlaylist;