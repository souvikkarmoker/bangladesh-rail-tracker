const trains=[
 {name:"সুবর্ণ এক্সপ্রেস",from:"ঢাকা",to:"চট্টগ্রাম",number:"701 / 702",stops:["ঢাকা","বিমানবন্দর","ভৈরব বাজার","কুমিল্লা","ফেনী","চট্টগ্রাম"]},
 {name:"উপবন এক্সপ্রেস",from:"ঢাকা",to:"সিলেট",number:"739 / 740",stops:["ঢাকা","বিমানবন্দর","ভৈরব বাজার","শায়েস্তাগঞ্জ","মৌলভীবাজার","সিলেট"]},
 {name:"একতা এক্সপ্রেস",from:"ঢাকা",to:"পঞ্চগড়",number:"705 / 706",stops:["ঢাকা","বিমানবন্দর","জয়দেবপুর","ঈশ্বরদী","নাটোর","দিনাজপুর","পঞ্চগড়"]},
 {name:"পদ্মা এক্সপ্রেস",from:"ঢাকা",to:"রাজশাহী",number:"759 / 760",stops:["ঢাকা","বিমানবন্দর","টাঙ্গাইল","ঈশ্বরদী","আব্দুলপুর","রাজশাহী"]},
 {name:"তিস্তা এক্সপ্রেস",from:"ঢাকা",to:"দেওয়ানগঞ্জ",number:"707 / 708",stops:["ঢাকা","বিমানবন্দর","জয়দেবপুর","ময়মনসিংহ","জামালপুর","দেওয়ানগঞ্জ"]}
];
const stations=["ঢাকা","চট্টগ্রাম","সিলেট","পঞ্চগড়","রাজশাহী","দেওয়ানগঞ্জ"];
const fromSelect=document.querySelector("#fromStation");
const toSelect=document.querySelector("#toStation");
const form=document.querySelector("#routeForm");
const list=document.querySelector("#trainResults");
const message=document.querySelector("#formMessage");
const dateInput=document.querySelector("#journeyDate");
function fillStations(select,names){names.forEach(name=>{const option=document.createElement("option");option.value=name;option.textContent=name;select.append(option)})}
fillStations(fromSelect,stations);fillStations(toSelect,stations);
const boardSelect=document.querySelector("#boardStation");
fillStations(boardSelect,stations);
const today=new Date();const localToday=new Date(today.getTime()-today.getTimezoneOffset()*60000).toISOString().slice(0,10);dateInput.min=localToday;dateInput.value=localToday;
function makeTrainCard(t,includeStops=false){
 const card=document.createElement("article");card.className="train-card";
 const h=document.createElement("h3");h.textContent=t.name;
 const route=document.createElement("p");route.textContent=t.from+" ⇄ "+t.to;
 const num=document.createElement("small");num.textContent="নম্বর: "+t.number+" · ডেমো তথ্য — সময়সূচি নয়";
 card.append(h,route,num);
 if(includeStops){const stopTitle=document.createElement("p");stopTitle.className="stop-title";stopTitle.textContent="ডেমো স্টপেজ";const stops=document.createElement("p");stops.className="stop-list";stops.textContent=t.stops.join("  →  ");card.append(stopTitle,stops)}
 return card;
}
function render(items,from,to,date){
 list.replaceChildren();
 document.querySelector("#resultSummary").textContent=items.length?from+" → "+to+" · "+date+" · "+items.length+"টি ডেমো ফলাফল":"এই রুটে ডেমো তালিকায় কোনো ট্রেন নেই।";
 if(!items.length){const p=document.createElement("p");p.className="empty-state";p.textContent="অন্য রুট নির্বাচন করে আবার চেষ্টা করুন। অফিসিয়াল সময়সূচি জানতে বাংলাদেশ রেলওয়ের ওয়েবসাইট দেখুন।";list.append(p);return}
 items.forEach(t=>list.append(makeTrainCard(t,true)));
}
form.addEventListener("submit",event=>{
 event.preventDefault();const from=fromSelect.value,to=toSelect.value,date=dateInput.value;
 if(!from||!to||!date){message.textContent="শুরু, গন্তব্য ও তারিখ নির্বাচন করুন।";return}
 if(from===to){message.textContent="শুরু ও গন্তব্য স্টেশন আলাদা হতে হবে।";return}
 if(date<localToday){message.textContent="অতীতের তারিখ নির্বাচন করা যাবে না।";return}
 message.textContent="";
 const matches=trains.filter(t=>(t.from===from&&t.to===to)||(t.from===to&&t.to===from));
 render(matches,from,to,date);document.querySelector("#results").scrollIntoView({behavior:"smooth",block:"start"});
});
document.querySelector("#swapBtn").addEventListener("click",()=>{const value=fromSelect.value;fromSelect.value=toSelect.value;toSelect.value=value});
boardSelect.addEventListener("change",()=>{
 const station=boardSelect.value;const board=document.querySelector("#stationBoardResults");board.replaceChildren();
 if(!station){const p=document.createElement("p");p.className="empty-state";p.textContent="একটি স্টেশন নির্বাচন করুন।";board.append(p);return}
 const matches=trains.filter(t=>t.stops.includes(station));
 const heading=document.createElement("p");heading.className="result-summary";heading.textContent=station+" স্টেশনের ডেমো ট্রেন তালিকা · "+matches.length+"টি";board.append(heading);
 if(!matches.length){const p=document.createElement("p");p.className="empty-state";p.textContent="এই স্টেশনের জন্য ডেমো তালিকায় কোনো ট্রেন নেই।";board.append(p);return}
 const grid=document.createElement("div");grid.className="train-list";matches.forEach(t=>grid.append(makeTrainCard(t,true)));board.append(grid);
});
document.querySelector("#year").textContent=new Date().getFullYear();
document.querySelector("#langBtn").addEventListener("click",()=>{message.textContent="English interface is coming soon."});
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("/sw.js").catch(()=>{}));
