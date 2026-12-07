(()=> {
 "use strict";
 const root=document.querySelector("main");
 if(!root||document.querySelector("#transport-hub"))return;
 const section=document.createElement("section");
 section.className="section transport-hub";
 section.id="transport-hub";
 section.innerHTML='<div class="section-head"><div><p class="eyebrow">JATRAONE · MULTI-MODAL TRAVEL</p><h2>ট্রেনের পাশাপাশি বাস ও বিমান</h2><p class="transport-intro">এক জায়গায় পরিবহন তথ্য, অফিসিয়াল ফ্লাইট তথ্য ও টিকিট পার্টনারের লিংক।</p></div><span class="live-tag">ডেটা ডিরেক্টরি</span></div><div class="transport-tabs" role="tablist" aria-label="পরিবহন বিভাগ"><button type="button" class="transport-tab is-active" data-tab="bus" aria-selected="true">🚌 বাস</button><button type="button" class="transport-tab" data-tab="air" aria-selected="false">✈️ বিমান</button></div><div id="transportContent" class="transport-content" aria-live="polite"><p class="empty-state">পরিবহন ডেটা লোড হচ্ছে…</p></div><p class="transport-footnote">গুরুত্বপূর্ণ: এই ডিরেক্টরি লাইভ GPS বা আসন-উপলভ্যতার দাবি করে না। রুট, সময়, ভাড়া ও বুকিং পার্টনারের সাইটে যাচাই করুন।</p>';
 root.append(section);
 const content=section.querySelector("#transportContent");
 let dataset=null,active="bus";
 const makeLink=(label,url,cls="transport-link")=>{const a=document.createElement("a");a.className=cls;a.href=url;a.target="_blank";a.rel="noopener noreferrer";a.textContent=label;return a};
 const card=(title,description,links=[])=>{const el=document.createElement("article");el.className="transport-card";const h=document.createElement("h3");h.textContent=title;const p=document.createElement("p");p.textContent=description;const row=document.createElement("div");row.className="transport-card-links";links.forEach(link=>row.append(makeLink(link.label,link.url)));el.append(h,p,row);return el};
 function renderBus(){
  const grid=document.createElement("div");grid.className="transport-grid";
  grid.append(card("বাস টিকিট ও রুট সার্চ","Shohoz-এর বুকিং পোর্টালে প্রকাশিত অপারেটর, রুট, যাত্রার তারিখ ও আসন-উপলভ্যতা যাচাই করুন।",[{label:"বাস খুঁজুন ও টিকিট",url:dataset.bus.bookingUrl},{label:"অপারেটর তালিকা",url:dataset.bus.partnerDirectoryUrl}]));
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
  grid.append(card("ফ্লাইট স্ট্যাটাস ও FIDS","CAAB-এর Live Flight Information এবং FIDS পোর্টালে ফ্লাইট, আগমন, প্রস্থান ও বিলম্বের তথ্য দেখুন।",[{label:"CAAB Flight Information",url:dataset.air.caabUrl},{label:"FIDS Portal",url:dataset.air.fidsUrl},{label:"Dhaka Airport",url:dataset.air.hsiaUrl}]));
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
 fetch("/data/transport-directory.json",{headers:{Accept:"application/json"}}).then(response=>{if(!response.ok)throw new Error("HTTP "+response.status);return response.json()}).then(data=>{if(!data.bus?.operators||!data.air?.airports||!data.air?.airlines)throw new Error("Invalid transport directory");dataset=data;setTab(active);const stamp=document.createElement("small");stamp.className="transport-data-stamp";stamp.textContent="ডিরেক্টরি সর্বশেষ যাচাই: "+data.checkedOn+" · লাইভ অপারেশনাল ফিড নয়";section.append(stamp)}).catch(()=>{content.replaceChildren();const p=document.createElement("p");p.className="empty-state";p.textContent="পরিবহন ডিরেক্টরি লোড করা যায়নি। ইন্টারনেট সংযোগ পরীক্ষা করে রিফ্রেশ করুন।";content.append(p)});
})();