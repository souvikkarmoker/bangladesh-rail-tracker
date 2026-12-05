(()=> {
  "use strict";
  const API="https://bangladesh-rail-tracker-gps.shouvikshontu.workers.dev";
  const STYLE_URL="https://tiles.openfreemap.org/styles/liberty";
  const OVERPASS="https://overpass-api.de/api/interpreter";
  const BOUNDS="20.5,88.0,26.7,92.7";
  let map=null, marker=null, mapReady=false, currentTrain="", stationCount=0, satelliteEnabled=true;
  const $=s=>document.querySelector(s);
  const esc=value=>String(value??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function buildPanel(){
    const host=$("#live-tracking .tracking-card");
    if(!host||$("#brt3dPanel"))return;
    const panel=document.createElement("section");
    panel.className="live3d-panel";panel.id="brt3dPanel";panel.setAttribute("aria-label","লাইভ ট্রেন ও স্টেশন ম্যাপ");
    panel.innerHTML='<div class="live3d-head"><div><p class="eyebrow">LIVE JOURNEY VIEW</p><h3>লাইভ ট্রেন ও স্টেশন ম্যাপ</h3><p>বাস্তব GPS রিপোর্ট ও OpenStreetMap স্টেশন ডেটা</p></div><div class="live3d-head-actions"><span class="live3d-pill">3D MAP</span><button type="button" id="brt3dExpand" aria-label="পূর্ণ পর্দায় ম্যাপ দেখুন">⛶ পূর্ণ পর্দা</button></div></div><div class="live3d-map-wrap"><div id="brt3dMap" role="application" aria-label="বাংলাদেশের ট্রেন ও স্টেশন ম্যাপ"></div><div class="live3d-overlay"><strong id="brt3dMapTitle">বাংলাদেশ · রেল নেটওয়ার্ক</strong><span id="brt3dMapSubtitle">স্টেশন মার্কার লোড হচ্ছে…</span></div><div class="live3d-map-tools"><button type="button" id="brt3dSatellite" aria-pressed="true">স্যাটেলাইট</button><button type="button" id="brt3dTilt">3D</button><button type="button" id="brt3dTop">2D</button><button type="button" id="brt3dLocate">ট্রেন</button></div><div class="live3d-map-legend"><span><i class="station-legend"></i> স্টেশন</span><span><i class="train-legend"></i> GPS ট্রেন</span></div></div><div class="live3d-journey-card"><div class="live3d-journey-top"><div><small>নির্বাচিত ট্রেন</small><strong id="brt3dTrain">ট্রেন নির্বাচন করুন</strong><span id="brt3dUpdated">কোনো অবস্থান অনুমান করে দেখানো হয় না</span></div><div class="live3d-speed"><b id="brt3dSpeed">—</b><small>কিমি/ঘণ্টা</small></div></div><div class="live3d-status" role="status"><i class="live3d-dot" id="brt3dDot"></i><span id="brt3dStatus">ম্যাপ প্রস্তুত হচ্ছে…</span></div><div class="live3d-station-info"><span id="brt3dStationCount">স্টেশন ডেটা লোড হচ্ছে…</span><span>রুট/সময়সূচি: rail.bd · স্টেশন/রেললাইন: OpenStreetMap</span></div><div class="live3d-sources"><a href="https://app.rail.bd/open-data" target="_blank" rel="noopener">রেল ডেটা</a><a href="https://railway.gov.bd/" target="_blank" rel="noopener">বাংলাদেশ রেলওয়ে</a><span>Satellite: Esri World Imagery</span></div><div class="live3d-controls"><button type="button" id="brt3dRefresh">রিপোর্ট রিফ্রেশ</button><button type="button" id="brt3dExit" hidden>ম্যাপ বন্ধ করুন</button></div></div>';
    host.insertAdjacentElement("afterend",panel);
  }
  function setStatus(message,active=false){
    const node=$("#brt3dStatus"),dot=$("#brt3dDot");
    if(node)node.textContent=message;
    if(dot)dot.classList.toggle("active",active);
  }
  function setFullscreen(on){
    const panel=$("#brt3dPanel");if(!panel)return;
    panel.classList.toggle("is-fullscreen",on);
    const expand=$("#brt3dExpand"),exit=$("#brt3dExit");
    if(expand)expand.hidden=on;if(exit)exit.hidden=!on;
    document.body.classList.toggle("brt-map-open",on);
    if(on)history.replaceState(null,"",location.pathname+location.search+"#live-map");
    else if(location.hash==="#live-map")history.replaceState(null,"",location.pathname+location.search);
    setTimeout(()=>map?.resize(),180);
  }
  function loadMapLibrary(){
    if(window.maplibregl){initMap();return}
    const css=document.createElement("link");css.rel="stylesheet";css.href="https://unpkg.com/maplibre-gl@5.6.2/dist/maplibre-gl.css";document.head.append(css);
    const script=document.createElement("script");script.src="https://unpkg.com/maplibre-gl@5.6.2/dist/maplibre-gl.js";script.onload=initMap;script.onerror=()=>setStatus("ম্যাপ লাইব্রেরি লোড হয়নি। ইন্টারনেট সংযোগ যাচাই করুন।");document.head.append(script);
  }
  function add3DBuildings(){
    if(!mapReady||map.getLayer("brt-3d-buildings"))return;
    const building=map.getStyle().layers.find(layer=>layer["source-layer"]==="building"&&layer.source);
    if(!building)return;
    try{
      map.addLayer({id:"brt-3d-buildings",source:building.source,"source-layer":"building",type:"fill-extrusion",
        minzoom:13,filter:["all",["!=",["get","hide_3d"],true],["has","render_height"]],
        paint:{"fill-extrusion-color":["interpolate",["linear"],["get","render_height"],0,"#b9c9c5",30,"#8fa9a7",100,"#718b91"],
          "fill-extrusion-height":["coalesce",["get","render_height"],0],
          "fill-extrusion-base":["coalesce",["get","render_min_height"],0],
          "fill-extrusion-opacity":0.82}},building.id);
    }catch(e){/* 3D buildings are an enhancement; keep the base map usable. */}
  }
  function addSatelliteLayer(){
    if(!mapReady||map.getSource("brt-satellite"))return;
    map.addSource("brt-satellite",{type:"raster",tiles:["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],tileSize:256,
      attribution:"Satellite imagery © Esri, Vantor, Earthstar Geographics, and the GIS User Community"});
    const layers=map.getStyle().layers||[];
    const firstVector=layers.find(layer=>layer.type!=="background");
    map.addLayer({id:"brt-satellite-layer",type:"raster",source:"brt-satellite",layout:{visibility:satelliteEnabled?"visible":"none"},
      paint:{"raster-opacity":1,"raster-fade-duration":180}},firstVector?.id);
    updateSatelliteButton();
  }
  function updateSatelliteButton(){
    const button=$("#brt3dSatellite");
    if(!button)return;
    button.textContent=satelliteEnabled?"স্যাটেলাইট ✓":"মানচিত্র";
    button.setAttribute("aria-pressed",String(satelliteEnabled));
    button.title=satelliteEnabled?"স্যাটেলাইট ভিউ চালু":"সাধারণ মানচিত্র চালু";
  }
  function toggleSatellite(){
    if(!mapReady||!map.getLayer("brt-satellite-layer"))return;
    satelliteEnabled=!satelliteEnabled;
    map.setLayoutProperty("brt-satellite-layer","visibility",satelliteEnabled?"visible":"none");
    updateSatelliteButton();
    if(satelliteEnabled){map.easeTo({pitch:58,bearing:-12,duration:650});}
  }
  function initMap(){
    if(map||!window.maplibregl)return;
    try{
      map=new maplibregl.Map({container:"brt3dMap",style:STYLE_URL,center:[90.35,23.75],zoom:6.15,pitch:58,bearing:-12,antialias:true,attributionControl:true});
      map.addControl(new maplibregl.NavigationControl({visualizePitch:true}),"bottom-right");
      map.addControl(new maplibregl.ScaleControl({maxWidth:100,unit:"metric"}),"bottom-left");
      map.on("load",()=>{mapReady=true;addSatelliteLayer();add3DBuildings();setStatus("স্যাটেলাইট 3D ম্যাপ প্রস্তুত · স্টেশন ও GPS ট্রেন দেখুন");loadStations();if(getSelected())refresh()});
      map.on("error",()=>{if(!mapReady)setStatus("ম্যাপ টাইল লোডে সমস্যা হচ্ছে। পরে আবার চেষ্টা করুন।")});
    }catch(e){setStatus("3D ম্যাপ চালু করা যায়নি।")}
  }
  function getSelected(){
    const select=$("#gpsTrainSelect"),opt=select?.selectedOptions?.[0];
    return opt&&opt.value?{key:opt.value,label:opt.dataset.label||opt.textContent}:null;
  }
  function clearMarker(){if(marker){marker.remove();marker=null}}
  function addStationLayer(geojson){
    if(!mapReady)return;
    if(map.getSource("brt-stations")){map.getSource("brt-stations").setData(geojson);return}
    map.addSource("brt-stations",{type:"geojson",data:geojson,cluster:true,clusterRadius:34,clusterMaxZoom:9});
    map.addLayer({id:"brt-station-clusters",type:"circle",source:"brt-stations",filter:["has","point_count"],paint:{"circle-color":"#e5f4ef","circle-stroke-color":"#31566b","circle-stroke-width":2,"circle-radius":["step",["get","point_count"],14,10,18,40,23]}});
    map.addLayer({id:"brt-station-cluster-count",type:"symbol",source:"brt-stations",filter:["has","point_count"],layout:{"text-field":["get","point_count_abbreviated"],"text-size":11},paint:{"text-color":"#17394b"}});
    map.addLayer({id:"brt-station-points",type:"circle",source:"brt-stations",filter:["!",["has","point_count"]],paint:{"circle-radius":["interpolate",["linear"],["zoom"],5,3,11,6,15,8],"circle-color":"#eaf6ef","circle-stroke-color":"#24566b","circle-stroke-width":2}});
    map.addLayer({id:"brt-station-labels",type:"symbol",source:"brt-stations",minzoom:10,filter:["!",["has","point_count"]],layout:{"text-field":["coalesce",["get","name_bn"],["get","name"]],"text-font":["Open Sans Regular"],"text-size":11,"text-offset":[0,1.2],"text-anchor":"top","text-max-width":10},paint:{"text-color":"#fff","text-halo-color":"#263b47","text-halo-width":1.5}});
    map.on("click","brt-station-points",e=>{const p=e.features?.[0]?.properties||{};new maplibregl.Popup({offset:12}).setLngLat(e.lngLat).setHTML("<strong>"+esc(p.name_bn||p.name||"রেলওয়ে স্টেশন")+"</strong><br><small>OpenStreetMap স্টেশন ডেটা</small>").addTo(map)});
    map.on("click","brt-station-clusters",e=>{const features=map.queryRenderedFeatures(e.point,{layers:["brt-station-clusters"]});if(!features.length)return;map.getSource("brt-stations").getClusterExpansionZoom(features[0].properties.cluster_id,(err,zoom)=>{if(!err)map.easeTo({center:features[0].geometry.coordinates,zoom})})});
    map.on("mouseenter","brt-station-points",()=>map.getCanvas().style.cursor="pointer");
    map.on("mouseleave","brt-station-points",()=>map.getCanvas().style.cursor="");
  }
  function stationFeature(element){
    const tags=element.tags||{},lat=Number(element.lat??element.center?.lat),lon=Number(element.lon??element.center?.lon);
    if(!Number.isFinite(lat)||!Number.isFinite(lon))return null;
    return {type:"Feature",geometry:{type:"Point",coordinates:[lon,lat]},properties:{name:tags.name||tags["name:en"]||"Railway station",name_bn:tags["name:bn"]||tags["name:local"]||"",railway:tags.railway||"station"}};
  }
  async function loadStations(){
    const cached=(()=>{try{const v=JSON.parse(localStorage.getItem("brt-osm-stations")||"null");return v&&Date.now()-v.savedAt<86400000?v.data:null}catch{return null}})();
    if(cached){stationCount=cached.features.length;addStationLayer(cached);updateStationCount();return}
    try{
      const query='[out:json][timeout:25];(node["railway"~"station|halt"]('+BOUNDS+'););out body;';
      const response=await fetch(OVERPASS,{method:"POST",headers:{"Content-Type":"application/x-www-form-urlencoded;charset=UTF-8"},body:"data="+encodeURIComponent(query),signal:AbortSignal.timeout(30000)});
      if(!response.ok)throw new Error("OSM "+response.status);
      const data=await response.json();
      const features=(data.elements||[]).map(stationFeature).filter(Boolean);
      if(!features.length)throw new Error("No station features");
      const geojson={type:"FeatureCollection",features};stationCount=features.length;addStationLayer(geojson);updateStationCount();
      try{localStorage.setItem("brt-osm-stations",JSON.stringify({savedAt:Date.now(),data:geojson}))}catch{}
    }catch(e){const label=$("#brt3dStationCount");if(label)label.textContent="স্টেশন ডেটা এখন পাওয়া যাচ্ছে না · আবার চেষ্টা করুন";const sub=$("#brt3dMapSubtitle");if(sub)sub.textContent="ম্যাপের বেস লেয়ার ও GPS রিপোর্ট ব্যবহার করা যাবে"}
  }
  function updateStationCount(){
    const label=$("#brt3dStationCount"),sub=$("#brt3dMapSubtitle");
    if(label)label.textContent=stationCount+"টি OpenStreetMap স্টেশন/হল্ট লোড হয়েছে";
    if(sub)sub.textContent=stationCount+"টি স্টেশন মার্কার · জুম করলে নাম দেখা যাবে";
  }
  async function refresh(){
    const train=getSelected();
    if(!train){currentTrain="";clearMarker();if($("#brt3dTrain"))$("#brt3dTrain").textContent="ট্রেন নির্বাচন করুন";if($("#brt3dUpdated"))$("#brt3dUpdated").textContent="কোনো অবস্থান অনুমান করে দেখানো হয় না";if($("#brt3dSpeed"))$("#brt3dSpeed").textContent="—";setStatus("ট্রেন নির্বাচন করলে সর্বশেষ কমিউনিটি GPS খোঁজা হবে");return}
    currentTrain=train.key;$("#brt3dTrain").textContent=train.label;setStatus("সর্বশেষ কমিউনিটি GPS রিপোর্ট খোঁজা হচ্ছে…");
    try{
      const response=await fetch(API+"/api/latest?train="+encodeURIComponent(train.key),{headers:{Accept:"application/json"},cache:"no-store"});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"API error");
      if(currentTrain!==train.key)return;
      if(!data.available||!data.report){clearMarker();$("#brt3dUpdated").textContent="এখনো কোনো রিপোর্ট নেই";$("#brt3dSpeed").textContent="—";setStatus("এই ট্রেনের কোনো যাত্রী GPS শেয়ার করেননি। বাস্তব রিপোর্ট ছাড়া ট্রেনের অবস্থান দেখানো হবে না।");return}
      const r=data.report,lat=Number(r.lat),lon=Number(r.lon);
      if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw new Error("Invalid coordinates");
      if(!mapReady){setStatus("ম্যাপ লোড হচ্ছে; রিপোর্ট পাওয়া গেছে…");return}
      const stale=!!data.stale,reported=new Date(r.reported_at),age=Number.isNaN(reported.getTime())?"সময় অজানা":reported.toLocaleString("bn-BD");
      const el=document.createElement("div");el.className="brt-train-marker";el.setAttribute("aria-label",train.label);
      el.innerHTML='<svg viewBox="0 0 160 76" role="img" aria-hidden="true"><path d="M7 51 95 5 153 28 64 73Z" fill="#c8d8dd"/><path d="M7 51 64 73 64 76 7 55Z" fill="#31566b"/><path d="M64 73 153 28 153 33 64 76Z" fill="#17394b"/><path d="M15 49 48 31 64 38 31 56Z" fill="#f7f8f5"/><path d="M51 30 83 13 99 20 67 37Z" fill="#f7f8f5"/><path d="M86 12 116 8 142 19 110 35Z" fill="#f7f8f5"/><path d="M20 47 31 41 40 45 29 51Z" fill="#4a8395"/><path d="M36 38 47 32 56 36 45 42Z" fill="#4a8395"/><path d="M57 27 69 21 78 25 66 32Z" fill="#4a8395"/><path d="M74 18 86 12 95 16 83 23Z" fill="#4a8395"/><path d="M100 17 112 12 121 16 109 23Z" fill="#4a8395"/><path d="M119 24 131 18 140 22 128 29Z" fill="#4a8395"/><path d="M13 52 64 71 148 29" fill="none" stroke="#d94c3d" stroke-width="3"/><path d="M28 57 40 62 40 66 28 61ZM70 56 82 61 82 65 70 60ZM112 36 124 41 124 45 112 40Z" fill="#142b39"/></svg>';
      const popup=new maplibregl.Popup({offset:24,closeButton:false}).setHTML("<strong>"+esc(r.train_label||train.label)+"</strong><br><span>"+(stale?"পুরোনো কমিউনিটি রিপোর্ট":"সর্বশেষ কমিউনিটি GPS")+"</span><br><small>"+esc(age)+"</small>");
      if(!marker)marker=new maplibregl.Marker({element:el,anchor:"center"}).setLngLat([lon,lat]).setPopup(popup).addTo(map);else marker.setLngLat([lon,lat]).setPopup(popup);
      map.flyTo({center:[lon,lat],zoom:Math.max(map.getZoom(),11),pitch:58,bearing:-12,duration:1100});
      $("#brt3dUpdated").textContent=(stale?"পুরোনো রিপোর্ট · ":"রিপোর্ট সময় · ")+age+" · accuracy "+Math.round(Number(r.accuracy_m)||0)+"m";
      $("#brt3dSpeed").textContent="—";
      setStatus(stale?"রিপোর্টটি পুরোনো — অবস্থান বর্তমান নাও হতে পারে":"বাস্তব কমিউনিটি GPS পাওয়া গেছে · অফিসিয়াল রেলওয়ে GPS নয়",!stale);
    }catch(e){clearMarker();setStatus("কমিউনিটি GPS সার্ভারে সংযোগ করা যাচ্ছে না।");$("#brt3dUpdated").textContent="সার্ভার/নেটওয়ার্ক সমস্যা"}
  }
  function start(){
    buildPanel();loadMapLibrary();
    $("#brt3dExpand")?.addEventListener("click",()=>setFullscreen(true));
    $("#brt3dExit")?.addEventListener("click",()=>setFullscreen(false));
    $("#brt3dSatellite")?.addEventListener("click",toggleSatellite);
    $("#brt3dTilt")?.addEventListener("click",()=>map?.easeTo({pitch:58,bearing:-12,duration:700}));
    $("#brt3dTop")?.addEventListener("click",()=>map?.easeTo({pitch:0,bearing:0,duration:700}));
    $("#brt3dLocate")?.addEventListener("click",()=>{if(marker)map?.easeTo({center:marker.getLngLat(),zoom:13,duration:700});else setStatus("এই ট্রেনের বাস্তব GPS রিপোর্ট পাওয়া যায়নি।")});
    $("#brt3dRefresh")?.addEventListener("click",()=>{loadStations();refresh()});
    $("#gpsTrainSelect")?.addEventListener("change",()=>setTimeout(refresh,100));
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#brt3dPanel")?.classList.contains("is-fullscreen"))setFullscreen(false)});
    window.addEventListener("hashchange",()=>{if(location.hash!=="#live-map"&&$("#brt3dPanel")?.classList.contains("is-fullscreen"))setFullscreen(false)});
    setInterval(()=>{if($("#gpsTrainSelect")?.value)refresh()},30000);
    const select=$("#gpsTrainSelect");
    if(select&&typeof MutationObserver!=="undefined")new MutationObserver(()=>{if(select.value)refresh()}).observe(select,{childList:true});
    setTimeout(refresh,1800);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();