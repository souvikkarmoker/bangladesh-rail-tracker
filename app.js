/* JATRAONE free Bengali welcome voice — best-effort autoplay with browser-policy fallback. */
(()=>{
 const button=document.querySelector("#welcomeVoiceBtn");
 if(!button)return;
 const label=button.querySelector("span:last-child");
 const icon=button.querySelector("span:first-child");
 const greeting="জাত্রা ওয়ান-এ আপনাকে স্বাগতম। আপনার পরবর্তী যাত্রা আরও সহজ করতে ট্রেন, বাস ও বিমানের তথ্য খুঁজুন এক জায়গায়। যাত্রা হোক সহজ, নিশ্চিন্ত ও আনন্দময়।";
 let speaking=false;
 let autoAttempted=false;
 const supported=()=>"speechSynthesis" in window&&"SpeechSynthesisUtterance" in window;
 const reset=(fallback=false)=>{
  speaking=false;
  button.setAttribute("aria-pressed","false");
  if(label)label.textContent=fallback?"শুনতে ট্যাপ করুন":"স্বাগতম শুনুন";
  if(icon)icon.textContent="🔊";
 };
 const bengaliVoice=()=>{
  const voices=window.speechSynthesis.getVoices();
  return voices.find(v=>/^bn-BD$/i.test(v.lang))
   ||voices.find(v=>/^bn(?:-|$)/i.test(v.lang))
   ||null;
 };
 const play=()=>{
  if(!supported()){reset(true);return}
  window.speechSynthesis.cancel();
  const utterance=new SpeechSynthesisUtterance(greeting);
  const voice=bengaliVoice();
  if(voice){utterance.voice=voice;utterance.lang=voice.lang}
  else utterance.lang="bn-BD";
  utterance.rate=.88;utterance.pitch=1.02;utterance.volume=1;
  utterance.onstart=()=>{
   speaking=true;button.setAttribute("aria-pressed","true");
   if(label)label.textContent="বন্ধ করুন";
   if(icon)icon.textContent="⏹";
  };
  utterance.onend=()=>reset();
  utterance.onerror=()=>reset(true);
  window.speechSynthesis.speak(utterance);
 };
 button.addEventListener("click",()=>{
  if(!supported()){reset(true);return}
  if(speaking){window.speechSynthesis.cancel();reset();return}
  play();
 });
 // Try once on each page visit. Browsers may block speech until a user gesture.
 const autoWelcome=()=>{
  if(autoAttempted||document.visibilityState==="hidden")return;
  autoAttempted=true;
  try{play()}catch{reset(true)}
 };
 if(document.readyState==="complete")window.setTimeout(autoWelcome,700);
 else window.addEventListener("load",()=>window.setTimeout(autoWelcome,700),{once:true});
 document.addEventListener("visibilitychange",()=>{if(document.visibilityState==="visible"&&!autoAttempted)autoWelcome()});
 window.addEventListener("pagehide",()=>window.speechSynthesis?.cancel());
})();
const API_URL="https://app.rail.bd/api/public/schedules";
const LEGACY_API_URL="https://bangladesh-rail-tracker-gps.shouvikshontu.workers.dev/api/schedules";
(()=>{const key="brt-theme";const button=document.querySelector("#themeBtn");let theme="dark";try{theme=localStorage.getItem(key)||"dark"}catch{};const apply=()=>{document.documentElement.dataset.theme=theme;if(button){button.textContent=theme==="dark"?"☀️ Light":"🌙 Dark";button.setAttribute("aria-pressed",String(theme==="light"))}};apply();button?.addEventListener("click",()=>{theme=theme==="dark"?"light":"dark";try{localStorage.setItem(key,theme)}catch{};apply()})})();
// Open collapsed content panels before navigating to an in-page destination.
(()=>{
 const revealTarget=target=>{
  if(!target)return;
  let panel=target.closest("details");
  while(panel){panel.open=true;panel=panel.parentElement?.closest("details")||null}
 };
 const revealHash=()=>{
  const id=decodeURIComponent(location.hash.slice(1));
  if(id)revealTarget(document.getElementById(id));
 };
 document.addEventListener("click",event=>{
  const link=event.target.closest?.('a[href^="#"]');
  if(!link)return;
  const raw=link.getAttribute("href");
  if(!raw||raw==="#")return;
  const id=decodeURIComponent(raw.slice(1));
  revealTarget(document.getElementById(id));
 });
 window.addEventListener("hashchange",revealHash);
 revealHash();
})();
const API_SOURCE="https://app.rail.bd/open-data";
let activeScheduleSource="rail.bd";
const fromSelect=document.querySelector("#fromStation");
const toSelect=document.querySelector("#toStation");
const boardSelect=document.querySelector("#boardStation");
const form=document.querySelector("#routeForm");
const list=document.querySelector("#trainResults");
const message=document.querySelector("#formMessage");
const dateInput=document.querySelector("#journeyDate");
const dataStatus=document.querySelector("#dataStatus");
const trainQuery=document.querySelector("#trainQuery");
const lookupResults=document.querySelector("#lookupResults");
const stationDirectorySearch=document.querySelector("#stationDirectorySearch");
const stationDirectoryList=document.querySelector("#stationDirectoryList");
const stationDirectorySummary=document.querySelector("#stationDirectorySummary");
let trains=[];
let generatedAt=null;
let osmStationFeatures=[];
let osmStationDirectory=[];
let railbdDetailRecords=[];
let verifiedRouteSnapshot=null;
let stationDirectoryLimit=120;
const osmStationsReady=Promise.resolve(window.BRT_RAILO?.ready).catch(()=>null).then(async()=>{
 const response=await fetch("/data/osm-railway-stations-2026-11.geojson",{headers:{Accept:"application/geo+json,application/json"}});
 if(!response.ok)throw new Error("OSM station dataset HTTP "+response.status);
 const data=await response.json();
 if(data.type!=="FeatureCollection"||!Array.isArray(data.features))throw new Error("Invalid OSM station dataset");
 osmStationFeatures=data.features;
 window.BRT_OSM_STATIONS=osmStationFeatures;
 osmStationDirectory=osmStationFeatures.map(feature=>{
  const p=feature.properties||{};
  const names=[p.name_bn,p.name,p.name_en].filter(Boolean).map(String);
  const name=String(p.name_en||p.name||p.name_bn||"").trim();
  const nameBn=String(p.name_bn||p.name||p.name_en||"").trim();
  return {id:"osm-"+String(p.osm_id||feature.id||""),name,nameBn,searchNames:[...new Set(names)],verified:false,source:"OpenStreetMap",lastVerified:"OSM snapshot 2026-11-03"};
 }).filter(item=>item.name||item.nameBn);
 return osmStationFeatures;
}).catch(error=>{console.warn("OSM station dataset unavailable:",error);return []});
const railbdDetailsReady=fetch("/data/railbd-train-details-candidates.json",{headers:{Accept:"application/json"}})
 .then(response=>{if(!response.ok)throw new Error("rail.bd detail candidates HTTP "+response.status);return response.json()})
 .then(data=>{if(!Array.isArray(data.records))throw new Error("Invalid rail.bd detail candidate file");railbdDetailRecords=data.records;return railbdDetailRecords})
 .catch(error=>{console.warn("rail.bd detail candidates unavailable:",error);return []});
const verifiedRouteSnapshotReady=fetch("/data/verified-routes.json",{headers:{Accept:"application/json"}})
 .then(response=>{if(!response.ok)throw new Error("Verified route snapshot HTTP "+response.status);return response.json()})
 .then(data=>{if(!Array.isArray(data.routes)||!Array.isArray(data.stations))throw new Error("Invalid verified route snapshot");verifiedRouteSnapshot=data;return data})
 .catch(error=>{console.warn("Verified route snapshot unavailable:",error);return null});
function officialRouteSupplement(route){
 const stations=new Map(verifiedRouteSnapshot.stations.map(station=>[station.id,station]));
 const stops=route.stops.map(stop=>{
  const station=stations.get(stop.stationId);
  if(!station)return null;
  return {name:station.name?.en||station.id,nameBn:station.name?.bn||station.name?.en||station.id,arrival:stop.arrival?stop.arrival.replace(/ BST$/,""):null,departure:stop.departure?stop.departure.replace(/ BST$/,""):null,haltVerified:stop.haltVerified===true};
 });
 if(stops.some(stop=>!stop))return null;
 const origin=stops[0],destination=stops.at(-1);
 return {trainNameBn:route.trainName?.bn||route.trainName?.en,trainName:route.trainName?.en||route.trainName?.bn,trainNumber:route.trainNumber,trainType:route.trainType||"আন্তঃনগর",daysOff:route.weeklyOffDay==="No"?[]:undefined,weeklyOffDay:route.weeklyOffDay??null,classes:[],origin:{name:origin.name,nameBn:origin.nameBn},destination:{name:destination.name,nameBn:destination.nameBn},routeStops:stops,routeCompleteness:route.completeness,routeSourceLabel:route.sourceType==="official-ministry-press-release"?"রেলপথ মন্ত্রণালয়ের সরকারি ঘোষণা":route.sourceType,routeSourceUrl:route.sourceUrl,routeSnapshotDate:route.validFrom||route.serviceDate||route.checkedOn||null,routeSourceType:route.sourceType,validFrom:route.validFrom||null,serviceDaysKnown:route.weeklyOffDay!=null};
}
function officialRouteSupplements(){
 if(!verifiedRouteSnapshot)return [];
 return verifiedRouteSnapshot.routes.filter(route=>route.sourceType==="official-ministry-press-release").map(officialRouteSupplement).filter(Boolean);
}
function stationDirectoryItems(){
 const base=window.BRT_RAILO?.stationDirectory?.()||[];
 const norm=value=>String(value||"").normalize("NFKC").toLocaleLowerCase("bn").replace(/[ঃ,.;:()\\[\\]{}'"]/g," ").replace(/[–—-]/g," ").replace(/\\s+/g," ").trim();
 const seen=new Set(base.flatMap(item=>[item.nameBn,item.name,...(item.searchNames||[])]).map(norm).filter(Boolean));
 const extra=osmStationDirectory.filter(item=>![item.nameBn,item.name,...item.searchNames].map(norm).filter(Boolean).some(value=>seen.has(value)));
 return [...base,...extra];
}
const today=new Date();
const localToday=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);
dateInput.min=localToday;
dateInput.value=localToday;
function clean(value){return String(value??"").trim()}
function trainName(t){return clean(t.trainNameBn)||clean(t.trainName)||"নাম পাওয়া যায়নি"}
function stationName(s){return clean(s?.nameBn)||clean(s?.name)||""}
function publishedTrainNumber(t){const value=clean(t.trainNumber);return /^[0-9]{1,5}$/.test(value)&&Number(value)>0?value:""}
function uniqueStations(data){
 const map=new Map();
 data.forEach(t=>{
  [t.origin,t.destination].forEach(s=>{const name=stationName(s);if(name&&!map.has(name))map.set(name,{name,english:clean(s.name)})});
  (t.routeStops||[]).forEach(s=>{const name=stationName(s);if(name&&!map.has(name))map.set(name,{name,english:clean(s.name)})});
 });
 stationDirectoryItems().forEach(s=>{const name=s.nameBn||s.name;if(name&&!map.has(name))map.set(name,{name,english:s.name||""})});
 return [...map.values()].sort((a,b)=>a.name.localeCompare(b.name,"bn"));
}
function fillStationSelect(select,items){
 const previous=select.value;select.replaceChildren();
 const placeholder=document.createElement("option");placeholder.value="";placeholder.textContent="স্টেশন বাছুন";select.append(placeholder);
 items.forEach(s=>{const o=document.createElement("option");o.value=s.name;o.textContent=s.name;select.append(o)});
 if(items.some(s=>s.name===previous))select.value=previous;
}
function selectedDay(date){return new Date(date+"T12:00:00").toLocaleDateString("en-US",{weekday:"long"})}
function runsOn(t,date){
 if(t.validFrom&&date<t.validFrom)return false;
 const day=selectedDay(date);
 if(Array.isArray(t.daysOff))return !t.daysOff.includes(day);
 if(t.weeklyOffDay==="No")return true;
 if(t.weeklyOffDay)return t.weeklyOffDay!==day;
 // Unknown off-day is not proof that a train runs every day. Keep it searchable,
 // but label the result as date-unconfirmed rather than silently hiding it.
 return null;
}
function directMatch(t,from,to){
 const a=stationName(t.origin),b=stationName(t.destination);
 if(a===from&&b===to)return true;
 if(t.routeCompleteness==="partial")return false;
 const stops=t.routeStops||[];
 const start=stops.findIndex(s=>stationName(s)===from||clean(s.name)===from);
 const end=stops.findIndex(s=>stationName(s)===to||clean(s.name)===to);
 return start>=0&&end>start;
}
function makeCard(t){
 const card=document.createElement("article");card.className="train-card";
 const h=document.createElement("h3");h.textContent=trainName(t);
 const route=document.createElement("p");route.textContent=stationName(t.origin)+" → "+stationName(t.destination);
 const meta=document.createElement("p");const parts=[];
 const number=publishedTrainNumber(t);if(number)parts.push("প্রকাশিত ট্রেন নম্বর: "+number);else parts.push("প্রকাশিত ট্রেন নম্বর পাওয়া যায়নি");
 if(clean(t.trainType))parts.push("ধরন: "+t.trainType);
 if(Array.isArray(t.classes)&&t.classes.length)parts.push("ক্লাস: "+t.classes.join(", "));
 meta.textContent=parts.join(" · ")||"প্রকাশিত তালিকায় অতিরিক্ত তথ্য নেই";
 const off=document.createElement("small");off.textContent=t.weeklyOffDay==="No"?"সাপ্তাহিক বন্ধ: নেই":(Array.isArray(t.daysOff)&&t.daysOff.length?"সাপ্তাহিক বন্ধ: "+t.daysOff.join(", "):t.weeklyOffDay?"সাপ্তাহিক বন্ধ: "+t.weeklyOffDay:"সাপ্তাহিক বন্ধের দিন উল্লেখ নেই · তারিখভিত্তিক চলাচল নিশ্চিত নয়");
 card.append(h,route,meta,off);
 if(t.routeCompleteness==="partial"){
  const partial=document.createElement("small");partial.className="route-source-note";partial.textContent="আংশিক রুট তথ্য — সব মধ্যবর্তী স্টপেজ এই স্ন্যাপশটে নেই; রুট সার্চে ব্যবহার করা হয় না।";card.append(partial);
 }
 if(Array.isArray(t.routeStops)&&t.routeStops.length){
  const details=document.createElement("details");details.className="verified-route-details";
  const summary=document.createElement("summary");summary.textContent="যাত্রাপথের স্টপেজ ও সময় ("+t.routeStops.length+")";details.append(summary);
  const stops=document.createElement("ol");stops.className="verified-stop-list";
  t.routeStops.forEach(stop=>{const li=document.createElement("li");const timing=[stop.arrival?"আগমন "+stop.arrival:"",stop.departure?"ছাড়ে "+stop.departure:""].filter(Boolean).join(" · ");const stopStatus=stop.haltVerified===true?"":stop.haltVerified===false?" · পাস-থ্রু":" · উৎসে তালিকাভুক্ত";li.textContent=(stop.nameBn||stop.name||"স্টেশন")+stopStatus+(timing?" · "+timing:"");stops.append(li)});
  details.append(stops);card.append(details);
  const source=document.createElement("small");source.className="route-source-note";source.textContent=t.routeSourceLabel==="রেলপথ মন্ত্রণালয়ের সরকারি ঘোষণা"?"সরকারি ঘোষণায় কার্যকর: "+(t.routeSnapshotDate||"তারিখ অজানা")+" · মধ্যবর্তী সময় প্রকাশিত নয় · লাইভ নয়":(t.routeSourceLabel||"তারিখভিত্তিক রুট স্ন্যাপশট")+" · উৎস পরীক্ষা: "+(t.routeSnapshotDate||"তারিখ অজানা")+" · স্বাধীন যাচাই প্রয়োজন · লাইভ নয়";
  const link=document.createElement("a");link.href=t.routeSourceUrl;link.target="_blank";link.rel="noopener";link.textContent=t.routeSourceLabel||"সরকারি রুট যাচাই";link.className="route-source-link";
  card.append(source,link);
 }
 return card;
}
function connectTrainCardToMap(card,t){
 const select=()=>{
  const label=trainName(t),origin=stationName(t.origin),destination=stationName(t.destination);
  document.dispatchEvent(new CustomEvent("brt:select-train",{detail:{key:gpsKey(t),trainNumber:publishedTrainNumber(t),label,origin,destination,routeStops:t.routeStops||t.stops||[]}}));
  document.querySelector("#brt3dPanel")?.scrollIntoView({behavior:"smooth",block:"center"});
 };
 // Keep links and expandable route details usable: only plain card clicks select the map.
 const mapButton=document.createElement("button");
 mapButton.type="button";mapButton.className="refresh-btn train-map-select";
 mapButton.textContent="এই ট্রেনের রুট ম্যাপে দেখুন";
 mapButton.addEventListener("click",select);
 card.append(mapButton);
 card.addEventListener("click",event=>{
  if(event.target.closest("a,button,summary,details,input,select,textarea,label"))return;
  select();
 });
 return card;
}
function renderLookup(){
 const query=clean(trainQuery.value).toLocaleLowerCase("bn");
 lookupResults.replaceChildren();
 if(!query){lookupResults.append(showEmpty("ট্রেনের নাম বা নম্বর লিখে খুঁজুন।"));return}
 if(!trains.length&&!window.BRT_RAILO?.getSnapshotInfo()){lookupResults.append(showEmpty("প্রকাশিত ডেটা পাওয়া যাচ্ছে না।"));return}
 const primary=trains.filter(t=>{
  const fields=[trainName(t),clean(t.trainName),publishedTrainNumber(t),stationName(t.origin),stationName(t.destination),...(t.routeStops||[]).flatMap(s=>[stationName(s),clean(s.name)])];
  return fields.some(value=>value.toLocaleLowerCase("bn").includes(query));
 });
 const supplemental=window.BRT_RAILO?.lookup(query)||[];
 const seen=new Set(primary.map(t=>publishedTrainNumber(t)).filter(Boolean));
 const matches=[...supplemental.filter(t=>!publishedTrainNumber(t)||!seen.has(publishedTrainNumber(t))),...primary].slice(0,30);
 if(!matches.length){lookupResults.append(showEmpty("এই নামে বা নম্বরে কোনো ট্রেন পাওয়া যায়নি।"));return}
 const summary=document.createElement("p");summary.className="result-summary";summary.textContent="মিল পাওয়া গেছে: "+matches.length+(matches.length===30?"টির বেশি হতে পারে":"টি");lookupResults.append(summary);
 matches.forEach(t=>lookupResults.append(connectTrainCardToMap(makeCard(t),t)));
}
function renderStationDirectory(){
 if(!stationDirectoryList)return;
 const all=stationDirectoryItems();
 const query=clean(stationDirectorySearch?.value).toLocaleLowerCase("bn");
 const matches=all.filter(item=>[item.nameBn,item.name,item.id,...(item.searchNames||[])].some(value=>clean(value).toLocaleLowerCase("bn").includes(query)));
 stationDirectoryList.replaceChildren();
 stationDirectoryList.parentElement?.querySelector(".station-directory-more")?.remove();
 const banglaCount=all.filter(item=>item.nameBn&&item.nameBn!==item.name).length;
 const visibleCount=Math.min(matches.length,stationDirectoryLimit);
 stationDirectorySummary.textContent="মোট "+all.length+"টি স্টেশন/হল্ট · "+banglaCount+"টির বাংলা নাম আছে · "+(all.length-banglaCount)+"টির ক্ষেত্রে ইংরেজি নাম দেখানো হচ্ছে · OSM ম্যাপ-প্রার্থী: "+osmStationFeatures.length+"টি · দেখাচ্ছে "+visibleCount+"টি";
 if(!all.length){stationDirectoryList.append(showEmpty("স্টেশন ডেটা পাওয়া যায়নি।"));return}
 if(!matches.length){stationDirectoryList.append(showEmpty("এই নামে কোনো স্টেশন পাওয়া যায়নি।"));return}
 matches.slice(0,stationDirectoryLimit).forEach(item=>{
  const card=document.createElement("article");card.className="station-directory-item";
  const title=document.createElement("strong");title.textContent=item.nameBn;
  const english=document.createElement("small");english.textContent=item.name;
  const source=document.createElement("small");source.textContent=item.source==="OpenStreetMap"?"OSM মানচিত্র-চিহ্নিত · অফিসিয়াল স্টেশন রেজিস্টার নয় · "+item.lastVerified:(item.verified?"উৎস-চিহ্নিত":"যাচাই বাকি")+" · "+(item.lastVerified||"তারিখ উল্লেখ নেই");
  card.append(title,english,source);card.tabIndex=0;card.setAttribute("role","button");card.setAttribute("aria-label",item.nameBn+" স্টেশনটি ম্যাপে দেখুন");card.addEventListener("click",()=>{document.dispatchEvent(new CustomEvent("brt:select-station",{detail:{name:item.nameBn,english:item.name,id:item.id,searchNames:item.searchNames||[]}}));document.querySelector("#brt3dPanel")?.scrollIntoView({behavior:"smooth",block:"center"});});card.addEventListener("keydown",event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();card.click()}});stationDirectoryList.append(card);
 });
 if(visibleCount<matches.length){
  const more=document.createElement("button");more.type="button";more.className="station-directory-more";more.textContent="আরও "+Math.min(120,matches.length-visibleCount)+"টি স্টেশন দেখুন";
  more.setAttribute("aria-label","আরও স্টেশন দেখুন");
  more.addEventListener("click",()=>{stationDirectoryLimit+=120;renderStationDirectory();stationDirectoryList.lastElementChild?.scrollIntoView({behavior:"smooth",block:"nearest"})});
  stationDirectoryList.after(more);
 }
}
// Re-render the directory when the asynchronous Railo station snapshot becomes ready.
Promise.all([Promise.resolve(window.BRT_RAILO?.ready).catch(()=>null),osmStationsReady]).then(()=>renderStationDirectory());
function showEmpty(text){const p=document.createElement("p");p.className="empty-state";p.textContent=text;return p}
function renderResults(items,summary){
 list.replaceChildren();document.querySelector("#resultSummary").textContent=summary;
 if(!items.length){list.append(showEmpty("এই রুটে প্রকাশিত ডেটায় কোনো সরাসরি ট্রেন পাওয়া যায়নি।"));return}
 items.forEach(t=>list.append(connectTrainCardToMap(makeCard(t),t)));
}
let stationTrainIndex=null;
const stationTrainIndexReady=fetch("/data/station-train-index.json",{headers:{Accept:"application/json"}})
 .then(response=>{if(!response.ok)throw new Error("Station train index HTTP "+response.status);return response.json()})
 .then(data=>{if(!Array.isArray(data.stations))throw new Error("Invalid station train index");stationTrainIndex=data;return data})
 .catch(error=>{console.warn("Station train index unavailable:",error);return null});
function stationPairEntry(value){
 const q=clean(value).toLocaleLowerCase("bn");
 return stationTrainIndex?.stations.find(item=>[item.b,item.e,...(item.x||[])].some(name=>clean(name).toLocaleLowerCase("bn")===q))||null;
}
function trainNumberKey(value){return clean(value).replace(/^0+/,"")}
function makeStationPairCard(records,station){
 const first=records[0],card=document.createElement("article");card.className="station-pair-item";
 const title=document.createElement("h3");title.textContent=(first.t||"ট্রেনের নাম পাওয়া যায়নি")+" · "+first.n;
 const route=document.createElement("p");route.textContent="স্টেশন-জোড়া তথ্য: "+station+" ↔ "+[...new Set(records.map(r=>r.ob).filter(Boolean))].slice(0,4).join(" · ");
 const timing=document.createElement("p");const times=[...new Set(records.flatMap(r=>[r.a?"আগমন "+r.a:"",r.d?"ছাড়ে "+r.d:""].filter(Boolean)))];timing.textContent=times.length?times.join(" · "):"এই রেকর্ডে নির্দিষ্ট সময় উল্লেখ নেই";
 const meta=document.createElement("small");meta.textContent="তৃতীয়-পক্ষের প্রকাশিত সময়সূচি · স্বাধীনভাবে যাচাই প্রয়োজন · তথ্য-স্ন্যাপশট "+(stationTrainIndex?.checked||"তারিখ অজানা");
 const source=document.createElement("a");source.href=first.u;source.target="_blank";source.rel="noopener";source.textContent="তথ্যসূত্র দেখুন";source.className="route-source-link";
 card.append(title,route,timing,meta,source);return card;
}
function renderBoard(station){
 const board=document.querySelector("#stationBoardResults");board.replaceChildren();
 if(!station){board.append(showEmpty("একটি স্টেশন নির্বাচন করুন।"));return}
 const detailed=window.BRT_RAILO?.atStation(station)||[];
 const detailedNumbers=new Set(detailed.map(t=>trainNumberKey(publishedTrainNumber(t))).filter(Boolean));
 const direct=trains.filter(t=>(stationName(t.origin)===station||stationName(t.destination)===station||(t.routeStops||[]).some(s=>stationName(s)===station))&&!detailedNumbers.has(trainNumberKey(publishedTrainNumber(t))));
 const known=new Set([...detailed,...direct].map(t=>trainNumberKey(publishedTrainNumber(t))).filter(Boolean));
 const entry=stationPairEntry(station),groups=new Map();
 (entry?.r||[]).forEach(record=>{const key=trainNumberKey(record.n);if(!key||known.has(key))return;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(record)});
 const pairGroups=[...groups.values()],matches=[...detailed,...direct],total=matches.length+pairGroups.length;
 const heading=document.createElement("p");heading.className="result-summary";heading.textContent=station+" · "+total+"টি ট্রেনের তথ্য পাওয়া গেছে (তারিখযুক্ত প্রকাশিত রেকর্ড; লাইভ বোর্ড নয়)";board.append(heading);
 if(matches.length){const grid=document.createElement("div");grid.className="train-list";matches.forEach(t=>grid.append(connectTrainCardToMap(makeCard(t),t)));board.append(grid)}
 if(pairGroups.length){
  const note=document.createElement("p");note.className="station-data-notice";note.textContent="নিচের তথ্যগুলো Gojatra-র প্রকাশিত দুই-স্টেশনের সময়সূচি রেকর্ড। এগুলো পূর্ণাঙ্গ রুট বা বাংলাদেশ রেলওয়ের লাইভ/সরকারি স্টেশন বোর্ড নয়। যাত্রার আগে অফিসিয়াল সময়সূচি যাচাই করুন।";board.append(note);
  const grid=document.createElement("div");grid.className="station-pair-list";pairGroups.forEach(group=>grid.append(makeStationPairCard(group,station)));board.append(grid);
 }
 if(!total){board.append(showEmpty(stationTrainIndex?"এই স্টেশনের জন্য সংরক্ষিত উৎসে ট্রেনের রেকর্ড পাওয়া যায়নি। এর অর্থ এই নয় যে স্টেশনে কোনো ট্রেন চলে না।":"স্টেশন-ট্রেন ডেটাবেস এখন লোড হয়নি। ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।"))}
}
stationTrainIndexReady.then(()=>{if(boardSelect?.value)renderBoard(boardSelect.value)});
async function loadSchedules(){
 dataStatus.textContent="ডেটা লোড হচ্ছে…";
 try{
  await Promise.all([osmStationsReady,railbdDetailsReady,verifiedRouteSnapshotReady]);
  let payload;
  try{
   const response=await fetch(API_URL,{headers:{Accept:"application/json"},cache:"no-store",credentials:"omit"});
   if(!response.ok)throw new Error("rail.bd HTTP "+response.status);
   payload=await response.json();
   if(!Array.isArray(payload.trains)||!payload.trains.length)throw new Error("Invalid or empty rail.bd schedule");
   activeScheduleSource="rail.bd";
  }catch(primaryError){
   console.warn("rail.bd schedule unavailable; trying legacy schedule service:",primaryError);
   const backupResponse=await fetch(LEGACY_API_URL,{headers:{Accept:"application/json"},cache:"no-store"});
   if(!backupResponse.ok)throw new Error("Primary and backup schedule sources unavailable");
   payload=await backupResponse.json();
   if(!Array.isArray(payload.trains)||!payload.trains.length)throw new Error("Invalid backup schedule format");
   activeScheduleSource="backup schedule service";
  }
  const sourceTrains=payload.trains.filter(t=>t&&t.origin&&t.destination);
  const detailFor=t=>{
   const number=publishedTrainNumber(t),name=clean(t.trainNameBn||t.trainName).normalize("NFKC").toLocaleLowerCase("bn");
   return railbdDetailRecords.find(r=>number&&r.trainNumber===number)||railbdDetailRecords.find(r=>!number&&clean(r.trainNameBn).normalize("NFKC").toLocaleLowerCase("bn")===name&&stationName(r.routeStops?.[0])===stationName(t.origin)&&stationName(r.routeStops?.at(-1))===stationName(t.destination));
  };
  const supplements=officialRouteSupplements();
  const officialByNumber=new Map(supplements.map(route=>[route.trainNumber,route]));
  trains=sourceTrains.map(t=>{
   const official=officialByNumber.get(publishedTrainNumber(t));
   if(official)return {...t,...official};
   const detail=detailFor(t);if(!detail)return t;
   return {...t,routeStops:detail.routeStops,routeCompleteness:detail.completeness,routeSourceLabel:detail.sourceLabel,routeSourceUrl:detail.sourceUrl,routeSnapshotDate:detail.checkedOn,routeSourceType:detail.sourceType};
  });
  const existingNumbers=new Set(trains.map(publishedTrainNumber).filter(Boolean));
  supplements.forEach(route=>{if(!existingNumbers.has(route.trainNumber)){trains.push(route);existingNumbers.add(route.trainNumber)}});
  generatedAt=payload.generatedAt||null;
  const stations=uniqueStations(trains);fillStationSelect(fromSelect,stations);fillStationSelect(toSelect,stations);fillStationSelect(boardSelect,stations);
  renderStationDirectory();
  dataStatus.textContent=trains.length+"টি প্রকাশিত ট্রেন · "+(activeScheduleSource==="rail.bd"?"rail.bd":"ব্যাকআপ");
  const updated=generatedAt?new Date(generatedAt).toLocaleString("bn-BD"):"সময় অজানা";
  document.querySelector("#resultSummary").textContent="ডেটা প্রস্তুত · "+trains.length+"টি ট্রেন · উৎস: "+(activeScheduleSource==="rail.bd"?"rail.bd Open Data":"ব্যাকআপ সময়সূচি সার্ভার")+" · সর্বশেষ ডেটা: "+updated;
  list.replaceChildren(showEmpty("শুরু ও গন্তব্য স্টেশন বেছে ট্রেন খুঁজুন।"));
  renderBoard(boardSelect.value);
  renderLookup();
  fillGpsTrains();
  refreshGpsLatest();
 }catch(error){
  await Promise.all([railbdDetailsReady,verifiedRouteSnapshotReady]);
  trains=railbdDetailRecords.map(detail=>({trainNameBn:detail.trainNameBn,trainName:detail.trainNameBn,trainNumber:detail.trainNumber||"",trainType:"",daysOff:detail.daysOff,weeklyOffDay:detail.weeklyOffDay,classes:[],origin:{name:detail.routeStops[0]?.name||detail.routeStops[0]?.nameBn||"",nameBn:detail.routeStops[0]?.nameBn||detail.routeStops[0]?.name||""},destination:{name:detail.routeStops.at(-1)?.name||detail.routeStops.at(-1)?.nameBn||"",nameBn:detail.routeStops.at(-1)?.nameBn||detail.routeStops.at(-1)?.name||""},routeStops:detail.routeStops,routeCompleteness:detail.completeness,routeSourceLabel:detail.sourceLabel,routeSourceUrl:detail.sourceUrl,routeSnapshotDate:detail.checkedOn,routeSourceType:detail.sourceType}));
  const fallbackNumbers=new Set(trains.map(publishedTrainNumber).filter(Boolean));
  officialRouteSupplements().forEach(route=>{if(!fallbackNumbers.has(route.trainNumber)){trains.push(route);fallbackNumbers.add(route.trainNumber)}});
  const fallbackStations=uniqueStations(trains);
  fillStationSelect(fromSelect,fallbackStations);fillStationSelect(toSelect,fallbackStations);fillStationSelect(boardSelect,fallbackStations);
  renderStationDirectory();
  dataStatus.textContent=window.BRT_RAILO?.getSnapshotInfo()?"আংশিক রুট ডেটা":"ডেটা পাওয়া যায়নি";
  document.querySelector("#resultSummary").textContent=window.BRT_RAILO?.getSnapshotInfo()?"মূল সময়সূচি সার্ভার অনুপলব্ধ; তারিখযুক্ত রুট স্ন্যাপশট থেকে সীমিত অনুসন্ধান চালু আছে। প্রতিটি ফলাফলের উৎস ও যাচাই-অবস্থা দেখুন।":"বর্তমানে প্রকাশিত সময়সূচির ডেটা লোড করা যাচ্ছে না।";
  list.replaceChildren(showEmpty("মূল ডেটা সার্ভার অনুপলব্ধ। সীমিত রুট স্ন্যাপশটের ফলাফল পাওয়া যেতে পারে; উৎস ও যাচাইয়ের অবস্থা প্রতিটি কার্ডে দেখানো হবে। কোনো কাল্পনিক ফলাফল দেখানো হবে না।"));
  renderBoard(boardSelect.value);
  renderLookup();
  message.textContent="rail.bd ও ব্যাকআপ সময়সূচি সার্ভারে সংযোগ করা যায়নি; সীমিত রুট ডেটা থাকলে সেটি ব্যবহার করা যাবে।";
 }
}
form.addEventListener("submit",event=>{
 event.preventDefault();
 const from=fromSelect.value,to=toSelect.value,date=dateInput.value;
 if(!from||!to||!date){message.textContent="শুরু, গন্তব্য ও তারিখ নির্বাচন করুন।";return}
 if(from===to){message.textContent="শুরু ও গন্তব্য স্টেশন আলাদা হতে হবে।";return}
 if(date<localToday){message.textContent="অতীতের তারিখ নির্বাচন করা যাবে না।";return}
 if(!trains.length&&!window.BRT_RAILO?.getSnapshotInfo()){message.textContent="প্রকাশিত ডেটা এখনো পাওয়া যায়নি।";return}
 message.textContent="";
 const officialNumbers=new Set(trains.filter(t=>t.routeSourceType==="official-ministry-press-release").map(publishedTrainNumber).filter(Boolean));
 const detailed=(window.BRT_RAILO?.findRoutes(from,to,date)||[]).filter(t=>!officialNumbers.has(publishedTrainNumber(t)));
 const detailedNumbers=new Set(detailed.map(t=>publishedTrainNumber(t)).filter(Boolean));
 const direct=trains.filter(t=>directMatch(t,from,to)&&runsOn(t,date)!==false&&!detailedNumbers.has(publishedTrainNumber(t)));
 const matches=[...detailed,...direct];
 const dateText=new Date(date+"T12:00:00").toLocaleDateString("bn-BD");
 renderResults(matches,from+" → "+to+" · "+dateText+" · "+matches.length+"টি ট্রেন (প্রকাশিত রুট তথ্য; উৎসভেদে যাচাইয়ের অবস্থা আলাদা)");
 document.querySelector("#results").scrollIntoView({behavior:"smooth",block:"start"});
});
document.querySelector("#swapBtn").addEventListener("click",()=>{const v=fromSelect.value;fromSelect.value=toSelect.value;toSelect.value=v});
boardSelect.addEventListener("change",()=>renderBoard(boardSelect.value));
stationDirectorySearch?.addEventListener("input",()=>{stationDirectoryLimit=120;renderStationDirectory()});
document.querySelector("#lookupBtn").addEventListener("click",renderLookup);
trainQuery.addEventListener("input",renderLookup);
trainQuery.addEventListener("keydown",event=>{if(event.key==="Enter"){event.preventDefault();renderLookup()}});
document.querySelector("#year").textContent=new Date().getFullYear();
// Removed obsolete #langBtn handler: the interface now uses #themeBtn.
document.querySelector("#refreshBtn")?.addEventListener("click",loadSchedules);
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
Promise.resolve(window.BRT_RAILO?.ready).catch(()=>null).finally(loadSchedules);


/* Opt-in community GPS reports — never presented as official railway GPS */
const GPS_API="https://bangladesh-rail-tracker-gps.shouvikshontu.workers.dev";
const gpsServiceHealth=document.querySelector("#gpsServiceHealth");
async function checkGpsServiceHealth(){
 if(!gpsServiceHealth)return;
 try{
  const response=await fetch(GPS_API+"/health",{headers:{Accept:"application/json"},cache:"no-store"});
  const data=await response.json();
  if(!response.ok||data.ok!==true)throw new Error("GPS service unavailable");
  gpsServiceHealth.className="gps-service-health is-online";
  gpsServiceHealth.textContent="GPS সার্ভার সংযুক্ত · কমিউনিটি রিপোর্ট সেবা সচল · এটি ট্রেনে GPS রিপোর্ট থাকার নিশ্চয়তা নয়।";
 }catch{
  gpsServiceHealth.className="gps-service-health is-offline";
  gpsServiceHealth.textContent="GPS সার্ভারে সংযোগ নেই · কমিউনিটি লোকেশন রিপোর্ট আপাতত পাঠানো বা দেখা নাও যেতে পারে।";
 }
}
checkGpsServiceHealth();
setInterval(checkGpsServiceHealth,60000);
const gpsTrainSelect=document.querySelector("#gpsTrainSelect");
const gpsConsent=document.querySelector("#gpsConsent");
const gpsStart=document.querySelector("#gpsStart");
const gpsStop=document.querySelector("#gpsStop");
const gpsStatus=document.querySelector("#gpsStatus");
const gpsLatest=document.querySelector("#gpsLatest");
let gpsWatchId=null,gpsShareInterval=null,lastGpsPosition=null,gpsSelectedTrain=null,gpsSessionId=null;
function gpsKey(t){
 const number=publishedTrainNumber(t);
 if(number)return "n-"+number;
 const name=clean(t.trainName).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 const origin=clean(t.origin?.name).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 const destination=clean(t.destination?.name).toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
 return [name,origin,destination].filter(Boolean).join("-").slice(0,80);
}
function fillGpsTrains(){
 if(!gpsTrainSelect)return;
 const previous=gpsTrainSelect.value;
 gpsTrainSelect.replaceChildren(new Option("ট্রেন নির্বাচন করুন",""));
 const catalog=[...trains];
 const known=new Set(catalog.map(gpsKey).filter(Boolean));
 ["757","758"].forEach(number=>{
  (window.BRT_RAILO?.lookup(number)||[]).forEach(route=>{
   const key=gpsKey(route);
   if(key&&!known.has(key)){catalog.push(route);known.add(key)}
  });
 });
 catalog.forEach(t=>{
  const key=gpsKey(t); if(!key)return;
  const option=new Option(trainName(t)+" · "+stationName(t.origin)+" → "+stationName(t.destination),key);
  option.dataset.label=trainName(t);option.dataset.origin=stationName(t.origin);option.dataset.destination=stationName(t.destination);option.dataset.routeStops=JSON.stringify(Array.isArray(t.routeStops)?t.routeStops:[]);gpsTrainSelect.append(option);
 });
 if([...gpsTrainSelect.options].some(o=>o.value===previous))gpsTrainSelect.value=previous;
}
function selectedGpsTrain(){
 const option=gpsTrainSelect.selectedOptions[0];
 return option&&option.value?{key:option.value,label:option.dataset.label||option.textContent,number:(option.value.match(/^n-(\d+)$/)||[])[1]||""}:null;
}
function updateOfficialSmsLink(){
 const link=document.querySelector("#officialTtmsSmsLink"),train=selectedGpsTrain();
 if(!link)return;
 if(!train?.number){link.href="#";link.setAttribute("aria-disabled","true");link.textContent="ট্রেন নম্বর নির্বাচন করুন";return}
 link.href="sms:16318?body="+encodeURIComponent("TR "+train.number);
 link.removeAttribute("aria-disabled");
 link.textContent="SMS অ্যাপে খুলুন · TR "+train.number;
}
const ttmsReply=document.querySelector("#officialTtmsReply");
const ttmsResult=document.querySelector("#officialTtmsResult");
document.querySelector("#parseOfficialTtms")?.addEventListener("click",()=>{
 const raw=String(ttmsReply?.value||"").trim();
 if(!raw){ttmsResult.textContent="প্রাপ্ত ১৬৩১৮ SMS-এর উত্তর এখানে পেস্ট করুন।";return}
 const next=raw.match(/Next\s*Stn\s*:\s*([^,\r\n]+)(?:,\s*([\d.]+)\s*km)?/i);
 const nextStop=raw.match(/Next\s*Stop\s*:\s*([^@\r\n]+)(?:@\s*([^\r\n]+))?/i);
 const delay=raw.match(/Delay\s*:\s*([^\r\n]+)/i);
 const left=raw.match(/Left\s+(.+?)\s+at\s+([0-9:]+)/i);
 const fields=[];
 const add=(label,value)=>{if(value){const row=document.createElement("p");const strong=document.createElement("strong");strong.textContent=label+" · ";row.append(strong,document.createTextNode(value));fields.push(row)}};
 const station=next?.[1]?.trim();
 add("পরবর্তী স্টেশন",station);
 add("পরবর্তী স্টেশনের দূরত্ব",next?.[2]?next[2]+" km":"");
 add("পরবর্তী নির্ধারিত স্টপ",nextStop?.[1]?.trim());
 add("ট্রেন ছাড়ার তথ্য",left?left[1].trim()+" · "+left[2]:"");
 add("বিলম্ব",delay?.[1]?.trim());
 if(!fields.length){ttmsResult.textContent="SMS-এর পরিচিত TTMS ফরম্যাট শনাক্ত হয়নি। মূল উত্তরটি আবার পরীক্ষা করে পেস্ট করুন।";return}
 ttmsResult.replaceChildren(...fields);
 const note=document.createElement("small");note.className="hint";note.textContent="আপনার পেস্ট করা SMS থেকে তথ্য পড়া হয়েছে; সার্ভার থেকে SMS-এর সত্যতা যাচাই করা হয়নি। এটি লাইভ GPS স্থানাঙ্ক নয়।";
 ttmsResult.append(note);
 if(station)document.dispatchEvent(new CustomEvent("brt:select-station",{detail:{name:station,source:"user-pasted-ttms-sms"}}));
});

async function refreshGpsLatest(){
 const train=selectedGpsTrain();
 if(!train){gpsLatest.textContent="ট্রেন নির্বাচন করলে কমিউনিটি রিপোর্ট দেখা যাবে।";return}
 try{
  const res=await fetch(GPS_API+"/api/latest?train="+encodeURIComponent(train.key),{headers:{Origin:location.origin},cache:"no-store"});
  const data=await res.json();
  if(!res.ok)throw new Error(data.error||"API unavailable");
  if(!data.available){gpsLatest.textContent="এখনো কোনো যাত্রীর লোকেশন রিপোর্ট নেই।";return}
  const r=data.report,when=new Date(r.reported_at).toLocaleString("bn-BD");
  const mapUrl="https://www.openstreetmap.org/?mlat="+encodeURIComponent(r.lat)+"&mlon="+encodeURIComponent(r.lon)+"#map=15/"+encodeURIComponent(r.lat)+"/"+encodeURIComponent(r.lon);
  gpsLatest.replaceChildren();
  const p=document.createElement("p");p.textContent=(data.stale?"৩০ মিনিটের বেশি পুরোনো রিপোর্ট · ":"সর্বশেষ কমিউনিটি রিপোর্ট · ")+r.train_label+" · "+when+" · GPS accuracy প্রায় "+Math.round(r.accuracy_m)+" মিটার · গত ৩০ মিনিটে "+(data.contributor_count||1)+"টি আলাদা নেটওয়ার্ক থেকে "+(data.report_count||1)+"টি রিপোর্ট";
  const link=document.createElement("a");link.href=mapUrl;link.target="_blank";link.rel="noopener";link.className="sms-link";link.textContent="ম্যাপে রিপোর্ট দেখুন";
  const note=document.createElement("small");note.className="hint";note.textContent="যাত্রীর স্বেচ্ছায় শেয়ার করা অবস্থান; নেটওয়ার্কভিত্তিক রিপোর্ট গণনা, পরিচয় যাচাই নয়। রেলওয়ের যাচাইকৃত লাইভ GPS নয়।";
  gpsLatest.append(p,link,note);
 }catch(e){gpsLatest.textContent="কমিউনিটি GPS সার্ভারে এখন সংযোগ করা যাচ্ছে না।"}
}
async function sendGpsReport(){
 if(!lastGpsPosition||!gpsSelectedTrain)return;
 const coords=lastGpsPosition.coords;
 if(!Number.isFinite(coords.accuracy)||coords.accuracy>1000){gpsStatus.textContent="GPS accuracy ১,০০০ মিটারের বেশি। ভালো সিগন্যাল পেলে আবার চেষ্টা হবে।";return}
 try{
  const res=await fetch(GPS_API+"/api/report",{method:"POST",headers:{"Content-Type":"application/json","Origin":location.origin},body:JSON.stringify({consent:true,session_id:gpsSessionId,train_key:gpsSelectedTrain.key,train_label:gpsSelectedTrain.label,lat:coords.latitude,lon:coords.longitude,accuracy_m:coords.accuracy})});
  const data=await res.json();
  if(!res.ok)throw new Error(data.error||"রিপোর্ট পাঠানো যায়নি");
  gpsStatus.textContent="আপনার লোকেশন কমিউনিটি রিপোর্ট হিসেবে শেয়ার হয়েছে। প্রতি ১ মিনিটে সর্বোচ্চ একটি রিপোর্ট পাঠানো হবে।";
  refreshGpsLatest();
 }catch(e){gpsStatus.textContent=e.message||"লোকেশন রিপোর্ট পাঠানো যায়নি।"}
}
async function stopGpsSharing(statusText="লোকেশন শেয়ার বন্ধ করা হয়েছে।"){
 const endingSession=gpsSessionId;
 if(gpsWatchId!==null)navigator.geolocation.clearWatch(gpsWatchId);
 if(gpsShareInterval!==null)clearInterval(gpsShareInterval);
 gpsWatchId=null;gpsShareInterval=null;lastGpsPosition=null;gpsSessionId=null;
 if(endingSession){
  try{
   const response=await fetch(GPS_API+"/api/session/end",{method:"POST",headers:{"Content-Type":"application/json","Origin":location.origin},body:JSON.stringify({consent:true,session_id:endingSession})});
   if(!response.ok)throw new Error("server revoke failed");
  }catch{statusText+=" সার্ভারে বন্ধের নিশ্চিতকরণ পাওয়া যায়নি; নতুন রিপোর্ট পাঠানো বন্ধ আছে।"}
 }
 gpsSelectedTrain=null;
 gpsStart.disabled=false;gpsStop.disabled=true;
 gpsStatus.textContent=statusText;
}
gpsStart?.addEventListener("click",async()=>{
 const train=selectedGpsTrain();
 if(!train){gpsStatus.textContent="আগে একটি ট্রেন নির্বাচন করুন।";return}
 if(!gpsConsent.checked){gpsStatus.textContent="লোকেশন শেয়ারের সম্মতি দিতে হবে।";return}
 if(!navigator.geolocation){gpsStatus.textContent="এই ডিভাইসে GPS location পাওয়া যাচ্ছে না।";return}
 gpsStart.disabled=true;gpsStatus.textContent="নিরাপদ শেয়ারিং সেশন তৈরি হচ্ছে…";
 try{
  const response=await fetch(GPS_API+"/api/session/start",{method:"POST",headers:{"Content-Type":"application/json","Origin":location.origin},body:JSON.stringify({consent:true,train_key:train.key,train_label:train.label})});
  const data=await response.json();
  if(!response.ok||!data.session_id)throw new Error(data.error||"শেয়ারিং সেশন তৈরি হয়নি");
  gpsSelectedTrain=train;gpsSessionId=data.session_id;gpsStatus.textContent="GPS অবস্থান নেওয়া হচ্ছে…";gpsStop.disabled=false;
  gpsWatchId=navigator.geolocation.watchPosition(position=>{
   lastGpsPosition=position;
   if(gpsShareInterval===null){sendGpsReport();gpsShareInterval=setInterval(sendGpsReport,60000)}
  },error=>{const reason=error.code===1?"লোকেশন ব্যবহারের অনুমতি দেওয়া হয়নি।":error.code===2?"GPS অবস্থান পাওয়া যাচ্ছে না।":error.code===3?"GPS অবস্থান পেতে সময় শেষ হয়েছে।":(error.message||"GPS লোকেশন পাওয়া যায়নি।");stopGpsSharing(reason)},{enableHighAccuracy:true,maximumAge:15000,timeout:20000});
 }catch(error){gpsStart.disabled=false;gpsStop.disabled=true;gpsStatus.textContent=error.message||"শেয়ারিং সেশন শুরু করা যায়নি।"}
});
gpsStop?.addEventListener("click",()=>stopGpsSharing());
gpsTrainSelect?.addEventListener("change",()=>{updateOfficialSmsLink();refreshGpsLatest();if(gpsWatchId!==null)stopGpsSharing()});
gpsConsent?.addEventListener("change",()=>{if(!gpsConsent.checked&&gpsWatchId!==null)stopGpsSharing()});
fillGpsTrains();
updateOfficialSmsLink();
refreshGpsLatest();
setInterval(refreshGpsLatest,30000);

/* Passenger reviews — SMS-free, moderated, privacy-minimal */
const REVIEW_API=GPS_API;
const reviewForm=document.querySelector("#reviewForm");
const reviewStatus=document.querySelector("#reviewStatus");
const reviewList=document.querySelector("#reviewList");
function renderPublicReviews(data){
 if(!reviewList)return;
 reviewList.replaceChildren();
 const reviews=Array.isArray(data.reviews)?data.reviews:[];
 const average=document.querySelector("#reviewAverage"),stars=document.querySelector("#reviewStars"),count=document.querySelector("#reviewCount");
 if(average)average.textContent=data.average_rating==null?"—":Number(data.average_rating).toFixed(1);
 if(stars)stars.textContent=data.average_rating==null?"☆☆☆☆☆":"★".repeat(Math.round(Number(data.average_rating)))+"☆".repeat(5-Math.round(Number(data.average_rating)));
 if(count)count.textContent=(data.review_count||0)+"টি প্রকাশিত রিভিউ";
 if(!reviews.length){reviewList.append(showEmpty("এখনো কোনো অনুমোদিত রিভিউ প্রকাশিত হয়নি। আপনার অভিজ্ঞতা জমা দিতে পারেন।"));return}
 reviews.forEach(item=>{
  const card=document.createElement("article");card.className="review-item";
  const top=document.createElement("div");top.className="review-item-top";
  const rating=document.createElement("strong");rating.className="review-rating";rating.textContent="★".repeat(Math.max(0,Math.min(5,Number(item.rating)||0)))+"☆".repeat(5-Math.max(0,Math.min(5,Number(item.rating)||0)));
  const date=document.createElement("small");date.textContent=new Date(item.created_at).toLocaleDateString("bn-BD");
  top.append(rating,date);
  const text=document.createElement("p");text.textContent=item.review_text;
  card.append(top);
  if(item.train_label||item.journey_route){const meta=document.createElement("small");meta.className="review-meta";meta.textContent=[item.train_label,item.journey_route].filter(Boolean).join(" · ");card.append(meta)}
  card.append(text);reviewList.append(card);
 });
}
async function loadPublicReviews(){
 if(!reviewList)return;
 try{const response=await fetch(REVIEW_API+"/api/reviews",{headers:{Accept:"application/json"},cache:"no-store"});const data=await response.json();if(!response.ok)throw new Error(data.error||"রিভিউ লোড হয়নি");renderPublicReviews(data)}
 catch{reviewList.replaceChildren(showEmpty("রিভিউ সার্ভারে সংযোগ করা যাচ্ছে না। পরে আবার চেষ্টা করুন।"))}
}
reviewForm?.addEventListener("submit",async event=>{
 event.preventDefault();
 const rating=reviewForm.querySelector('input[name="reviewRating"]:checked')?.value;
 const text=document.querySelector("#reviewText").value.trim();
 if(!rating){reviewStatus.textContent="১ থেকে ৫ স্টারের মধ্যে রেটিং নির্বাচন করুন।";return}
 if(text.length<15||text.length>800){reviewStatus.textContent="রিভিউ ১৫ থেকে ৮০০ অক্ষরের মধ্যে লিখুন।";return}
 const button=document.querySelector("#reviewSubmit");button.disabled=true;reviewStatus.textContent="রিভিউ জমা হচ্ছে…";
 try{
  const response=await fetch(REVIEW_API+"/api/reviews",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({rating:Number(rating),review_text:text,train_label:document.querySelector("#reviewTrain").value.trim(),journey_route:document.querySelector("#reviewRoute").value.trim()})});
  const data=await response.json();if(!response.ok)throw new Error(data.error||"রিভিউ জমা দেওয়া যায়নি");
  reviewForm.reset();reviewStatus.textContent="ধন্যবাদ! রিভিউ জমা হয়েছে। যাচাইয়ের পর প্রকাশ করা হবে।";
 }catch(error){reviewStatus.textContent=error.message||"রিভিউ জমা দেওয়া যায়নি।"}
 finally{button.disabled=false}
});
loadPublicReviews();

/* Installable PWA: same website can be added to Android home screen */
let pendingInstallPrompt=null;
const installAppBtn=document.querySelector("#installAppBtn");
window.addEventListener("beforeinstallprompt",event=>{
 event.preventDefault();pendingInstallPrompt=event;
 if(installAppBtn)installAppBtn.hidden=false;
});
installAppBtn?.addEventListener("click",async()=>{
 if(!pendingInstallPrompt){
  alert("Android Chrome: ⋮ মেনু → Add to Home screen / Install app নির্বাচন করুন। iPhone: Share → Add to Home Screen।");
  return;
 }
 pendingInstallPrompt.prompt();
 await pendingInstallPrompt.userChoice;
 pendingInstallPrompt=null;installAppBtn.hidden=true;
});
window.addEventListener("appinstalled",()=>{if(installAppBtn)installAppBtn.hidden=true});

/* Referral link preview. Rewards are not credited until authenticated server-side referral and ledger APIs are deployed. */
(()=> {
 const codeNode=document.querySelector("#referralCode");
 const status=document.querySelector("#referralStatus");
 const share=document.querySelector("#shareReferralBtn");
 const copy=document.querySelector("#copyReferralBtn");
 if(!codeNode||!share||!copy)return;
 const key="brt-referral-preview-v1";
 let code="";
 try{code=localStorage.getItem(key)||""}catch{}
 if(!/^[A-Z0-9]{8}$/.test(code)){
   const bytes=new Uint8Array(8);
   if(window.crypto?.getRandomValues)crypto.getRandomValues(bytes);
   else for(let i=0;i<bytes.length;i++)bytes[i]=Math.floor(Math.random()*256);
   code=Array.from(bytes,b=>"ABCDEFGHJKLMNPQRSTUVWXYZ23456789"[b%32]).join("");
   try{localStorage.setItem(key,code)}catch{}
 }
 const inviteUrl=new URL(location.href);
 inviteUrl.hash="";
 inviteUrl.searchParams.set("ref",code);
 const inviteText="বাংলাদেশের ট্রেনের সময়সূচি, স্টেশন ও 3D ট্র্যাকিং দেখতে JATRAONE ব্যবহার করুন: "+inviteUrl.toString();
 codeNode.textContent=code;
 const feedback=message=>{if(status)status.textContent=message};
 share.addEventListener("click",async()=>{
   try{
     if(navigator.share)await navigator.share({title:"JATRAONE",text:"আমার আমন্ত্রণে JATRAONE দেখুন",url:inviteUrl.toString()});
     else if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(inviteText);feedback("আমন্ত্রণ লিংক কপি হয়েছে। Referral credit এখনো চালু হয়নি।")}
     else feedback("এই ব্রাউজারে Share সুবিধা নেই। লিংকটি কপি করুন।");
   }catch(error){if(error?.name!=="AbortError")feedback("শেয়ার করা যায়নি। আবার চেষ্টা করুন।")}
 });
 copy.addEventListener("click",async()=>{
   try{await navigator.clipboard.writeText(inviteUrl.toString());feedback("আমন্ত্রণ লিংক কপি হয়েছে। Referral tracking চালুর পরই সফল আমন্ত্রণ গণনা হবে।")}
   catch{feedback("কপি করা যায়নি। ব্রাউজারের Share অপশন ব্যবহার করুন।")}
 });
})();
