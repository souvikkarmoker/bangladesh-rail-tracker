(()=> {
  "use strict";
  const API="https://bangladesh-rail-tracker-gps.shouvikshontu.workers.dev";
  const STYLE_URL="https://tiles.openfreemap.org/styles/liberty";
  let map=null, marker=null, mapReady=false, currentTrain="";
  const $=s=>document.querySelector(s);
  function buildPanel(){
    const host=$("#live-tracking .tracking-card");
    if(!host||$("#brt3dPanel"))return;
    const panel=document.createElement("section");
    panel.className="live3d-panel";panel.id="brt3dPanel";panel.setAttribute("aria-label","৩D কমিউনিটি লাইভ ট্রেন ম্যাপ");
    panel.innerHTML='<div class="live3d-head"><div><p class="eyebrow">LIVE JOURNEY VIEW</p><h3>৩D লাইভ ট্রেন ম্যাপ</h3><p>বাস্তব যাত্রী GPS রিপোর্ট থাকলেই ম্যাপে ট্রেনের অবস্থান দেখা যাবে</p></div><span class="live3d-pill">3D PERSPECTIVE</span></div><div class="live3d-map-wrap"><div id="brt3dMap" role="img" aria-label="বাংলাদেশের 3D perspective map"></div><div class="live3d-overlay"><strong>বাংলাদেশ · লাইভ ম্যাপ</strong><span>ম্যাপ কাত করে 3D perspective view</span></div></div><div class="live3d-status" role="status"><i class="live3d-dot" id="brt3dDot"></i><span id="brt3dStatus">ম্যাপ প্রস্তুত হচ্ছে…</span></div><div class="live3d-meta"><span id="brt3dTrain">ট্রেন নির্বাচন করুন</span><span id="brt3dUpdated">কোনো লোকেশন অনুমান করে দেখানো হয় না</span></div><div class="live3d-controls"><button type="button" id="brt3dTilt">3D ভিউ</button><button type="button" id="brt3dTop">Top view</button><button type="button" id="brt3dRefresh">রিপোর্ট রিফ্রেশ</button></div>';
    host.insertAdjacentElement("afterend",panel);
  }
  function setStatus(message,active=false){
    const node=$("#brt3dStatus"),dot=$("#brt3dDot");
    if(node)node.textContent=message;
    if(dot)dot.classList.toggle("active",active);
  }
  function loadMapLibrary(){
    if(window.maplibregl){initMap();return}
    const css=document.createElement("link");css.rel="stylesheet";css.href="https://unpkg.com/maplibre-gl@5.6.2/dist/maplibre-gl.css";document.head.append(css);
    const script=document.createElement("script");script.src="https://unpkg.com/maplibre-gl@5.6.2/dist/maplibre-gl.js";script.onload=initMap;script.onerror=()=>setStatus("৩D ম্যাপ লাইব্রেরি লোড হয়নি। ইন্টারনেট সংযোগ যাচাই করুন।");document.head.append(script);
  }
  function initMap(){
    if(map||!window.maplibregl)return;
    try{
      map=new maplibregl.Map({container:"brt3dMap",style:STYLE_URL,center:[90.35,23.75],zoom:6.15,pitch:58,bearing:-12,antialias:true,attributionControl:true});
      map.addControl(new maplibregl.NavigationControl({visualizePitch:true}),"bottom-right");
      map.addControl(new maplibregl.ScaleControl({maxWidth:100,unit:"metric"}),"bottom-left");
      map.on("load",()=>{mapReady=true;setStatus("3D ম্যাপ প্রস্তুত · ট্রেন নির্বাচন করে রিপোর্ট দেখুন");if(getSelected())refresh();});
      map.on("error",()=>{if(!mapReady)setStatus("ম্যাপ টাইল লোডে সমস্যা হচ্ছে। পরে আবার চেষ্টা করুন।")});
    }catch(e){setStatus("৩D ম্যাপ চালু করা যায়নি।")}
  }
  function getSelected(){
    const select=$("#gpsTrainSelect"),opt=select?.selectedOptions?.[0];
    return opt&&opt.value?{key:opt.value,label:opt.dataset.label||opt.textContent}:null;
  }
  function clearMarker(){
    if(marker){marker.remove();marker=null}
  }
  async function refresh(){
    const train=getSelected();
    if(!train){currentTrain="";clearMarker();$("#brt3dTrain").textContent="ট্রেন নির্বাচন করুন";$("#brt3dUpdated").textContent="কোনো লোকেশন অনুমান করে দেখানো হয় না";setStatus("ট্রেন নির্বাচন করলে সর্বশেষ কমিউনিটি GPS খোঁজা হবে");return}
    currentTrain=train.key;$("#brt3dTrain").textContent=train.label;
    setStatus("সর্বশেষ কমিউনিটি GPS রিপোর্ট খোঁজা হচ্ছে…");
    try{
      const response=await fetch(API+"/api/latest?train="+encodeURIComponent(train.key),{headers:{Accept:"application/json"},cache:"no-store"});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"API error");
      if(currentTrain!==train.key)return;
      if(!data.available||!data.report){clearMarker();$("#brt3dUpdated").textContent="এখনো কোনো রিপোর্ট নেই";setStatus("এই ট্রেনের কোনো যাত্রী GPS শেয়ার করেননি। তাই কোনো ট্রেন মার্কার দেখানো হচ্ছে না।");return}
      const r=data.report,lat=Number(r.lat),lon=Number(r.lon);
      if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw new Error("Invalid coordinates");
      if(!mapReady){setStatus("ম্যাপ লোড হচ্ছে; রিপোর্ট পাওয়া গেছে…");return}
      const stale=!!data.stale,reported=new Date(r.reported_at),age=Number.isNaN(reported.getTime())?"সময় অজানা":reported.toLocaleString("bn-BD");
      const popup=new maplibregl.Popup({offset:24,closeButton:false}).setHTML('<strong>'+String(r.train_label||train.label).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))+'</strong><br><span>'+(stale?"পুরোনো কমিউনিটি রিপোর্ট":"সর্বশেষ কমিউনিটি GPS")+'</span><br><small>'+age+'</small>');
      if(!marker){marker=new maplibregl.Marker({color:"#f5c66b"}).setLngLat([lon,lat]).setPopup(popup).addTo(map)}else marker.setLngLat([lon,lat]).setPopup(popup);
      map.flyTo({center:[lon,lat],zoom:Math.max(map.getZoom(),10),pitch:58,bearing:-12,duration:1100});
      $("#brt3dUpdated").textContent=(stale?"পুরোনো রিপোর্ট · ":"রিপোর্ট সময় · ")+age+" · accuracy "+Math.round(Number(r.accuracy_m)||0)+"m";
      setStatus(stale?"রিপোর্টটি ৩০ মিনিটের বেশি পুরোনো — অবস্থান বর্তমান নাও হতে পারে":"বাস্তব কমিউনিটি GPS রিপোর্ট পাওয়া গেছে · এটি অফিসিয়াল রেলওয়ে GPS নয়",!stale);
    }catch(e){clearMarker();setStatus("কমিউনিটি GPS সার্ভারে সংযোগ করা যাচ্ছে না।");$("#brt3dUpdated").textContent="সার্ভার/নেটওয়ার্ক সমস্যা"}
  }
  function start(){
    buildPanel();loadMapLibrary();
    $("#brt3dTilt")?.addEventListener("click",()=>map?.easeTo({pitch:58,bearing:-12,duration:700}));
    $("#brt3dTop")?.addEventListener("click",()=>map?.easeTo({pitch:0,bearing:0,duration:700}));
    $("#brt3dRefresh")?.addEventListener("click",refresh);
    $("#gpsTrainSelect")?.addEventListener("change",()=>setTimeout(refresh,100));
    setInterval(()=>{if($("#gpsTrainSelect")?.value)refresh()},30000);
    const select=$("#gpsTrainSelect");
    if(select&&typeof MutationObserver!=="undefined")new MutationObserver(()=>{if(select.value)refresh()}).observe(select,{childList:true});
    setTimeout(refresh,1800);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();