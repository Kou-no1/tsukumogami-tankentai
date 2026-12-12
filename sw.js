/* Offline shell, same-origin only. User data remains in localStorage. */
"use strict";
const RELEASE="1.0.0-rc.114";
const ROOT=new URL(self.registration.scope);
const PREFIX="tsukumogami:"+ROOT.pathname+":";
const SHELL=PREFIX+"shell:"+RELEASE;
const ART=PREFIX+"art:"+RELEASE;
const abs=p=>new URL(p,ROOT).href;
const CORE=["index.html","worksheet.html","practice.html","observe.html","hands-on.html","learn.html","missions.html","missions.js","missions.css","docs/lesson-pack-sample.html","learning-path.js","learning-path.css","manifest.webmanifest","assets/icon.svg","assets/icon-192.png","assets/icon-512.png","assets/manifest.json"];
const coreType=p=>p.endsWith(".html")?"text/html":p.endsWith(".css")?"text/css":p.endsWith(".js")?"javascript":p.endsWith(".json")||p.endsWith(".webmanifest")?"json":p.endsWith(".svg")||p.endsWith(".png")?"image/":null;
const isArt=p=>typeof p==="string"&&/^assets\/(?:title|museum|festival|map(?:-[a-z]+)?|(?:room|yokai|restored|tool|rare-yokai|modern)-[a-z0-9-]+)\.webp$/.test(p);
const safeResponse=(r,type)=>r&&r.ok&&(!type||(r.headers.get("content-type")||"").toLowerCase().includes(type));
async function requestFresh(url){return fetch(url,{cache:"no-cache",credentials:"same-origin"})}
async function preload(){
 const shell=await caches.open(SHELL);
 for(const path of CORE){const r=await requestFresh(abs(path));if(!safeResponse(r,coreType(path)))throw new Error("shell "+path);await shell.put(abs(path),r)}
}
// Cache migration uses Git's blob content identity, not the filename alone.
async function matchesRevision(response,revision){
 if(!safeResponse(response,"image/webp")||typeof revision!=="string"||! /^[0-9a-f]{40}$/.test(revision)||!self.crypto?.subtle)return false;
 try{
  const data=new Uint8Array(await response.clone().arrayBuffer());
  if(data.length<12||data.length>8*1024*1024||String.fromCharCode(...data.subarray(0,4))!=="RIFF"||String.fromCharCode(...data.subarray(8,12))!=="WEBP")return false;
  const header=new TextEncoder().encode("blob "+data.length+"\0");
  const bytes=new Uint8Array(header.length+data.length);bytes.set(header);bytes.set(data,header.length);
  const digest=await self.crypto.subtle.digest("SHA-1",bytes);
  const actual=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,"0")).join("");
  return actual===revision;
 }catch{return false}
}
async function migrateArt(){
 const shell=await caches.open(SHELL),manifest=await cachedManifest(shell),paths=artPaths(manifest);
 if(!paths||!manifest.revisions||typeof manifest.revisions!=="object")return;
 const oldKeys=(await caches.keys()).filter(k=>k.startsWith(PREFIX+"art:")&&k!==ART).reverse().slice(0,4);
 if(!oldKeys.length)return;
 const previous=await Promise.all(oldKeys.map(k=>caches.open(k))),art=await caches.open(ART);
 let next=0;
 async function copyWorker(){
  while(next<paths.length){
   const p=paths[next++],key=abs(p),revision=manifest.revisions[p];
   try{
    if(await matchesRevision(await art.match(key),revision))continue;
    for(const cache of previous){
     const candidate=await cache.match(key);
     if(await matchesRevision(candidate,revision)){await art.put(key,candidate);break}
    }
   }catch{/* Missing, mismatched or quota-limited images are prepared normally. */}
  }
 }
 await Promise.all(Array.from({length:Math.min(4,paths.length)},()=>copyWorker()));
}
self.addEventListener("install",e=>e.waitUntil((async()=>{await preload();try{await migrateArt()}catch{/* A valid game shell can still install if artwork migration fails. */}})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys()){if(k.startsWith(PREFIX)&&k!==SHELL&&k!==ART)await caches.delete(k)}await self.clients.claim()})()));
async function coreCached(req,path){
 const cache=await caches.open(SHELL),key=abs(path),type=coreType(path);
 const old=await cache.match(key);
 if(safeResponse(old,type))return old;
 return networkFirst(req,cache,key,type);
}
async function networkFirst(req,cache,key,type){
 try{const r=await fetch(req);if(safeResponse(r,type)){try{await cache.put(key,r.clone())}catch{}return r}const old=await cache.match(key);return old||r}catch(e){const old=await cache.match(key);if(old)return old;return new Response("オフラインのため読み込めません。",{status:503,headers:{"content-type":"text/plain; charset=utf-8"}})}
}
self.addEventListener("fetch",e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 const path=url.pathname.slice(ROOT.pathname.length);
 if(req.mode==="navigate"){
  if(path!==""&&(!CORE.includes(path)||!path.endsWith(".html")))return;
  e.respondWith(coreCached(req,path||"index.html"));return;
 }
 if(CORE.includes(path)||/^assets\/icon-(?:192|512)\.png$/.test(path)){
  e.respondWith(coreCached(req,path));return;
 }
 if(isArt(path)){
  e.respondWith((async()=>{
   try{
    const cache=await caches.open(ART),key=abs(path),m=await cachedManifest(await caches.open(SHELL));
    // A cached image is not trustworthy just because its name and MIME are correct.
    if(!artPaths(m)||!Object.prototype.hasOwnProperty.call(m.revisions,path))throw Error("unregistered image");
    const revision=m.revisions[path],old=await cache.match(key);
    if(await matchesRevision(old,revision))return old;
    const r=await timedFetch(path);if(!(await matchesRevision(r,revision)))throw Error("image revision");
    try{await cache.put(key,r.clone())}catch{}return r;
   }catch{return new Response("画像を読み込めません。",{status:503,headers:{"content-type":"text/plain; charset=utf-8"}})}
  })());return;
 }
});
// A truncated or malformed catalogue must not count as a complete offline preparation.
const EXPECTED_ART_COUNT=136;
const artPaths=m=>{
 if(m?.version!==1||!Array.isArray(m.assets)||m.assets.length!==EXPECTED_ART_COUNT||!m.revisions||typeof m.revisions!=="object"||Array.isArray(m.revisions))return null;
 if(new Set(m.assets).size!==m.assets.length||Object.keys(m.revisions).length!==m.assets.length)return null;
 if(!m.assets.every(p=>isArt(p)&&Object.prototype.hasOwnProperty.call(m.revisions,p)&&typeof m.revisions[p]==="string"&&/^[0-9a-f]{40}$/.test(m.revisions[p])))return null;
 return m.assets;
};
async function timedFetch(path){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),15000);
 try{return await fetch(abs(path),{cache:"no-store",credentials:"same-origin",signal:controller.signal})}finally{clearTimeout(timer)}
}
async function cachedManifest(shell){try{const r=await shell.match(abs("assets/manifest.json"));return safeResponse(r,"json")?await r.json():null}catch{return null}}
async function shellStatus(shell){
 const present=await Promise.all(CORE.map(async p=>safeResponse(await shell.match(abs(p)),coreType(p))));
 return present.every(Boolean)&&artPaths(await cachedManifest(shell))!==null;
}
async function offlineStatus(){
 const shell=await caches.open(SHELL),art=await caches.open(ART);
 const shellReady=await shellStatus(shell),m=await cachedManifest(shell),paths=artPaths(m);
 if(!paths)return {ok:false,shellReady:false,release:RELEASE,cached:0,total:EXPECTED_ART_COUNT,invalid:0,missing:EXPECTED_ART_COUNT};
 // Bound simultaneous image reads/hashes so a classroom tablet does not read the whole pack into RAM.
 let next=0,cached=0,invalid=0,missing=0;
 async function verifyWorker(){while(next<paths.length){const p=paths[next++];try{const old=await art.match(abs(p));if(!old)missing++;else if(await matchesRevision(old,m.revisions[p]))cached++;else invalid++}catch{invalid++}}}
 await Promise.all(Array.from({length:Math.min(4,paths.length)},()=>verifyWorker()));
 return {ok:shellReady&&cached===paths.length,shellReady,release:RELEASE,cached,total:paths.length,invalid,missing};
}
async function prepareOffline(report=()=>{}){
 const shell=await caches.open(SHELL),art=await caches.open(ART);let m=await cachedManifest(shell);
 if(!artPaths(m))try{const r=await timedFetch("assets/manifest.json");if(!safeResponse(r,"json"))throw Error();m=await r.clone().json();if(!artPaths(m))throw Error();await shell.put(abs("assets/manifest.json"),r)}catch{m=null}
 const paths=artPaths(m);if(!paths)return {ok:false,shellReady:false,cached:0,total:0,reused:0,downloaded:0};
 // Recover missing core files independently. Keep the validated manifest and any usable saved file.
 for(const p of CORE){
  if(p==="assets/manifest.json")continue;
  try{if(!safeResponse(await shell.match(abs(p)),coreType(p))){const r=await timedFetch(p);if(!safeResponse(r,coreType(p)))throw Error("core");await shell.put(abs(p),r)}}catch{/* shellStatus will report the incomplete shell. */}
 }
 let next=0,checked=0,cached=0,reused=0,downloaded=0;
 const snapshot=()=>({kind:"progress",checked,cached,total:paths.length,reused,downloaded});
 report(snapshot());
 async function worker(){
  while(next<paths.length){
   const p=paths[next++];try{
    const old=await art.match(abs(p));
    if(await matchesRevision(old,m.revisions[p])){reused++;cached++}
    else{const r=await timedFetch(p);if(!(await matchesRevision(r,m.revisions[p])))throw Error("image");await art.put(abs(p),r);downloaded++;cached++}
   }catch{/* Retry only this missing image on the next preparation. */}
   checked++;report(snapshot());
  }
 }
 await Promise.all(Array.from({length:Math.min(4,paths.length)},()=>worker()));
 const shellReady=await shellStatus(shell);
 return {ok:shellReady&&cached===paths.length,shellReady,cached,total:paths.length,reused,downloaded};
}
let prepareJob=null;
function sharedPreparation(port){
 if(!prepareJob){
  const job={ports:new Set(),latest:null,promise:null};
  prepareJob=job;
  job.promise=prepareOffline(progress=>{job.latest=progress;for(const p of job.ports){try{p.postMessage(progress)}catch{}}}).finally(()=>{if(prepareJob===job)prepareJob=null});
 }
 const job=prepareJob;job.ports.add(port);
 if(job.latest)try{port.postMessage(job.latest)}catch{}
 return job.promise.finally(()=>job.ports.delete(port));
}
self.addEventListener("message",e=>{
 const port=e.ports&&e.ports[0];if(!port)return;
 if(e.data?.type==="STATUS")e.waitUntil(offlineStatus().then(r=>port.postMessage(r)).catch(()=>port.postMessage({ok:false,shellReady:false,release:RELEASE,cached:0,total:0})));
 if(e.data?.type==="PREPARE_OFFLINE")e.waitUntil(sharedPreparation(port).then(r=>port.postMessage(r)).catch(()=>port.postMessage({ok:false,shellReady:false,cached:0,total:0})));
 if(e.data?.type==="ACTIVATE_UPDATE")e.waitUntil(self.skipWaiting());
});
