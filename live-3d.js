(()=> {
  "use strict";
  const API="https://bangladesh-rail-tracker-gps.shouvikshontu.workers.dev";
  const STYLE_URL={version:8,sources:{"brt-osm-base":{type:"raster",tiles:["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],tileSize:256,attribution:"© OpenStreetMap contributors"}},layers:[{id:"brt-osm-base-layer",type:"raster",source:"brt-osm-base"}]};
  const NOMINATIM="https://nominatim.openstreetmap.org/search";
  const BOUNDS="20.5,88.0,26.7,92.7";
  let map=null, marker=null, mapReady=false, fallbackMap=null, fallbackReady=false, fallbackTrainMarker=null, fallbackSelectionLayer=null, fallbackStationsLayer=null, fallbackSatelliteLayer=null, fallbackRailwayLayer=null, railwayGeoJSON=null, railwayFeatureCount=0, railwayLoading=false, currentTrain="", stationCount=0, satelliteEnabled=true, stationFeatures=[], selectionRequest=0, pendingSelection=null, lastSelectedTrain=null, lastSelectedStation=null, styleReadyHandled=false, geocodeCache=new Map(), lastGeocodeAt=0;
  const $=s=>document.querySelector(s);
  const esc=value=>String(value??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
  function buildPanel(){
    const host=$(".hero");
    if(!host||$("#brt3dPanel"))return;
    const panel=document.createElement("section");
    panel.className="live3d-panel";panel.id="brt3dPanel";panel.setAttribute("aria-label","লাইভ ট্রেন ও স্টেশন ম্যাপ");
    panel.innerHTML='<div class="live3d-head"><div><p class="eyebrow">LIVE JOURNEY VIEW</p><h3>লাইভ ট্রেন ও স্টেশন ম্যাপ</h3><p>সরকারি TTMS: অনুমোদিত API access pending · Community GPS: যাত্রীর সম্মতিতে রিপোর্ট এলে দেখাবে</p><p class="live3d-source-note"><span class="live3d-pill">OFFICIAL TTMS · ACCESS PENDING</span> <span class="live3d-pill">COMMUNITY GPS · UNVERIFIED</span> <a href="https://github.com/souvikkarmoker/bangladesh-rail-tracker/blob/main/docs/official-ttms-integration.md" target="_blank" rel="noopener noreferrer">ডেটা সোর্স ও API নীতি</a></p></div><div class="live3d-head-actions"><span class="live3d-pill">3D MAP</span><button type="button" id="brt3dExpand" aria-label="পূর্ণ পর্দায় ম্যাপ দেখুন">⛶ পূর্ণ পর্দা</button></div></div><div class="live3d-map-wrap"><div id="brt3dMap" role="application" aria-label="বাংলাদেশের ট্রেন ও স্টেশন ম্যাপ"></div><div class="live3d-overlay"><strong id="brt3dMapTitle">বাংলাদেশ · রেল নেটওয়ার্ক</strong><span id="brt3dMapSubtitle">স্টেশন মার্কার লোড হচ্ছে…</span></div><div class="live3d-map-tools"><button type="button" id="brt3dSatellite" aria-pressed="true">স্যাটেলাইট</button><button type="button" id="brt3dTilt">3D</button><button type="button" id="brt3dTop">2D</button><button type="button" id="brt3dLocate">ট্রেন</button></div><div class="live3d-map-legend"><span><i class="station-legend"></i> স্টেশন</span><span><i class="railway-legend"></i> OSM রেললাইন</span><span><i class="train-legend"></i> GPS ট্রেন</span></div></div><div class="live3d-journey-card"><div class="live3d-journey-top"><div><small>নির্বাচিত ট্রেন</small><strong id="brt3dTrain">ট্রেন নির্বাচন করুন</strong><span id="brt3dUpdated">কোনো অবস্থান অনুমান করে দেখানো হয় না</span></div><div class="live3d-speed"><b id="brt3dSpeed">—</b><small>কিমি/ঘণ্টা</small></div></div><div class="live3d-status" role="status"><i class="live3d-dot" id="brt3dDot"></i><span id="brt3dStatus">ম্যাপ প্রস্তুত হচ্ছে…</span></div><div class="live3d-station-info"><span id="brt3dStationCount">স্টেশন ডেটা লোড হচ্ছে…</span><span>রুট/সময়সূচি: rail.bd · স্টেশন/রেললাইন: OpenStreetMap</span></div><div class="live3d-sources"><a href="https://app.rail.bd/open-data" target="_blank" rel="noopener">রেল ডেটা</a><a href="https://railway.gov.bd/" target="_blank" rel="noopener">বাংলাদেশ রেলওয়ে</a><a href="https://gisgeeks.com/datasets/bangladesh-osm-railways" target="_blank" rel="noopener">রেললাইন ও স্টেশন: OSM / GISGeeks</a><span>© OpenStreetMap contributors · GISGeeks · Esri imagery</span></div><div class="live3d-controls"><button type="button" id="brt3dRefresh">রিপোর্ট রিফ্রেশ</button><button type="button" id="brt3dExit" hidden>ম্যাপ বন্ধ করুন</button></div></div>';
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
    setTimeout(()=>{map?.resize();fallbackMap?.invalidateSize()},180);
  }
  function loadMapLibrary(){
    if(window.maplibregl){initMap();return}
    const css=document.createElement("link");css.rel="stylesheet";css.href="https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.2/dist/maplibre-gl.css";document.head.append(css);
    const script=document.createElement("script");script.src="https://cdn.jsdelivr.net/npm/maplibre-gl@5.6.2/dist/maplibre-gl.js";script.onload=initMap;script.onerror=()=>{const fallback=document.createElement("script");fallback.src="https://unpkg.com/maplibre-gl@5.6.2/dist/maplibre-gl.js";fallback.onload=initMap;fallback.onerror=()=>setStatus("ম্যাপ লাইব্রেরি লোড হয়নি। নেটওয়ার্ক/CDN সংযোগ পরীক্ষা করুন।");document.head.append(fallback)};document.head.append(script);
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
    map.addLayer({id:"brt-satellite-layer",type:"raster",source:"brt-satellite",layout:{visibility:satelliteEnabled?"visible":"none"},
      paint:{"raster-opacity":1,"raster-fade-duration":180}});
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
    if(fallbackReady){satelliteEnabled=!satelliteEnabled;if(satelliteEnabled)fallbackSatelliteLayer?.addTo(fallbackMap);else if(fallbackSatelliteLayer)fallbackMap.removeLayer(fallbackSatelliteLayer);updateSatelliteButton();return}
    if(!mapReady||!map?.getLayer("brt-satellite-layer"))return;
    satelliteEnabled=!satelliteEnabled;map.setLayoutProperty("brt-satellite-layer","visibility",satelliteEnabled?"visible":"none");updateSatelliteButton();if(satelliteEnabled)map.easeTo({pitch:58,bearing:-12,duration:650});
  }
  function initLeafletFallback(){
    if(fallbackMap||!window.L)return;
    try{
      fallbackMap=L.map("brt3dMap",{zoomControl:true,preferCanvas:true}).setView([23.75,90.35],6);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",{maxZoom:19,attribution:"© OpenStreetMap contributors"}).addTo(fallbackMap);
      fallbackSatelliteLayer=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",{maxZoom:19,attribution:"Satellite imagery © Esri"});
      if(satelliteEnabled)fallbackSatelliteLayer.addTo(fallbackMap);
      fallbackReady=true;const badge=document.querySelector(".live3d-pill");if(badge)badge.textContent="2D MAP";const tilt=$("#brt3dTilt");if(tilt)tilt.disabled=true;updateSatelliteButton();setStatus("2D ম্যাপ প্রস্তুত · স্টেশন ও ট্রেন দেখুন");
      setTimeout(()=>fallbackMap?.invalidateSize(),250);
      loadStations();
      if(pendingSelection){const pending=pendingSelection;pendingSelection=null;if(pending.type==="train")showTrainRoute(pending.value);else selectStationOnMap(pending.value.name,pending.value)}else if(getSelected())refresh();
    }catch(e){setStatus("ম্যাপ চালু করা যায়নি। নেটওয়ার্ক সংযোগ পরীক্ষা করুন।")}
  }
  function loadLeafletFallback(){
    if(window.L){initLeafletFallback();return}
    if(document.querySelector("script[data-brt-leaflet]"))return;
    const css=document.createElement("link");css.rel="stylesheet";css.href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";document.head.append(css);
    const script=document.createElement("script");script.dataset.brtLeaflet="1";script.src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";script.onload=initLeafletFallback;script.onerror=()=>setStatus("বিকল্প ম্যাপ লাইব্রেরি লোড হয়নি।");document.head.append(script);
  }
  function initMap(){
    if(map||!window.maplibregl)return;
    try{
      map=new maplibregl.Map({container:"brt3dMap",style:STYLE_URL,center:[90.35,23.75],zoom:6.15,pitch:58,bearing:-12,antialias:true,attributionControl:true});
      map.addControl(new maplibregl.NavigationControl({visualizePitch:true}),"bottom-right");
      map.addControl(new maplibregl.ScaleControl({maxWidth:100,unit:"metric"}),"bottom-left");
      const markReady=()=>{if(styleReadyHandled||!map)return;let style;try{style=map.getStyle()}catch{return}if(!style||!Array.isArray(style.layers)||!style.layers.length)return;styleReadyHandled=true;mapReady=true;try{addSatelliteLayer();add3DBuildings()}catch(e){/* Keep the base map usable if an optional overlay fails. */}setStatus("ম্যাপ প্রস্তুত · স্টেশন ও GPS ট্রেন দেখুন");loadStations();if(pendingSelection){const pending=pendingSelection;pendingSelection=null;if(pending.type==="train")showTrainRoute(pending.value);else selectStationOnMap(pending.value.name,pending.value)}else if(getSelected())refresh()};
      map.on("style.load",markReady);map.on("styledata",markReady);map.on("load",markReady);map.on("idle",markReady);setTimeout(markReady,3500);
      map.on("error",()=>{if(!mapReady)setStatus("ম্যাপ টাইল লোডে সমস্যা হচ্ছে। পরে আবার চেষ্টা করুন।")});
    }catch(e){loadLeafletFallback();setStatus("3D ম্যাপ সমর্থিত নয় · 2D ম্যাপ চালু হচ্ছে…")}
  }
  function getSelected(){
    const select=$("#gpsTrainSelect"),opt=select?.selectedOptions?.[0];
    if(!opt||!opt.value)return null;
    let routeStops=[];try{routeStops=JSON.parse(opt.dataset.routeStops||"[]")}catch{}
    return {key:opt.value,label:opt.dataset.label||opt.textContent,origin:opt.dataset.origin||"",destination:opt.dataset.destination||"",routeStops};
  }
  function normaliseName(value){
    return String(value||"").normalize("NFKC").toLocaleLowerCase("bn").replace(/[ঃ,.;:()\[\]{}'"]/g," ").replace(/[–—-]/g," ").replace(/\s+/g," ").trim();
  }
  function matchStation(name){
    const wanted=normaliseName(name);if(!wanted)return null;
    const exact=stationFeatures.find(f=>{const p=f.properties||{};return [p.name,p.name_bn,p.name_en,p.alt_name].filter(Boolean).some(v=>normaliseName(v)===wanted)});
    if(exact)return exact;
    return stationFeatures.find(f=>{const p=f.properties||{};return [p.name,p.name_bn,p.name_en,p.alt_name].filter(Boolean).some(v=>{const n=normaliseName(v);return n.length>3&&(n.includes(wanted)||wanted.includes(n))})})||null;
  }
  function ensureSelectionLayer(){
    if(!mapReady)return;
    if(!map.getSource("brt-selection"))map.addSource("brt-selection",{type:"geojson",data:{type:"FeatureCollection",features:[]}});
    if(!map.getLayer("brt-selection-halo"))map.addLayer({id:"brt-selection-halo",type:"circle",source:"brt-selection",paint:{"circle-radius":17,"circle-color":"#f5bd42","circle-opacity":0.22,"circle-stroke-color":"#f5bd42","circle-stroke-width":2}});
    if(!map.getLayer("brt-selection-point"))map.addLayer({id:"brt-selection-point",type:"circle",source:"brt-selection",paint:{"circle-radius":7,"circle-color":"#f5bd42","circle-stroke-color":"#fff","circle-stroke-width":2.5}});
    if(!map.getLayer("brt-selection-label"))map.addLayer({id:"brt-selection-label",type:"symbol",source:"brt-selection",layout:{"text-field":["coalesce",["get","name_bn"],["get","name"],"Selected"],"text-size":12,"text-offset":[0,1.7],"text-anchor":"top","text-allow-overlap":true},paint:{"text-color":"#fff","text-halo-color":"#17394b","text-halo-width":2}});
  }
  function focusMap(){const node=$("#brt3dMap");if(node){node.scrollIntoView({behavior:"smooth",block:"center"});setTimeout(()=>{map?.resize();fallbackMap?.invalidateSize()},220)}}
  function showSelection(features,label){
    if(!mapReady&&!fallbackReady)return;
    const valid=(features||[]).filter(f=>f?.geometry?.coordinates?.length===2);
    const title=$("#brt3dMapTitle"),subtitle=$("#brt3dMapSubtitle");
    if(title)title.textContent=label||"নির্বাচিত স্টেশন";
    if(subtitle)subtitle.textContent=valid.length?valid.length+"টি নির্বাচিত স্টেশন ম্যাপে দেখানো হচ্ছে":"নির্বাচিত স্থানের অবস্থান পাওয়া যায়নি";
    if(fallbackReady){
      if(fallbackSelectionLayer)fallbackMap.removeLayer(fallbackSelectionLayer);
      fallbackSelectionLayer=L.geoJSON({type:"FeatureCollection",features:valid},{pointToLayer:(feature,latlng)=>L.circleMarker(latlng,{radius:9,color:"#fff",weight:3,fillColor:"#f5bd42",fillOpacity:1}),onEachFeature:(feature,layer)=>layer.bindPopup("<strong>"+esc(feature.properties?.name_bn||feature.properties?.name||label)+"</strong><br><small>স্টেশন অবস্থান · OpenStreetMap</small>")}).addTo(fallbackMap);
      if(valid.length===1){const [lon,lat]=valid[0].geometry.coordinates;focusMap();fallbackMap.setView([lat,lon],13)}else if(valid.length>1){focusMap();fallbackMap.fitBounds(fallbackSelectionLayer.getBounds().pad(.18),{maxZoom:10})}
      return;
    }
    ensureSelectionLayer();
    map.getSource("brt-selection").setData({type:"FeatureCollection",features:valid});
    if(valid.length===1){
      const [lon,lat]=valid[0].geometry.coordinates,p=valid[0].properties||{};
      focusMap();map.flyTo({center:[lon,lat],zoom:13,pitch:0,bearing:0,padding:{top:90,bottom:90,left:70,right:70},duration:850});
      new maplibregl.Popup({offset:14,closeButton:false}).setLngLat([lon,lat]).setHTML("<strong>"+esc(p.name_bn||p.name||label)+"</strong><br><small>স্টেশন অবস্থান · OpenStreetMap</small>").addTo(map);
    }else if(valid.length>1){
      const bounds=new maplibregl.LngLatBounds();valid.forEach(f=>bounds.extend(f.geometry.coordinates));
      focusMap();map.fitBounds(bounds,{padding:{top:100,bottom:100,left:90,right:90},maxZoom:10,duration:850});
    }
  }
  async function geocodeStation(name,requestId){
    const key=normaliseName(name);if(!key)return null;
    if(geocodeCache.has(key))return geocodeCache.get(key);
    try{const saved=JSON.parse(localStorage.getItem("brt-geocode-"+key)||"null");if(saved?.geometry){geocodeCache.set(key,saved);return saved}}catch{}
    const aliases={"dhaka":"Kamalapur Railway Station Dhaka Bangladesh","ঢাকা":"Kamalapur Railway Station Dhaka Bangladesh","biman bandar":"Dhaka Airport Railway Station Bangladesh","বিমানবন্দর":"Dhaka Airport Railway Station Bangladesh","bhairab bazar":"Bhairab Bazar Junction Bangladesh","ভৈরব বাজার":"Bhairab Bazar Junction Bangladesh"};
    const query=aliases[key]||String(name).replace(/[_-]/g," ").trim()+" Railway Station Bangladesh";
    const wait=Math.max(0,1100-(Date.now()-lastGeocodeAt));if(wait)await new Promise(resolve=>setTimeout(resolve,wait));
    if(requestId!==selectionRequest)return null;lastGeocodeAt=Date.now();
    try{
      const url=NOMINATIM+"?"+new URLSearchParams({q:query,format:"jsonv2",limit:"8",countrycodes:"bd"});
      const response=await fetch(url,{headers:{Accept:"application/json"}});
      if(!response.ok)throw new Error("Geocoding HTTP "+response.status);
      const results=await response.json();if(requestId!==selectionRequest)return null;
      const result=(results||[]).find(item=>item.category==="railway"&&["station","halt","stop"].includes(item.type)&&Number.isFinite(Number(item.lat))&&Number.isFinite(Number(item.lon)));
      if(!result)return null;
      const feature={type:"Feature",geometry:{type:"Point",coordinates:[Number(result.lon),Number(result.lat)]},properties:{name:result.name||name,name_en:result.name||name,name_bn:"",alt_name:"",railway:"station",source:"OpenStreetMap / Nominatim"}};
      geocodeCache.set(key,feature);try{localStorage.setItem("brt-geocode-"+key,JSON.stringify(feature))}catch{}
      stationFeatures.push(feature);return feature;
    }catch{return null}
  }
  async function selectStationOnMap(name,details={}){
    const requestId=++selectionRequest;
    lastSelectedStation=name?{name,...details}:null;lastSelectedTrain=null;
    if(!name){showSelection([],"বাংলাদেশ · রেল নেটওয়ার্ক");return}
    if(!mapReady&&!fallbackReady){pendingSelection={type:"station",value:{name,...details}};setStatus("ম্যাপ প্রস্তুত হচ্ছে; নির্বাচিত স্টেশন দেখানো হবে…");return}
    const aliases=[name,details.english,...(details.searchNames||[])];
    const directory=window.BRT_RAILO?.stationDirectory?.()||[];
    const record=directory.find(item=>normaliseName(item.nameBn)===normaliseName(name)||normaliseName(item.name)===normaliseName(name));
    if(record){aliases.push(record.nameBn,record.name,...(record.searchNames||[]))}
    let feature=null;
    for(const alias of [...new Set(aliases.filter(Boolean))]){
      feature=matchStation(alias);
      if(feature)break;
    }
    if(!feature){
      for(const alias of [...new Set(aliases.filter(Boolean))]){
        feature=await geocodeStation(alias,requestId);
        if(feature)break;
        if(requestId!==selectionRequest)return;
      }
    }
    if(requestId!==selectionRequest)return;
    if(feature){showSelection([feature],name);setStatus("নির্বাচিত স্টেশন ম্যাপে দেখানো হয়েছে")}
    else{showSelection([],name);setStatus("এই স্টেশনের নির্ভুল মানচিত্র অবস্থান পাওয়া যায়নি। ভুল অবস্থান দেখানো হয়নি।")}
  }
  async function showTrainRoute(train){
    if(!train)return;
    lastSelectedTrain=train;lastSelectedStation=null;
    if(!mapReady&&!fallbackReady){pendingSelection={type:"train",value:train};setStatus("ম্যাপ প্রস্তুত হচ্ছে; নির্বাচিত ট্রেনের রুট দেখানো হবে…");return}
    const requestId=++selectionRequest,directory=window.BRT_RAILO?.stationDirectory?.()||[];
    const stops=(train.routeStops||[]).filter(s=>s&&s.haltVerified!==false);
    const names=stops.map(s=>{const id=s.stationId||s.id;const byId=id&&directory.find(item=>String(item.id)===String(id));return [...new Set([s.nameBn,s.name,s.stationNameBn,s.stationName,byId?.nameBn,byId?.name].filter(Boolean))] }).filter(list=>list.length);
    if(!names.length)names.push([train.origin],[train.destination]);
    const features=[];
    for(const aliases of names){
      let feature=null;
      for(const name of aliases){feature=matchStation(name);if(feature)break}
      if(!feature){for(const name of aliases){feature=await geocodeStation(name,requestId);if(feature)break;if(requestId!==selectionRequest)return}}
      if(requestId!==selectionRequest)return;
      if(feature&&!features.some(f=>f.geometry.coordinates.join(",")===feature.geometry.coordinates.join(","))){features.push(feature);showSelection(features,train.label+" · রুট স্টেশন")}
    }
    if(features.length){showSelection(features,train.label+" · রুট স্টেশন");setStatus(features.length===names.length?"ট্রেনের "+features.length+"টি পরিচিত স্টেশন ম্যাপে দেখানো হয়েছে · এটি GPS অবস্থান নয়":features.length+"টি পরিচিত স্টেশন ম্যাপে দেখানো হয়েছে · বাকি স্টেশনের অবস্থান পাওয়া যায়নি")}
    else{showSelection([],train.label);setStatus("ট্রেন নির্বাচন হয়েছে; রুট স্টেশনের মানচিত্র অবস্থান পাওয়া যায়নি। বাস্তব GPS রিপোর্ট এলে ট্রেন মার্কার দেখাবে।")}
  }
  function clearMarker(){if(marker){marker.remove();marker=null}if(fallbackTrainMarker&&fallbackMap){fallbackMap.removeLayer(fallbackTrainMarker);fallbackTrainMarker=null}}
  function addRailwayLayer(geojson){
    if(!geojson||!Array.isArray(geojson.features))return;
    if(fallbackReady){
      if(fallbackRailwayLayer)fallbackMap.removeLayer(fallbackRailwayLayer);
      fallbackRailwayLayer=L.geoJSON(geojson,{style:feature=>({color:feature?.properties?.railway==="subway"?"#8f9de0":feature?.properties?.railway==="narrow_gauge"?"#d99c51":"#d7b45b",weight:2,opacity:.72,lineCap:"round",lineJoin:"round"})}).addTo(fallbackMap);
      fallbackRailwayLayer.bringToBack();
      updateStationCount();
      return;
    }
    if(!mapReady)return;
    if(map.getSource("brt-railway-network")){map.getSource("brt-railway-network").setData(geojson);updateStationCount();return}
    map.addSource("brt-railway-network",{type:"geojson",data:geojson});
    const before=map.getLayer("brt-station-clusters")?"brt-station-clusters":undefined;
    map.addLayer({id:"brt-railway-network-layer",type:"line",source:"brt-railway-network",layout:{"line-cap":"round","line-join":"round"},paint:{"line-color":["match",["get","railway"],"subway","#8f9de0","narrow_gauge","#d99c51","#d7b45b"],"line-width":["interpolate",["linear"],["zoom"],4,.7,8,1.3,12,2.4,16,3.2],"line-opacity":.72}},before);
    updateStationCount();
  }
  async function loadRailwayNetwork(){
    if(railwayGeoJSON){addRailwayLayer(railwayGeoJSON);return}
    if(railwayLoading)return;
    railwayLoading=true;
    const paths=Array.from({length:10},(_,i)=>"/data/osm-railway-lines/part-"+String(i+1).padStart(2,"0")+".geojson");
    try{
      const responses=await Promise.all(paths.map(url=>fetch(url,{headers:{Accept:"application/geo+json,application/json"}})));
      if(responses.some(response=>!response.ok))throw new Error("Railway line dataset HTTP error");
      const chunks=await Promise.all(responses.map(response=>response.json()));
      const features=chunks.flatMap(chunk=>Array.isArray(chunk.features)?chunk.features:[]);
      if(features.length!==2875)throw new Error("Railway line feature count mismatch: "+features.length);
      railwayGeoJSON={type:"FeatureCollection",features};
      railwayFeatureCount=features.length;
      addRailwayLayer(railwayGeoJSON);
      setStatus("OSM অবকাঠামো লোড হয়েছে · "+stationCount+"টি স্টেশন/হল্ট · "+railwayFeatureCount.toLocaleString("en-US")+"টি রেললাইন ফিচার · ট্রেনের লাইভ অবস্থান নয়");
    }catch(error){
      console.warn("OSM railway network unavailable:",error);
      setStatus("স্টেশন ম্যাপ চালু আছে; OSM রেললাইন লেয়ার লোড হয়নি।");
    }finally{railwayLoading=false}
  }
  function addStationLayer(geojson){
    if(fallbackReady){if(fallbackStationsLayer)fallbackMap.removeLayer(fallbackStationsLayer);fallbackStationsLayer=L.geoJSON(geojson,{pointToLayer:(feature,latlng)=>L.circleMarker(latlng,{radius:4,color:"#24566b",weight:1.5,fillColor:"#eaf6ef",fillOpacity:.95}),onEachFeature:(feature,layer)=>layer.bindPopup("<strong>"+esc(feature.properties?.name_bn||feature.properties?.name||"রেলওয়ে স্টেশন")+"</strong><br><small>OpenStreetMap স্টেশন ডেটা</small>")}).addTo(fallbackMap);return}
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
    return {type:"Feature",geometry:{type:"Point",coordinates:[lon,lat]},properties:{name:tags.name||tags["name:en"]||"Railway station",name_en:tags["name:en"]||"",name_bn:tags["name:bn"]||tags["name:local"]||"",alt_name:tags.alt_name||tags["alt_name:en"]||"",railway:tags.railway||"station"}};
  }
  function validStationCollection(data){
    return data?.type==="FeatureCollection"&&Array.isArray(data.features)&&data.features.some(feature=>{
      const coordinates=feature?.geometry?.coordinates;
      if(feature?.type!=="Feature"||feature.geometry?.type!=="Point"||!Array.isArray(coordinates)||coordinates.length!==2)return false;
      const [lon,lat]=coordinates;
      return Number.isFinite(lon)&&Number.isFinite(lat)&&Math.abs(lon)<=180&&Math.abs(lat)<=90;
    });
  }
  async function loadStations(){
    const cached=(()=>{try{const v=JSON.parse(localStorage.getItem("brt-osm-stations-v2")||"null");return v&&Date.now()-v.savedAt<7*86400000&&validStationCollection(v.data)?v.data:null}catch{return null}})();
    try{
      let data=cached;
      if(!data){
        const response=await fetch("/data/osm-railway-stations-2026-11.geojson",{headers:{Accept:"application/geo+json,application/json"}});
        if(!response.ok)throw new Error("OSM station dataset HTTP "+response.status);
        data=await response.json();
        if(!validStationCollection(data))throw new Error("Invalid OSM station feature collection");
        try{localStorage.setItem("brt-osm-stations-v2",JSON.stringify({savedAt:Date.now(),data}))}catch{}
      }
      const features=data.features.filter(feature=>{
        const coordinates=feature?.geometry?.coordinates;
        if(feature?.type!=="Feature"||feature.geometry?.type!=="Point"||!Array.isArray(coordinates)||coordinates.length!==2)return false;
        const [lon,lat]=coordinates;
        return Number.isFinite(lon)&&Number.isFinite(lat)&&Math.abs(lon)<=180&&Math.abs(lat)<=90;
      });
      if(!features.length)throw new Error("OSM station dataset contains no valid point features");
      data={...data,features};
      stationFeatures=features;stationCount=features.length;
      addStationLayer(data);updateStationCount();loadRailwayNetwork();applyCurrentSelection();
    }catch(error){
      console.warn("OSM station dataset unavailable:",error);
      const label=$("#brt3dStationCount"),sub=$("#brt3dMapSubtitle");
      if(label)label.textContent="স্টেশন ডেটা লোড হয়নি · সার্চে অবস্থান খোঁজা হবে";
      if(sub)sub.textContent="স্টেশন নির্বাচন করলে OpenStreetMap থেকে অবস্থান খোঁজা হবে";
      loadRailwayNetwork();
    }
  }
  function applyCurrentSelection(){
    if(lastSelectedTrain){showTrainRoute(lastSelectedTrain);return}
    if(lastSelectedStation){selectStationOnMap(lastSelectedStation.name,lastSelectedStation);return}
    const train=getSelected();if(train){showTrainRoute(train);return}
    const selected=$("#boardStation")?.value||$("#fromStation")?.value||$("#toStation")?.value||"";
    if(selected)selectStationOnMap(selected);
  }
  function updateStationCount(){
    const label=$("#brt3dStationCount"),sub=$("#brt3dMapSubtitle");
    if(label)label.textContent=stationCount+"টি OSM স্টেশন/হল্ট · "+(railwayFeatureCount?railwayFeatureCount.toLocaleString("en-US")+"টি OSM রেললাইন ফিচার":"রেললাইন লোড হচ্ছে…");
    if(sub)sub.textContent="OpenStreetMap-এ ম্যাপ করা অবকাঠামো · যাত্রীবাহী ট্রেনের নির্দিষ্ট রুট বা লাইভ GPS নয়";
  }
  async function refresh(){
    const train=getSelected();
    if(!train){currentTrain="";clearMarker();if($("#brt3dTrain"))$("#brt3dTrain").textContent="ট্রেন নির্বাচন করুন";if($("#brt3dUpdated"))$("#brt3dUpdated").textContent="কোনো অবস্থান অনুমান করে দেখানো হয় না";if($("#brt3dSpeed"))$("#brt3dSpeed").textContent="—";setStatus("ট্রেন নির্বাচন করলে সর্বশেষ কমিউনিটি GPS খোঁজা হবে");return}
    currentTrain=train.key;$("#brt3dTrain").textContent=train.label;setStatus("সর্বশেষ কমিউনিটি GPS রিপোর্ট খোঁজা হচ্ছে…");
    try{
      const response=await fetch(API+"/api/latest?train="+encodeURIComponent(train.key),{headers:{Accept:"application/json"},cache:"no-store"});
      const data=await response.json();if(!response.ok)throw new Error(data.error||"API error");
      if(currentTrain!==train.key)return;
      if(!data.available||!data.report){clearMarker();$("#brt3dUpdated").textContent="এখনো কোনো রিপোর্ট নেই";$("#brt3dSpeed").textContent="—";showTrainRoute(train);setStatus("লাইভ GPS রিপোর্ট নেই · পরিচিত রুট স্টেশনগুলো দেখানো হয়েছে; ট্রেনের বর্তমান অবস্থান নয়");return}
      const r=data.report,lat=Number(r.lat),lon=Number(r.lon);
      if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180)throw new Error("Invalid coordinates");
      if(!mapReady&&!fallbackReady){setStatus("ম্যাপ লোড হচ্ছে; রিপোর্ট পাওয়া গেছে…");return}
      const stale=!!data.stale,reported=new Date(r.reported_at),reportedValid=!Number.isNaN(reported.getTime()),age=reportedValid?reported.toLocaleString("bn-BD"):"সময় অজানা",ageMs=reportedValid?Date.now()-reported.getTime():null,relativeAge=ageMs===null||ageMs<0?"সময় যাচাই করা যাচ্ছে না":ageMs<60000?Math.max(1,Math.floor(ageMs/1000))+" সেকেন্ড আগে":ageMs<3600000?Math.floor(ageMs/60000)+" মিনিট আগে":ageMs<86400000?Math.floor(ageMs/3600000)+" ঘণ্টা আগে":Math.floor(ageMs/86400000)+" দিন আগে";
      const el=document.createElement("div");el.className="brt-train-marker";el.setAttribute("aria-label",train.label);
      el.innerHTML='<svg viewBox="0 0 160 76" role="img" aria-hidden="true"><path d="M7 51 95 5 153 28 64 73Z" fill="#c8d8dd"/><path d="M7 51 64 73 64 76 7 55Z" fill="#31566b"/><path d="M64 73 153 28 153 33 64 76Z" fill="#17394b"/><path d="M15 49 48 31 64 38 31 56Z" fill="#f7f8f5"/><path d="M51 30 83 13 99 20 67 37Z" fill="#f7f8f5"/><path d="M86 12 116 8 142 19 110 35Z" fill="#f7f8f5"/><path d="M20 47 31 41 40 45 29 51Z" fill="#4a8395"/><path d="M36 38 47 32 56 36 45 42Z" fill="#4a8395"/><path d="M57 27 69 21 78 25 66 32Z" fill="#4a8395"/><path d="M74 18 86 12 95 16 83 23Z" fill="#4a8395"/><path d="M100 17 112 12 121 16 109 23Z" fill="#4a8395"/><path d="M119 24 131 18 140 22 128 29Z" fill="#4a8395"/><path d="M13 52 64 71 148 29" fill="none" stroke="#d94c3d" stroke-width="3"/><path d="M28 57 40 62 40 66 28 61ZM70 56 82 61 82 65 70 60ZM112 36 124 41 124 45 112 40Z" fill="#142b39"/></svg>';
      if(fallbackReady){if(fallbackTrainMarker)fallbackMap.removeLayer(fallbackTrainMarker);fallbackTrainMarker=L.marker([lat,lon]).addTo(fallbackMap).bindPopup("<strong>"+esc(r.train_label||train.label)+"</strong><br><span>"+(stale?"পুরোনো কমিউনিটি রিপোর্ট":"সর্বশেষ কমিউনিটি GPS")+"</span><br><small>"+esc(age)+"</small>");focusMap();fallbackMap.setView([lat,lon],13)}else{const popup=new maplibregl.Popup({offset:24,closeButton:false}).setHTML("<strong>"+esc(r.train_label||train.label)+"</strong><br><span>"+(stale?"পুরোনো কমিউনিটি রিপোর্ট":"সর্বশেষ কমিউনিটি GPS")+"</span><br><small>"+esc(age)+"</small>");if(!marker)marker=new maplibregl.Marker({element:el,anchor:"center"}).setLngLat([lon,lat]).setPopup(popup).addTo(map);else marker.setLngLat([lon,lat]).setPopup(popup);focusMap();map.flyTo({center:[lon,lat],zoom:13,pitch:0,bearing:0,padding:{top:90,bottom:90,left:70,right:70},duration:900})}
      $("#brt3dUpdated").textContent=(stale?"পুরোনো রিপোর্ট · ":"সর্বশেষ রিপোর্ট · ")+relativeAge+" ("+age+") · accuracy "+Math.round(Number(r.accuracy_m)||0)+"m";
      $("#brt3dSpeed").textContent="—";
      const reportCount=Math.max(0,Number(data.report_count)||0),contributorCount=Math.max(0,Number(data.contributor_count)||0);
      const confidenceNote=reportCount+"টি রিপোর্ট · "+contributorCount+" জন রিপোর্টদাতা · গত ৩০ মিনিট";
      $("#brt3dUpdated").textContent+=" · "+confidenceNote;
      setStatus(stale?"রিপোর্টটি পুরোনো — অবস্থান বর্তমান নাও হতে পারে · "+confidenceNote:"কমিউনিটি GPS রিপোর্ট পাওয়া গেছে · "+confidenceNote+" · অফিসিয়াল রেলওয়ে GPS নয়; স্বাধীনভাবে যাচাইকৃত নয়",!stale);
    }catch(e){clearMarker();showTrainRoute(train);setStatus("GPS সার্ভারে সংযোগ করা যাচ্ছে না · পরিচিত রুট স্টেশন দেখানো হয়েছে");$("#brt3dUpdated").textContent="সার্ভার/নেটওয়ার্ক সমস্যা"}
  }
  function start(){
    buildPanel();loadMapLibrary();
    $("#brt3dExpand")?.addEventListener("click",()=>setFullscreen(true));
    $("#brt3dExit")?.addEventListener("click",()=>setFullscreen(false));
    $("#brt3dSatellite")?.addEventListener("click",toggleSatellite);
    $("#brt3dTilt")?.addEventListener("click",()=>{if(map)map.easeTo({pitch:58,bearing:-12,duration:700});else setStatus("2D fallback ম্যাপে 3D tilt সমর্থিত নয়")});
    $("#brt3dTop")?.addEventListener("click",()=>map?.easeTo({pitch:0,bearing:0,duration:700}));
    $("#brt3dLocate")?.addEventListener("click",()=>{if(marker)map?.easeTo({center:marker.getLngLat(),zoom:13,duration:700});else setStatus("এই ট্রেনের বাস্তব GPS রিপোর্ট পাওয়া যায়নি।")});
    $("#brt3dRefresh")?.addEventListener("click",()=>{loadStations();refresh()});
    $("#gpsTrainSelect")?.addEventListener("change",()=>{const selected=getSelected();if(selected)showTrainRoute(selected);else showSelection([],"বাংলাদেশ · রেল নেটওয়ার্ক");setTimeout(refresh,100)});
    ["#fromStation","#toStation","#boardStation"].forEach(selector=>$(selector)?.addEventListener("change",event=>selectStationOnMap(event.target.value)));
    document.addEventListener("brt:select-station",event=>{const d=event.detail||{};selectStationOnMap(d.name||d.english||"",d)});
    document.addEventListener("brt:select-train",event=>{const d=event.detail||{},select=$("#gpsTrainSelect");if(d.key&&select){select.value=d.key;if(select.value===d.key){select.dispatchEvent(new Event("change",{bubbles:true}));focusMap();return}}showTrainRoute({label:d.label||"নির্বাচিত ট্রেন",origin:d.origin||"",destination:d.destination||"",routeStops:d.routeStops||[]});focusMap();});
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&$("#brt3dPanel")?.classList.contains("is-fullscreen"))setFullscreen(false)});
    window.addEventListener("hashchange",()=>{if(location.hash!=="#live-map"&&$("#brt3dPanel")?.classList.contains("is-fullscreen"))setFullscreen(false)});
    setInterval(()=>{if($("#gpsTrainSelect")?.value)refresh()},30000);
    const select=$("#gpsTrainSelect");
    if(select&&typeof MutationObserver!=="undefined")new MutationObserver(()=>{if(select.value){const chosen=getSelected();if(chosen)showTrainRoute(chosen);refresh()}}).observe(select,{childList:true});
    ["#fromStation","#toStation","#boardStation"].forEach(selector=>{const node=$(selector);if(node?.value)selectStationOnMap(node.value)});
    setTimeout(refresh,1800);
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",start,{once:true});else start();
})();