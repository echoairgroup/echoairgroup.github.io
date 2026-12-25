(() => {
"use strict";
const API=(window.ECHO_API_URL||"https://echo-air-group-api.onrender.com/api").replace(/\/$/,"");
const token=localStorage.getItem("echo_token")||"",root=document.getElementById("myEagRoot");
const el=(tag,cls,value)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined&&value!==null)n.textContent=String(value);return n;};
const fmt=v=>Number(v||0).toLocaleString("en-GB");
const date=v=>{if(!v)return"Not recorded";const d=new Date(v);return Number.isNaN(d.getTime())?"Not recorded":d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"});};
const dateTime=v=>{if(!v)return"Time not confirmed";const d=new Date(v);return Number.isNaN(d.getTime())?"Time not confirmed":d.toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"});};
function link(label,href,cls){const a=el("a",cls||"px-button",label);a.href=href;return a;}
function state(title,body){const box=el("section","px-state");box.append(el("h3","",title),el("p","",body),link("Open Pilot Dashboard","ranking.html","px-button primary"));root.replaceChildren(box);}
async function request(path,options){const opts=options||{},headers={Accept:"application/json",Authorization:"Bearer "+token,...(opts.headers||{})};const r=await fetch(API+path,{...opts,headers,cache:"no-store"});const d=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(d.error||"Request failed ("+r.status+").");e.status=r.status;throw e;}return d;}
async function optional(path){try{return await request(path);}catch(e){return {_error:e.message||"This section is temporarily unavailable."};}}
function panel(title,description,action,href){const box=el("section","px-module"),head=el("div","px-module-heading"),copy=el("div","");copy.append(el("h3","",title),el("p","",description));head.append(copy);if(action&&href)head.append(link(action,href,"px-module-link"));box.append(head);return box;}
function empty(box,message){box.append(el("p","px-module-empty",message));}
function summary(box,firstLabel,firstValue,secondLabel,secondValue){const row=el("div","px-module-summary");row.append(el("strong","",fmt(firstValue)),el("span","",firstLabel),el("strong","",fmt(secondValue)),el("span","",secondLabel));box.append(row);}
function academyPanel(data){
 const box=panel("My learning","Your Aviation Academy enrolments, progress and certificates.","Open Academy ↗","academy.html");
 if(data._error){empty(box,data._error);return box;}
 const items=Array.isArray(data.enrollments)?data.enrollments:[],certs=Array.isArray(data.certificates)?data.certificates:[];
 summary(box,"enrolled courses",items.length,"certificates",certs.length);
 if(!items.length){empty(box,"You are not enrolled in an Academy course yet. Browse the course catalogue to get started.");return box;}
 items.slice(0,4).forEach(c=>{const row=el("article","px-progress-item"),top=el("div","px-progress-top"),pct=Math.max(0,Math.min(100,Number(c.progress_percent)||0));
 top.append(el("strong","",c.title||"Academy course"),el("span","",pct+"%"));
 const track=el("div","px-progress-track"),fill=el("span","px-progress-fill");fill.style.width=pct+"%";track.append(fill);
 row.append(top,track,el("small","",c.status==="completed"?"Completed":"In progress"));box.append(row);});return box;
}
function routesPanel(data){
 const box=panel("Saved routes","Your personal route library, synced across signed-in devices.","Open Route Centre ↗","route-centre.html");
 if(data._error){empty(box,data._error);return box;}
 const routes=Array.isArray(data.routes)?data.routes:[],collections=Array.isArray(data.collections)?data.collections:[];
 summary(box,"saved routes",routes.length,"collections",collections.length);
 if(!routes.length){empty(box,"Your route library is empty. Save route ideas from the Route Centre to keep them here.");return box;}
 routes.slice(0,4).forEach(entry=>{const legs=entry.route&&Array.isArray(entry.route.legs)?entry.route.legs:[],line=legs.length?String(legs[0].departure||"----")+" → "+legs.map(x=>String(x.arrival||"----")).join(" → "):(entry.routeCode||"Saved route");
 const row=el("div","px-route-item"),copy=el("div","");copy.append(el("strong","",entry.title||line),el("span","",line));row.append(copy,el("small","",entry.collectionName||"Unsorted"));box.append(row);});return box;
}
function eventsPanel(data){
 const box=panel("My community events","Events you have joined or marked as interested.","Open Community ↗","community.html");
 if(data._error){empty(box,data._error);return box;}
 const events=Array.isArray(data.events)?data.events:[];
 if(!events.length){empty(box,"You have no upcoming event registrations. Explore the Community calendar to find a group flight or training session.");return box;}
 events.slice(0,4).forEach(e=>{const row=el("article","px-event-item"),copy=el("div","");copy.append(el("strong","",e.title||"Community event"),el("span","",[e.location,String(e.event_type||"").replace(/-/g," ")].filter(Boolean).join(" · ")));
 const meta=el("div","px-event-meta");meta.append(el("time","",dateTime(e.starts_at)),el("small","",e.my_rsvp==="attending"?"Attending":"Interested"));row.append(copy,meta);box.append(row);});return box;
}
function schedulePanel(data){
 const box=panel("Upcoming flight plans","Published operational plans from the Echo schedule.","Open Operations ↗","operations-center.html");
 if(data._error){empty(box,data._error);return box;}
 const plans=Array.isArray(data.plans)?data.plans:[];
 if(!plans.length){empty(box,"There are no published upcoming flight plans at the moment. Check the Community calendar for group activities.");return box;}
 plans.slice(0,4).forEach(p=>{const row=el("article","px-event-item"),copy=el("div","");copy.append(el("strong","",(p.departureIcao||"----")+" → "+(p.arrivalIcao||"----")),el("span","",[p.flightNumber,p.aircraft].filter(Boolean).join(" · ")));
 const meta=el("div","px-event-meta");meta.append(el("time","",dateTime(p.scheduledDeparture)),el("small","",p.assignedToMe?"Assigned to you":(p.status||"Published")));row.append(copy,meta);box.append(row);});return box;
}
function notificationsPanel(data){
 const box=panel("Notification inbox","Personal confirmations for community events and flight assignments.","Refresh notices ↻","my-echo.html");
 if(data._error){empty(box,data._error);return box;}
 const items=Array.isArray(data.notifications)?data.notifications:[];
 const unread=Number(data.unreadCount)||items.filter(n=>n.is_read!==true).length;
 summary(box,"unread",unread,"all notices",items.length);
 if(!items.length){empty(box,"Your notification inbox is clear. Confirmations for event registrations and flight assignments will appear here.");return box;}
 items.slice(0,8).forEach(item=>{
  const row=el("article","px-notification-item px-notification-"+String(item.level||"info")),copy=el("div","px-notification-copy");
  copy.append(el("small","",String(item.level||"info").toUpperCase()+" · "+date(item.created_at)),el("strong","",item.title||"Echo notification"),el("p","",item.message||""));
  const actions=el("div","px-notification-actions"),read=el("span","px-notification-read-state",item.is_read?"Read":"Unread");
  actions.append(read);
  if(item.link_url){
   try{
    const target=new URL(item.link_url,window.location.href);
    if(target.origin===window.location.origin){
     const open=link("Open ↗",target.href,"px-module-link");
     actions.append(open);
    }
   }catch(_){}
  }
  if(item.is_read!==true){
   const button=el("button","px-notification-mark","Mark as read");button.type="button";
   button.addEventListener("click",async()=>{
    button.disabled=true;button.textContent="Saving…";
    try{
     await request("/pilot/notifications/"+encodeURIComponent(item.id)+"/read",{method:"POST"});
     item.is_read=true;read.textContent="Read";read.classList.add("is-read");button.remove(); 
     const count=box.querySelector(".px-module-summary strong");
     if(count)count.textContent=String(Math.max(0,Number(count.textContent)-1));
    }catch(error){button.disabled=false;button.textContent="Mark as read";read.textContent=error.message||"Could not update";read.classList.add("has-error");}
   });
   actions.append(button);
  }else read.classList.add("is-read");
  row.append(copy,actions);box.append(row);
 });
 return box;
}
function updatesPanel(data){
 const box=panel("Echo updates","Published announcements and website news.","View Community ↗","community.html");
 if(data._error){empty(box,data._error);return box;}
 const items=Array.isArray(data.announcements)?data.announcements:[];
 if(!items.length){empty(box,"There are no published announcements right now.");return box;}
 items.slice(0,3).forEach(item=>{const row=el("article","px-update-item");row.append(el("small","",date(item.createdAt)),el("strong","",item.title||"Echo update"),el("p","",item.body||""));
 if(item.url){try{const u=new URL(item.url,location.href);if(u.protocol==="https:"||u.protocol==="http:"){const a=link("Read update ↗",u.href,"px-module-link");if(u.origin!==location.origin){a.target="_blank";a.rel="noopener noreferrer";}row.append(a);}}catch(_){}}
 box.append(row);});return box;
}
function render(d,profile,workspace){
 const p=d.pilot||{},person=profile||{},s=d.stats||{},display=person.displayName||p.displayName||p.username||"pilot";
 const welcome=el("div","px-welcome"),main=el("div","px-welcome-main"),avatar=el("div","px-profile-avatar"),copy=el("div","px-welcome-copy");
 if(person.avatarUrl){const img=el("img","");img.src=(API.endsWith("/api")?API.slice(0,-4):API)+person.avatarUrl;img.alt="Profile photo of "+display;img.loading="lazy";avatar.append(img);}else avatar.textContent=display.slice(0,2).toUpperCase();
 copy.append(el("h2","","Welcome back, "+display+"."),el("p","",person.bio||"Your verified flying record, statistics and personal tools in one place."));
 main.append(avatar,copy);const tools=el("div","px-welcome-tools");tools.append(el("span","px-kicker",p.passportPublic?"FLIGHT PASSPORT · PUBLIC":"FLIGHT PASSPORT · PRIVATE"),link("Edit profile ↗","ranking.html#pilot-profile-settings","px-button"));welcome.append(main,tools);
 const metrics=el("div","px-stats");[["Flights",fmt(s.flights)],["Flight hours",fmt(s.flightHours)+" h"],["Distance flown",fmt(s.distanceNm)+" NM"],["Airports",fmt(s.airports)],["Unique routes",fmt(s.routes)],["Aircraft registrations",fmt(s.registrations)]].forEach(([a,b])=>{const x=el("article","px-stat");x.append(el("span","",a),el("strong","",b));metrics.append(x);});
 const head=el("div","px-section-head"),copy2=el("div","");copy2.append(el("h2","","Recent flights"),el("p","","Latest completed flights linked to your NewSky pilot account."));head.append(copy2,link("Open Flight Passport ↗","flight-passport.html","px-button primary"));
 const list=el("div","px-flight-list"),flights=Array.isArray(d.recentFlights)?d.recentFlights:[];
 if(!flights.length)list.append(el("section","px-state","No imported flights are available for this account yet."));
 flights.forEach(f=>{const row=el("article","px-flight"),route=el("div","px-flight-route");route.append(el("strong","",f.departure||"—"),el("span","","→"),el("strong","",f.arrival||"—"));row.append(route,el("div","px-flight-meta",[f.registration,f.aircraftType||f.aircraft].filter(Boolean).join(" · ")||"Aircraft not supplied"));const t=el("time","px-flight-date",date(f.date));if(f.date)t.dateTime=f.date;row.append(t);list.append(row);});
 const quick=el("div","px-quicklinks");[["Flight Passport","Completed flights and career analytics.","Explore passport ↗","flight-passport.html"],["Fleet records","Historical records for aircraft registrations.","Explore fleet ↗","fleet.html"],["Route Centre","Generate, collect and share route suggestions.","Open Route Centre ↗","route-centre.html"],["Airport Explorer","Airports connected by completed Echo flights.","Explore airports ↗","airport-explorer.html"],["Aviation Academy","Courses, lessons and training records.","Open Academy ↗","academy.html"]].forEach(x=>{const a=el("a","px-quicklink");a.href=x[3];a.append(el("b","",x[0]),el("span","",x[1]),el("em","",x[2]));quick.append(a);});
 const grid=el("div","px-workspace-grid");grid.append(academyPanel(workspace.academy),routesPanel(workspace.routes),eventsPanel(workspace.events),schedulePanel(workspace.schedule),notificationsPanel(workspace.notifications),updatesPanel(workspace.updates));
 root.replaceChildren(welcome,metrics,head,list,quick,grid);
}
async function load(){
 if(!token){state("Sign in to My Echo","Your personal statistics are connected to your Echo Air Group pilot account. Sign in through the Pilot Dashboard to continue.");return;}
 try{
 const core=await Promise.all([request("/pilot/dashboard"),request("/platform/pilot/profile").catch(()=>null)]);
 const extras=await Promise.all([optional("/platform/academy/me"),optional("/pilot/route-library"),optional("/community/my-events"),optional("/operations/schedule"),optional("/pilot/notifications"),optional("/community/announcements")]);
 render(core[0],core[1]&&core[1].pilot||null,{academy:extras[0],routes:extras[1],events:extras[2],schedule:extras[3],notifications:extras[4],updates:extras[5]});
 }catch(e){const box=el("section","px-state");box.append(el("h3","","Dashboard unavailable"),el("p","",e.message||"Try again later."));const b=el("button","px-button primary","Try again");b.type="button";b.addEventListener("click",load);box.append(b);root.replaceChildren(box);}
}
load();
})();