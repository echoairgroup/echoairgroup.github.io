(() => {
"use strict";
const API=(window.ECHO_API_URL||"https://echo-air-group-api.onrender.com/api").replace(/\/$/,"");
const CSV="https://raw.githubusercontent.com/davidmegginson/ourairports-data/main/airports.csv";
const $=id=>document.getElementById(id);
const fmt=n=>Number(n||0).toLocaleString("en-GB");
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=String(value);return n;};
const date=v=>{if(!v)return"Not available";const d=new Date(v);return Number.isNaN(d.getTime())?"Not available":d.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"});};
let routes=[],airports=[],map=null,markers=new Map(),routeLayer=null,markerLayer=null,selected="";
function csvRow(line){const out=[];let value="",quoted=false;for(let i=0;i<line.length;i++){const c=line[i];if(c==='"'&&quoted&&line[i+1]==='"'){value+='"';i++;}else if(c==='"')quoted=!quoted;else if(c===","&&!quoted){out.push(value);value="";}else value+=c;}out.push(value);return out;}
async function json(path){const r=await fetch(API+path,{cache:"no-store",headers:{Accept:"application/json"}});const d=await r.json().catch(()=>({}));if(!r.ok)throw new Error(d.error||"Unable to load NewSky route data.");return d;}
async function airportDetails(codes){
 const key="eag-airport-reference-v1";let cached=null;
 try{cached=JSON.parse(localStorage.getItem(key)||"null");}catch(_){}
 if(cached&&cached.savedAt&&Date.now()-cached.savedAt<7*86400000&&codes.every(c=>cached.items&&cached.items[c]))return cached.items;
 const r=await fetch(CSV,{cache:"force-cache"});if(!r.ok)throw new Error("Airport reference data unavailable.");
 const lines=(await r.text()).split(/\r?\n/),headers=csvRow(lines[0]),col=Object.fromEntries(headers.map((h,i)=>[h,i])),wanted=new Set(codes),items={};
 for(let i=1;i<lines.length;i++){if(!lines[i])continue;const row=csvRow(lines[i]),code=String(row[col.icao_code]||"").toUpperCase().trim();if(!wanted.has(code))continue;
 const lat=Number(row[col.latitude_deg]),lon=Number(row[col.longitude_deg]);if(!Number.isFinite(lat)||!Number.isFinite(lon))continue;
 items[code]={name:row[col.name]||code,city:row[col.municipality]||"",country:row[col.iso_country]||"",lat,lon};}
 try{localStorage.setItem(key,JSON.stringify({savedAt:Date.now(),items}));}catch(_){}
 return items;
}
function buildAirportList(details){
 const index=new Map();
 routes.forEach(r=>{const from=String(r.departure||"").toUpperCase(),to=String(r.arrival||"").toUpperCase(),flights=Number(r.totalFlights)||0,recent=Number(r.flights30d)||0;if(!from||!to||from===to)return;
 [[from,to],[to,from]].forEach(([code,other])=>{if(!index.has(code))index.set(code,{code,movements:0,recent:0,connections:new Set(),routeCount:0});const a=index.get(code);a.movements+=flights;a.recent+=recent;a.connections.add(other);a.routeCount++;});});
 airports=Array.from(index.values()).map(a=>({...a,...(details[a.code]||{}),name:(details[a.code]||{}).name||a.code}));
}
function stats(network){
 const total=routes.reduce((s,r)=>s+(Number(r.totalFlights)||0),0),recent=routes.reduce((s,r)=>s+(Number(r.flights30d)||0),0);
 const values=[["Airports in network",airports.length,"Unique ICAO airports"],["Recorded route pairs",routes.length,"Active and archived routes"],["Completed flights",total,"Imported NewSky route totals"],["Flights · last 30 days",recent,"Recent imported activity"]];
 const root=$("airportExplorerStats");root.replaceChildren();values.forEach(([label,value,note])=>{const c=el("article","airport-stat");c.append(el("span","",label),el("strong","",fmt(value)),el("small","",note));root.append(c);});
 $("airportExplorerSync").textContent="NewSky data synced "+date(network.lastSyncedAt);
}
function safeText(value){return String(value||"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function initMap(){
 const target=$("airportExplorerMap");if(!window.L){target.replaceChildren(el("div","airport-map-fallback","The interactive map is unavailable. The airport directory remains usable."));$("airportMapStatus").textContent="Map unavailable";return;}
 map=L.map(target,{scrollWheelZoom:false,worldCopyJump:true}).setView([25,4],2);
 L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:18,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'}).addTo(map);
 routeLayer=L.layerGroup().addTo(map);markerLayer=L.layerGroup().addTo(map);
}
function drawMap(){
 if(!map)return;routeLayer.clearLayers();markerLayer.clearLayers();markers.clear();
 const coords=new Map(airports.filter(a=>Number.isFinite(a.lat)&&Number.isFinite(a.lon)).map(a=>[a.code,[a.lat,a.lon]]));
 routes.forEach(r=>{const a=coords.get(String(r.departure||"").toUpperCase()),b=coords.get(String(r.arrival||"").toUpperCase());if(a&&b)L.polyline([a,b],{color:"#8bab45",weight:1.6,opacity:.48}).addTo(routeLayer);});
 airports.forEach(a=>{if(!Number.isFinite(a.lat)||!Number.isFinite(a.lon))return;const marker=L.circleMarker([a.lat,a.lon],{radius:Math.max(4,Math.min(12,4+Math.log10(Math.max(1,a.movements))*1.7)),color:"#26351b",weight:1.5,fillColor:"#ace336",fillOpacity:.88}).addTo(markerLayer);
 marker.bindPopup("<strong>"+safeText(a.code)+"</strong><br>"+safeText(a.name)+"<br>"+fmt(a.movements)+" recorded movements");marker.on("click",()=>select(a.code,false));markers.set(a.code,marker);});
 const bounds=Array.from(coords.values());if(bounds.length>1)map.fitBounds(bounds,{padding:[22,22],maxZoom:5});else if(bounds.length===1)map.setView(bounds[0],5);
}
function detail(a){
 const root=$("airportExplorerDetail");root.replaceChildren();root.append(el("span","airport-detail-kicker","AIRPORT DETAILS"));
 if(!a){root.append(el("h3","","Select an airport"),el("p","","Choose an airport from the list or select a marker on the map."));return;}
 root.append(el("h3","",a.name),el("p","airport-detail-code",a.code),el("p","airport-detail-location",[a.city,a.country].filter(Boolean).join(" · ")||"Reference details unavailable"));
 const grid=el("div","airport-detail-metrics");[["Recorded movements",a.movements],["Route connections",a.routeCount],["Last 30 days",a.recent]].forEach(([k,v])=>{const x=el("div","airport-detail-metric");x.append(el("span","",k),el("strong","",fmt(v)));grid.append(x);});root.append(grid);
 if(Number.isFinite(a.lat)&&Number.isFinite(a.lon))root.append(el("p","airport-detail-coordinates",a.lat.toFixed(4)+", "+a.lon.toFixed(4)));
}
function select(code,focus){selected=code;const a=airports.find(x=>x.code===code);detail(a||null);renderList();const marker=markers.get(code);if(marker&&map&&focus!==false){map.setView(marker.getLatLng(),Math.max(map.getZoom(),5),{animate:true});marker.openPopup();}}
function renderList(){
 const q=$("airportExplorerSearch").value.trim().toLowerCase(),sort=$("airportExplorerSort").value,target=$("airportExplorerList");
 let list=airports.filter(a=>[a.code,a.name,a.city,a.country].join(" ").toLowerCase().includes(q));
 if(sort==="name")list.sort((a,b)=>a.name.localeCompare(b.name));else if(sort==="recent")list.sort((a,b)=>b.recent-a.recent||b.movements-a.movements);else list.sort((a,b)=>b.movements-a.movements);
 $("airportExplorerCount").textContent=fmt(list.length)+" of "+fmt(airports.length)+" airports";target.replaceChildren();
 if(!list.length){target.append(el("div","airport-list-empty",airports.length?"No airports match that search. Try an ICAO code, city or country.":"No imported airports found."));return;}
 list.forEach(a=>{const b=el("button","airport-list-item"+(a.code===selected?" is-selected":""));b.type="button";b.setAttribute("aria-pressed",String(a.code===selected));
 const main=el("span","airport-list-main");main.append(el("strong","",a.code),el("span","",a.name));
 b.append(main,el("span","airport-list-sub",[a.city,a.country].filter(Boolean).join(" · ")||"Airport reference unavailable"));
 const stat=el("span","airport-list-stats");stat.append(el("strong","",fmt(a.movements)),el("small","","recorded movements"));b.append(stat);
 b.addEventListener("click",()=>select(a.code,true));target.append(b);});
}
function empty(message,isError){$("airportExplorerStats").replaceChildren();$("airportExplorerList").replaceChildren(el("div","airport-list-empty",message));$("airportExplorerCount").textContent=isError?"Data unavailable":"No results";$("airportMapStatus").textContent=isError?"Connection issue":"No route data";}
async function load(){
 $("airportExplorerSync").textContent="Loading imported NewSky network…";
 try{const network=await json("/platform/route-network");routes=Array.isArray(network.routes)?network.routes.filter(r=>r&&r.departure&&r.arrival&&r.departure!==r.arrival):[];
 if(!routes.length){initMap();empty("No completed NewSky routes have been imported yet. Airports will appear here after the flight history is synchronized.",false);return;}
 const codes=Array.from(new Set(routes.flatMap(r=>[String(r.departure).toUpperCase(),String(r.arrival).toUpperCase()])));
 let details={};try{details=await airportDetails(codes);}catch(_){$("airportExplorerSync").textContent="NewSky routes loaded · airport reference details are temporarily unavailable.";}
 buildAirportList(details);stats(network);initMap();drawMap();renderList();detail(null);if(!$("airportExplorerSync").textContent.includes("temporarily"))$("airportMapStatus").textContent="Airport network map";
 }catch(error){initMap();empty(error.message||"Unable to load imported flight history.",true);$("airportExplorerSync").textContent="Echo Air Group data service unavailable.";}
}
$("airportExplorerSearch").addEventListener("input",renderList);$("airportExplorerSort").addEventListener("change",renderList);
window.addEventListener("resize",()=>{if(map)map.invalidateSize();});load();
})();