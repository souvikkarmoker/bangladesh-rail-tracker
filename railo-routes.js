/* Bangladesh Rail Tracker — verified route snapshot adapter.
 * Source dataset: https://github.com/aashfaak/Railo
 * Only records explicitly marked as verified Bangladesh Railway E-Ticketing
 * Train Details are included. This is a dated partial snapshot, not live data.
 */
(()=> {
  const DATA_URL="/data/verified-routes.json";
  let snapshot=null;
  const clean=value=>String(value??"").trim();
  const norm=value=>clean(value).toLocaleLowerCase("en").replace(/\s+/g," ");
  const ready=fetch(DATA_URL,{headers:{Accept:"application/json"}})
    .then(response=>{if(!response.ok)throw new Error("Route snapshot HTTP "+response.status);return response.json();})
    .then(data=>{
      if(!Array.isArray(data.routes)||!Array.isArray(data.stations))throw new Error("Invalid verified route snapshot");
      snapshot=data;return data;
    })
    .catch(error=>{console.warn("Verified route snapshot unavailable:",error);return null;});
  function station(id){return snapshot?.stations.find(item=>item.id===id)||null;}
  function enName(item,fallback=""){const value=clean(item?.name?.en)||clean(item?.id)||clean(fallback);return value.replace(/-/g," ").replace(/\b\w/g,char=>char.toUpperCase());}
  function bnName(item,fallback=""){return clean(item?.name?.bn)||enName(item,fallback);}
  function stationItems(){
    return (snapshot?.stations||[]).map(item=>({name:bnName(item),english:enName(item)}));
  }
  function stationDirectory(){
    return (snapshot?.stations||[]).map(item=>({
      id:item.id,
      nameBn:bnName(item),
      name:enName(item),
      searchNames:item.searchNames||[],
      source:item.source||"Railo combined station catalogue",
      verified:item.verified===true,
      lastVerified:item.lastVerified||null
    }));
  }
  function resolveStationId(value){
    const q=norm(value);
    if(!q)return null;
    const found=(snapshot?.stations||[]).find(item=>{
      const aliases=[item.name?.en,item.name?.bn,...(item.searchNames||[])].filter(Boolean);
      return aliases.some(alias=>norm(alias)===q);
    });
    return found?.id||null;
  }
  function stopView(stop){
    const item=station(stop.stationId);
    return {stationId:stop.stationId,nameBn:bnName(item,stop.stationId),name:enName(item,stop.stationId),arrival:stop.arrival,departure:stop.departure,haltVerified:stop.haltVerified===true};
  }
  function cardRoute(route,stops){
    const first=stops[0],last=stops[stops.length-1];
    const a=station(first.stationId),b=station(last.stationId);
    return {
      trainNameBn:clean(route.trainName?.bn)||clean(route.trainName?.en),
      trainName:clean(route.trainName?.en),
      trainNumber:clean(route.trainNumber),
      origin:{nameBn:bnName(a,first.stationId),name:enName(a,first.stationId)},
      destination:{nameBn:bnName(b,last.stationId),name:enName(b,last.stationId)},
      daysOff:route.weeklyOffDay&&route.weeklyOffDay!=="No"?[route.weeklyOffDay]:[],
      weeklyOffDay:route.weeklyOffDay||null,
      trainType:clean(route.trainType)||"সরকারি ই-টিকিট রুট স্ন্যাপশট",
      routeStops:stops.map(stopView),
      routeCompleteness:route.completeness||"full",
      routeSnapshotDate:route.checkedOn||route.serviceDate||route.validFrom,
      routeSourceUrl:route.sourceUrl,
      routeSourceLabel:route.sourceType==="official-ministry-press-release"?"রেলপথ মন্ত্রণালয়ের সরকারি ঘোষণা":route.sourceType==="third-party-schedule-crosscheck"?"তৃতীয় পক্ষের প্রকাশিত সময়সূচি · অফিসিয়ালভাবে পুনরায় যাচাই করুন":"Bangladesh Railway E-Ticketing Train Details · Railo-তে সংরক্ষিত যাচাইকৃত ট্রান্সক্রিপশন"
    };
  }
  function findRoutes(from,to,date){
    const fromId=resolveStationId(from),toId=resolveStationId(to);
    if(!fromId||!toId||!snapshot)return [];
    const day=date?new Date(date+"T12:00:00").toLocaleDateString("en-US",{weekday:"long"}):"";
    const matches=[];
    for(const route of snapshot.routes){
      if(route.completeness==="partial")continue;
      // A dated snapshot must not be presented as valid for a different journey date.
      if(date && route.validFrom && date<route.validFrom)continue;
      if(date && route.serviceDate && route.serviceDate!==date)continue;
      if(route.weeklyOffDay&&route.weeklyOffDay!=="No"&&route.weeklyOffDay===day)continue;
      const start=route.stops.findIndex(stop=>stop.stationId===fromId&&stop.haltVerified===true);
      const end=route.stops.findIndex((stop,index)=>index>start&&stop.stationId===toId&&stop.haltVerified===true);
      if(start>=0&&end>start)matches.push(cardRoute(route,route.stops.slice(start,end+1)));
    }
    return matches;
  }
  function atStation(value){
    const id=resolveStationId(value);
    if(!id||!snapshot)return [];
    return snapshot.routes.filter(route=>route.stops.some(stop=>stop.stationId===id&&stop.haltVerified===true))
      .map(route=>cardRoute(route,route.stops));
  }
  function lookup(query){
    const q=norm(query);
    if(!q||!snapshot)return [];
    return snapshot.routes.filter(route=>{
      const names=[route.trainName?.en,route.trainName?.bn,route.trainNumber,...route.stops.flatMap(stop=>{
        const item=station(stop.stationId);return [item?.name?.en,item?.name?.bn,...(item?.searchNames||[])];
      })].filter(Boolean);
      return names.some(name=>norm(name).includes(q));
    }).map(route=>cardRoute(route,route.stops));
  }
  window.BRT_RAILO={ready,stationItems,stationDirectory,findRoutes,atStation,lookup,getSnapshotInfo:()=>snapshot?{routeCount:snapshot.routes.length,stationCount:snapshot.stations.length,sourceDataChecked:snapshot.sourceDataChecked}:null};
})();
