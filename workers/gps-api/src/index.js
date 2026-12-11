import { isPlausibleMovement } from "./geo-validation.mjs";
const ORIGIN = "https://bangladesh-rail-tracker.pages.dev";
const cors = {"Access-Control-Allow-Origin":ORIGIN,"Access-Control-Allow-Methods":"GET, POST, OPTIONS","Access-Control-Allow-Headers":"Content-Type","Cache-Control":"no-store","Vary":"Origin"};
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{"Content-Type":"application/json; charset=utf-8",...cors}});
async function hash(value){const digest=await crypto.subtle.digest("SHA-256",new TextEncoder().encode(value));return [...new Uint8Array(digest)].map(x=>x.toString(16).padStart(2,"0")).join("");}
const validKey=value=>/^[a-z0-9_-]{1,80}$/.test(value);
const validSession=value=>typeof value==="string"&&/^[0-9a-f-]{36}$/i.test(value);
async function cleanup(env){
 const cutoff=new Date(Date.now()-86400000).toISOString();
 await env.DB.prepare("DELETE FROM location_reports WHERE reported_at < ?").bind(cutoff).run();
 await env.DB.prepare("DELETE FROM location_sessions WHERE started_at < ? AND (ended_at IS NOT NULL OR last_seen_at < ?)").bind(cutoff,cutoff).run();
}
export default {async fetch(request,env){
 const url=new URL(request.url),origin=request.headers.get("Origin");
 if(request.method==="OPTIONS")return new Response(null,{status:204,headers:{...cors,"Access-Control-Max-Age":"86400"}});
 if(origin&&origin!==ORIGIN)return json({error:"Origin not allowed"},403);
 if(url.pathname==="/health"&&request.method==="GET")return json({ok:true,service:"Bangladesh Rail Tracker Community GPS + Schedule Proxy",mode:"public-schedule-proxy-and-session-based-community-reports"});
 if(url.pathname==="/api/schedules"&&request.method==="GET"){
  try{
   const upstream=await fetch("https://app.rail.bd/api/public/schedules",{headers:{Accept:"application/json","User-Agent":"BangladeshRailTracker/1.0"},cf:{cacheTtl:300,cacheEverything:true}});
   if(!upstream.ok)return json({error:"Public schedule source unavailable",upstream_status:upstream.status},502);
   const payload=await upstream.json();
   if(!Array.isArray(payload.trains))return json({error:"Invalid schedule data from source"},502);
   return json({source:"rail.bd",generatedAt:payload.generatedAt||null,trains:payload.trains});
  }catch{return json({error:"Could not retrieve public schedule source"},502)}
 }
 if(url.pathname==="/api/session/start"&&request.method==="POST"){
  if(origin!==ORIGIN)return json({error:"Use the official tracker website to start sharing."},403);
  let body;try{body=await request.json()}catch{return json({error:"Invalid JSON"},400)}
  if(body.consent!==true)return json({error:"Explicit location-sharing consent is required."},400);
  const key=String(body.train_key||"").trim().toLowerCase(),label=String(body.train_label||"").trim().slice(0,100);
  if(!validKey(key)||!label)return json({error:"Valid train information is required."},400);
  const sessionId=crypto.randomUUID(),now=new Date().toISOString();
  await env.DB.prepare("INSERT INTO location_sessions(session_id,train_key,train_label,started_at,last_seen_at,ended_at) VALUES(?,?,?,?,?,NULL)").bind(sessionId,key,label,now,now).run();
  return json({ok:true,session_id:sessionId,started_at:now,message:"Location-sharing session started."},201);
 }
 if(url.pathname==="/api/session/end"&&request.method==="POST"){
  if(origin!==ORIGIN)return json({error:"Use the official tracker website to end sharing."},403);
  let body;try{body=await request.json()}catch{return json({error:"Invalid JSON"},400)}
  if(body.consent!==true||!validSession(body.session_id))return json({error:"Valid session and consent are required."},400);
  const now=new Date().toISOString();
  const result=await env.DB.prepare("UPDATE location_sessions SET ended_at=? WHERE session_id=? AND ended_at IS NULL").bind(now,body.session_id).run();
  return json({ok:true,ended:true,changed:result.meta?.changes||0,ended_at:now});
 }
 if(url.pathname==="/api/latest"&&request.method==="GET"){
  const key=(url.searchParams.get("train")||"").trim().toLowerCase();
  if(!validKey(key))return json({error:"Valid train key required"},400);
  const cutoff=new Date(Date.now()-1800000).toISOString();
  const row=await env.DB.prepare("SELECT r.train_key,r.train_label,r.lat,r.lon,r.accuracy_m,r.reported_at FROM location_reports r INNER JOIN location_sessions s ON s.session_id=r.session_id WHERE r.train_key=? AND s.ended_at IS NULL AND r.reported_at>=? ORDER BY r.reported_at DESC LIMIT 1").bind(key,cutoff).first();
  if(!row)return json({available:false,source:"community",message:"No active-session community location report in the last 30 minutes."});
  const counts=await env.DB.prepare("SELECT COUNT(*) AS report_count,COUNT(DISTINCT r.reporter_hash) AS contributor_count FROM location_reports r INNER JOIN location_sessions s ON s.session_id=r.session_id WHERE r.train_key=? AND s.ended_at IS NULL AND r.reported_at>=?").bind(key,cutoff).first();
  const age=Math.max(0,Date.now()-Date.parse(row.reported_at));
  return json({available:true,source:"community",verified:false,stale:false,age_ms:age,report_count:counts?.report_count||1,contributor_count:counts?.contributor_count||1,report:row});
 }
 if(url.pathname==="/api/report"&&request.method==="POST"){
  if(origin!==ORIGIN)return json({error:"A report must come from the official tracker website."},403);
  let body;try{body=await request.json()}catch{return json({error:"Invalid JSON"},400)}
  if(body.consent!==true||!validSession(body.session_id))return json({error:"An active consented sharing session is required."},400);
  const key=String(body.train_key||"").trim().toLowerCase(),label=String(body.train_label||"").trim().slice(0,100);
  const lat=Number(body.lat),lon=Number(body.lon),accuracy=Number(body.accuracy_m);
  if(!validKey(key)||!label||!Number.isFinite(lat)||!Number.isFinite(lon)||lat<20.5||lat>26.7||lon<88||lon>92.7||!Number.isFinite(accuracy)||accuracy<0||accuracy>1000)return json({error:"Invalid train or location data."},400);
  const session=await env.DB.prepare("SELECT session_id,train_key,train_label,last_seen_at,ended_at FROM location_sessions WHERE session_id=?").bind(body.session_id).first();
  if(!session||session.ended_at||session.train_key!==key)return json({error:"Sharing session is invalid, ended, or belongs to another train."},403);
  const previous=await env.DB.prepare("SELECT lat,lon,accuracy_m,reported_at FROM location_reports WHERE session_id=? ORDER BY reported_at DESC LIMIT 1").bind(body.session_id).first();
  if(previous&&Date.now()-Date.parse(previous.reported_at)<60000)return json({error:"এই সেশনে ১ মিনিটে একটি রিপোর্ট পাঠানো যাবে।"},429);
  if(previous){
   const movement=isPlausibleMovement(
    {lat:previous.lat,lon:previous.lon,accuracy_m:previous.accuracy_m},
    {lat,lon,accuracy_m:accuracy},
    Date.now()-Date.parse(previous.reported_at)
   );
   if(!movement.plausible)return json({error:"লোকেশনটি আগের GPS রিপোর্টের তুলনায় অস্বাভাবিক দ্রুত সরেছে। GPS সিগন্যাল যাচাই করে আবার চেষ্টা করুন।",code:"IMPLAUSIBLE_MOVEMENT",movement},422);
  }
  const reporter=await hash(request.headers.get("CF-Connecting-IP")||"unknown"),reportedAt=new Date().toISOString();
  await env.DB.prepare("INSERT INTO location_reports(train_key,train_label,lat,lon,accuracy_m,reported_at,reporter_hash,session_id) VALUES(?,?,?,?,?,?,?,?)").bind(key,label,lat,lon,accuracy,reportedAt,reporter,body.session_id).run();
  await env.DB.prepare("UPDATE location_sessions SET last_seen_at=? WHERE session_id=? AND ended_at IS NULL").bind(reportedAt,body.session_id).run();
  await cleanup(env);
  return json({ok:true,source:"community",verified:false,reported_at:reportedAt,message:"Community location report received."},201);
 }
 if(url.pathname==="/api/reviews"&&request.method==="GET"){
  const train=(url.searchParams.get("train")||"").trim().slice(0,100);
  const rows=await env.DB.prepare("SELECT id,rating,review_text,train_label,journey_route,created_at FROM journey_reviews WHERE status='approved' AND (?='' OR train_label=?) ORDER BY created_at DESC LIMIT 50").bind(train,train).all();
  const stats=await env.DB.prepare("SELECT COUNT(*) AS review_count,ROUND(AVG(rating),1) AS average_rating FROM journey_reviews WHERE status='approved' AND (?='' OR train_label=?)").bind(train,train).first();
  return json({reviews:rows.results||[],review_count:stats?.review_count||0,average_rating:stats?.average_rating||null,moderated:true});
 }
 if(url.pathname==="/api/reviews"&&request.method==="POST"){
  if(origin!==ORIGIN)return json({error:"রিভিউ জমা দিতে মূল ওয়েবসাইট ব্যবহার করুন।"},403);
  let body;try{body=await request.json()}catch{return json({error:"Invalid JSON"},400)}
  const rating=Number(body.rating),review=String(body.review_text||"").trim(),train=String(body.train_label||"").trim().slice(0,100),route=String(body.journey_route||"").trim().slice(0,120);
  if(!Number.isInteger(rating)||rating<1||rating>5)return json({error:"১ থেকে ৫ স্টার নির্বাচন করুন।"},400);
  if(review.length<15||review.length>800)return json({error:"রিভিউ ১৫ থেকে ৮০০ অক্ষরের মধ্যে লিখুন।"},400);
  if(/https?:\/\/|www\.|[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}|(?:\+?88)?01[3-9]\d{8}/i.test(review))return json({error:"রিভিউতে ফোন নম্বর, ইমেইল বা লিংক দেবেন না।"},400);
  const reviewer=await hash(request.headers.get("CF-Connecting-IP")||"unknown");
  const recent=await env.DB.prepare("SELECT created_at FROM journey_reviews WHERE reviewer_hash=? ORDER BY created_at DESC LIMIT 1").bind(reviewer).first();
  if(recent&&Date.now()-Date.parse(recent.created_at)<600000)return json({error:"একটি নেটওয়ার্ক থেকে ১০ মিনিটে একটি রিভিউ জমা দেওয়া যাবে।"},429);
  const createdAt=new Date().toISOString();
  await env.DB.prepare("INSERT INTO journey_reviews(rating,review_text,train_label,journey_route,created_at,status,reviewer_hash) VALUES(?,?,?,?,?,'pending',?)").bind(rating,review,train||null,route||null,createdAt,reviewer).run();
  return json({ok:true,status:"pending",message:"রিভিউ জমা হয়েছে। যাচাইয়ের পর প্রকাশ করা হবে।"},201);
 }
 return json({error:"Not found"},404);
}};
