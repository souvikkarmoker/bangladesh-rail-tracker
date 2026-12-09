(()=> {
 "use strict";
 const root=document.querySelector("main");
 if(!root||document.querySelector("#transport-hub"))return;
 const section=document.createElement("section");
 section.className="section transport-hub";
 section.id="transport-hub";
 section.innerHTML='<div class="section-head"><div><p class="eyebrow">JATRAONE · MULTI-MODAL TRAVEL</p><h2>ট্রেনের পাশাপাশি বাস ও বিমান</h2><p class="transport-intro">এক জায়গায় পরিবহন তথ্য, অফিসিয়াল ফ্লাইট তথ্য ও টিকিট পার্টনারের লিংক।</p></div><span class="live-tag">ডেটা ডিরেক্টরি</span></div><div class="transport-tabs" role="tablist" aria-label="পরিবহন বিভাগ"><button type="button" class="transport-tab is-active" data-tab="bus" aria-selected="true">🚌 বাস</button><button type="button" class="transport-tab" data-tab="air" aria-selected="false">✈️ বিমান</button></div><div id="transportContent" class="transport-content" aria-live="polite"><p class="empty-state">পরিবহন ডেটা লোড হচ্ছে…</p></div><p class="transport-footnote">গুরুত্বপূর্ণ: এই ডিরেক্টরি লাইভ GPS বা আসন-উপলভ্যতার দাবি করে না। রুট, সময়, ভাড়া ও বুকিং পার্টনারের সাইটে যাচাই করুন।</p>';
 const planner=document.querySelector("#route-planner");
 if(planner?.parentNode)planner.parentNode.insertBefore(section,planner.nextElementSibling);else root.append(section);
 const content=section.querySelector("#transportContent");
 let dataset=null,active="bus";
 const makeLink=(label,url,cls="transport-link")=>{const a=document.createElement("a");a.className=cls;a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label;return a};
 const card=(title,description,links=[])=>{const el=document.createElement("article");el.className="transport-card";const h=document.createElement("h3");h.textContent=title;const p=document.createElement("p");p.textContent=description;const row=document.createElement("div");row.className="transport-card-links";links.forEach(link=>row.append(makeLink(link.label,link.url)));el.append(h,p,row);return el};
 function renderBus(){
  const grid=document.createElement("div");grid.className="transport-grid";
  grid.append(card("বাস টিকিট ও রুট সার্চ","Shohoz-এর বুকিং পোর্টালে প্রকাশিত অপারেটর, রুট, যাত্রার তারিখ ও আসন-উপলভ্যতা যাচাই করুন।",[{label:"বাস খুঁজুন ও টিকিট",url:dataset.bus.bookingUrl},{label:"অপারেটর তালিকা",url:dataset.bus.partnerDirectoryUrl}]));
  if(dataset.bus.apiPartner){const partner=card("Arohi · Bus API & OTA Partnership","JATRAONE-এর সঙ্গে Arohi API সংযোগের প্রস্তুতি চলছে। Arohi-এর প্রকাশিত তথ্য অনুযায়ী অনুমোদিত OTA পার্টনাররা REST API, live schedules, seat maps, booking locks ও webhooks-এর sandbox access চাইতে পারেন। JATRAONE এখনো সংযুক্ত নয়; live seat বা booking দেখানো হচ্ছে না।",[{label:"Arohi API access request",url:dataset.bus.apiPartner.url}]);const status=document.createElement("p");status.className="hint";status.textContent="পরবর্তী ধাপ: partner approval → sandbox credentials & docs → integration tests → production approval।";partner.append(status);if(dataset.bus.apiPartner.phone){const contact=document.createElement("p");contact.className="hint";contact.textContent="Arohi partnership helpline: "+dataset.bus.apiPartner.phone;partner.append(contact)}grid.append(partner)}
  const ops=document.createElement("article");ops.className="transport-card transport-card-wide";
  const h=document.createElement("h3");h.textContent="পার্টনার বাস অপারেটর";
  const p=document.createElement("p");p.textContent="Shohoz-এর প্রকাশিত পার্টনার ডিরেক্টরি থেকে নির্বাচিত অপারেটর; নির্দিষ্ট রুটে সেবা বা আসন আছে কি না বুকিংয়ের সময় যাচাই করুন।";
  const list=document.createElement("div");list.className="transport-chip-list";
  dataset.bus.operators.forEach(name=>{const chip=document.createElement("span");chip.className="transport-chip";chip.textContent=name;list.append(chip)});
  ops.append(h,p,list,makeLink("সম্পূর্ণ পার্টনার ডিরেক্টরি",dataset.bus.partnerDirectoryUrl));
  grid.append(ops);
  const routeCard=document.createElement("article");routeCard.className="transport-card transport-card-wide";
  const rh=document.createElement("h3");rh.textContent="জনপ্রিয় আন্তঃনগর বাস রুট";
  const rp=document.createElement("p");rp.textContent="Jatri-তে প্রকাশিত জনপ্রিয় বাস রুটের তালিকা। এটি রুট-সাজেশন, লাইভ বাস অবস্থান বা নির্দিষ্ট দিনের সময়সূচি নয়।";
  const search=document.createElement("input");search.type="search";search.className="transport-search";search.placeholder="যাত্রার শহর বা গন্তব্য খুঁজুন";search.setAttribute("aria-label",search.placeholder);
  const routeList=document.createElement("div");routeList.className="bus-route-list";
  const paintRoutes=()=>{const q=search.value.trim().toLowerCase();routeList.replaceChildren();dataset.bus.routes.filter(route=>(route.from+" "+route.to).toLowerCase().includes(q)).forEach(route=>{const item=document.createElement("div");item.className="bus-route-row";const path=document.createElement("div");path.className="bus-route-path";const from=document.createElement("strong");from.textContent=route.from;const arrow=document.createElement("span");arrow.textContent=" → ";const to=document.createElement("strong");to.textContent=route.to;path.append(from,arrow,to);const source=document.createElement("small");source.textContent="প্রকাশিত জনপ্রিয় রুট · সময় ও আসন বুকিং সাইটে যাচাই করুন";item.append(path,source,makeLink("টিকিট খুঁজুন",route.bookingUrl));routeList.append(item)});if(!routeList.childNodes.length){const empty=document.createElement("p");empty.className="empty-state";empty.textContent="এই নামে কোনো রুট পাওয়া যায়নি।";routeList.append(empty)}};
  search.addEventListener("input",paintRoutes);paintRoutes();routeCard.append(rh,rp,search,routeList);grid.append(routeCard);
  content.replaceChildren(grid);
 }
 function renderAir(){
  const grid=document.createElement("div");grid.className="transport-grid";
  const lookup=document.createElement("article");lookup.className="transport-card transport-card-wide flight-lookup-card";
  const eyebrow=document.createElement("p");eyebrow.className="flight-lookup-eyebrow";eyebrow.textContent="JATRAONE FLIGHT DESK";
  const title=document.createElement("h3");title.textContent="ফ্লাইট তথ্য খুঁজুন";
  const intro=document.createElement("p");intro.textContent="বিমানবন্দর নির্বাচন করুন। ঢাকার HSIA-এর জন্য আগমন/প্রস্থান ও Domestic/International FIDS পাওয়া যাবে; অন্য বিমানবন্দরের ক্ষেত্রে অফিসিয়াল airport information পেজ খুলবে।";
  const form=document.createElement("form");form.className="flight-lookup-form";
  const flightLabel=document.createElement("label");flightLabel.textContent="ফ্লাইট নম্বর";flightLabel.htmlFor="jatraFlightNumber";
  const flightInput=document.createElement("input");flightInput.id="jatraFlightNumber";flightInput.name="flight";flightInput.type="text";flightInput.required=true;flightInput.maxLength=12;flightInput.autocomplete="off";flightInput.placeholder="যেমন BG 404 / BS 141";
  const airportLabel=document.createElement("label");airportLabel.textContent="বিমানবন্দর";airportLabel.htmlFor="jatraFlightAirport";
  const airportSelect=document.createElement("select");airportSelect.id="jatraFlightAirport";airportSelect.name="airport";
  dataset.air.airports.forEach(a=>{const option=document.createElement("option");option.value=a.code;option.textContent=a.code+" · "+a.city;airportSelect.append(option)});
  const scopeLabel=document.createElement("label");scopeLabel.textContent="ফ্লাইটের ধরন";scopeLabel.htmlFor="jatraFlightScope";
  const scopeSelect=document.createElement("select");scopeSelect.id="jatraFlightScope";scopeSelect.name="scope";
  [["international","International"],["domestic","Domestic"]].forEach(([value,label])=>{const option=document.createElement("option");option.value=value;option.textContent=label;scopeSelect.append(option)});
  const movementLabel=document.createElement("label");movementLabel.textContent="যাত্রার অবস্থা";movementLabel.htmlFor="jatraFlightMovement";
  const movementSelect=document.createElement("select");movementSelect.id="jatraFlightMovement";movementSelect.name="movement";
  [["departures","Departure"],["arrivals","Arrival"]].forEach(([value,label])=>{const option=document.createElement("option");option.value=value;option.textContent=label;movementSelect.append(option)});
  const submit=document.createElement("button");submit.type="submit";submit.className="flight-lookup-submit";submit.textContent="অফিসিয়াল তথ্য খুলুন ↗";
  const note=document.createElement("p");note.className="flight-lookup-note";note.setAttribute("aria-live","polite");note.textContent=dataset.air.fidsCoverageNote||"লাইভ FIDS শুধু যেসব বিমানবন্দরে অফিসিয়ালি প্রকাশিত, সেখানেই পাওয়া যাবে।";
  form.append(flightLabel,flightInput,airportLabel,airportSelect,scopeLabel,scopeSelect,movementLabel,movementSelect,submit);
  form.addEventListener("submit",event=>{
   event.preventDefault();
   const flight=flightInput.value.trim().toUpperCase().replace(/\s+/g," ");
   const airport=dataset.air.airports.find(item=>item.code===airportSelect.value);
   let target=airport?.url||dataset.air.caabUrl;
   let targetName=airport?.name||"CAAB";
   if(airport?.code==="DAC"){
    const view=dataset.air.fidsViews?.find(item=>item.scope===scopeSelect.value&&item.movement===movementSelect.value);
    if(view){target=view.url;targetName="HSIA "+view.label}
   }
   const popup=window.open(target,"_blank","noopener,noreferrer");
   const query="Flight "+flight+" · Airport "+airportSelect.value+" · "+scopeSelect.value+" "+movementSelect.value;
   if(navigator.clipboard?.writeText){navigator.clipboard.writeText(query).then(()=>{note.textContent=targetName+" অফিসিয়াল পেজ খোলা হয়েছে। পোর্টালে ফ্লাইট নম্বর দিয়ে সার্চ করুন: "+query}).catch(()=>{note.textContent=targetName+" অফিসিয়াল পেজ খোলা হয়েছে। ফ্লাইট নম্বর দিয়ে সার্চ করুন: "+flight})}
   else note.textContent=(popup?targetName+" অফিসিয়াল পেজ খোলা হয়েছে। ":"পপ-আপ ব্লক হলে নিচের বিমানবন্দর লিংক ব্যবহার করুন। ")+"ফ্লাইট নম্বর দিয়ে সার্চ করুন: "+flight;
   if(airport?.code!=="DAC")note.textContent="এই বিমানবন্দরের অফিসিয়াল তথ্য পেজ খোলা হয়েছে। JATRAONE এখানে লাইভ FIDS/flight status সরবরাহ করে না। "+note.textContent;
  });
  lookup.append(eyebrow,title,intro,form,note);grid.append(lookup);
  grid.append(card("অফিসিয়াল Flight Information","HSIA-এর অফিসিয়াল FIDS শুধু ঢাকা বিমানবন্দরের আগমন ও প্রস্থানের তথ্যের জন্য।",[{label:"সব ফ্লাইট তথ্য",url:dataset.air.fidsUrl},{label:"CAAB",url:dataset.air.caabUrl},{label:"Dhaka Airport",url:dataset.air.hsiaUrl}]));
  if(Array.isArray(dataset.air.fidsViews))grid.append(card("HSIA আগমন ও প্রস্থানের বোর্ড","ঢাকা বিমানবন্দরের অফিসিয়াল বিভাগভিত্তিক FIDS পেজ।",dataset.air.fidsViews));
  grid.append(card("ফ্লাইট টিকিট","টিকিট বুকিংয়ের আগে এয়ারলাইনের নিজস্ব ওয়েবসাইটে সময় ও ভাড়া মিলিয়ে নিন।",[{label:"Shohoz Air Tickets",url:dataset.air.bookingUrl}]));
  const airlines=document.createElement("article");airlines.className="transport-card transport-card-wide";
  const h=document.createElement("h3");h.textContent="বাংলাদেশের যাত্রীবাহী এয়ারলাইন";
  const list=document.createElement("div");list.className="transport-chip-list";
  dataset.air.airlines.forEach(item=>list.append(makeLink(item.name,item.url,"transport-chip transport-chip-link")));
  airlines.append(h,list);grid.append(airlines);
  const airports=document.createElement("article");airports.className="transport-card transport-card-wide";
  const ah=document.createElement("h3");ah.textContent="বাংলাদেশের বিমানবন্দর ডিরেক্টরি";
  const search=document.createElement("input");search.type="search";search.className="transport-search";search.placeholder="বিমানবন্দর, শহর বা IATA কোড খুঁজুন";search.setAttribute("aria-label",search.placeholder);
  const listbox=document.createElement("div");listbox.className="airport-list";
  const paint=()=>{const q=search.value.trim().toLowerCase();listbox.replaceChildren();dataset.air.airports.filter(a=>(a.code+" "+a.name+" "+a.city).toLowerCase().includes(q)).forEach(a=>{const row=document.createElement("div");row.className="airport-row";const code=document.createElement("strong");code.textContent=a.code;const name=document.createElement("span");name.textContent=a.name+" · "+a.city;row.append(code,name,makeLink("তথ্য",a.url));listbox.append(row)});if(!listbox.childNodes.length){const empty=document.createElement("p");empty.className="empty-state";empty.textContent="কোনো বিমানবন্দর পাওয়া যায়নি।";listbox.append(empty)}};
  search.addEventListener("input",paint);paint();airports.append(ah,search,listbox);grid.append(airports);content.replaceChildren(grid);
 }
 function setTab(tab){active=tab;section.querySelectorAll(".transport-tab").forEach(button=>{const selected=button.dataset.tab===tab;button.classList.toggle("is-active",selected);button.setAttribute("aria-selected",String(selected))});if(dataset)(tab==="bus"?renderBus():renderAir())}
 section.querySelectorAll(".transport-tab").forEach(button=>button.addEventListener("click",()=>setTab(button.dataset.tab)));
 document.querySelectorAll("[data-jatra-tab]").forEach(link=>link.addEventListener("click",()=>setTab(link.dataset.jatraTab)));
 fetch("/data/transport-directory.json",{headers:{Accept:"application/json"}}).then(response=>{if(!response.ok)throw new Error("HTTP "+response.status);return response.json()}).then(data=>{if(!data.bus?.operators||!data.air?.airports||!data.air?.airlines)throw new Error("Invalid transport directory");dataset=data;setTab(active);const stamp=document.createElement("small");stamp.className="transport-data-stamp";stamp.textContent="ডিরেক্টরি সর্বশেষ যাচাই: "+data.checkedOn+" · লাইভ অপারেশনাল ফিড নয়";section.append(stamp)}).catch(()=>{content.replaceChildren();const p=document.createElement("p");p.className="empty-state";p.textContent="পরিবহন ডিরেক্টরি লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে রিফ্রেশ করুন।";content.append(p)});
})();