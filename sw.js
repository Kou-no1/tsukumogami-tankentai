/* Offline shell, same-origin only. User data remains in localStorage. */
"use strict";
const RELEASE="1.0.0-rc.123";
const ROOT=new URL(self.registration.scope);
const PREFIX="tsukumogami:"+ROOT.pathname+":";
const SHELL=PREFIX+"shell:"+RELEASE;
const ART=PREFIX+"art:"+RELEASE;
const abs=p=>new URL(p,ROOT).href;
const CORE=["index.html","worksheet.html","practice.html","observe.html","hands-on.html","learn.html","missions.html","missions.js","missions.css","docs/lesson-pack-sample.html","learning-path.js","learning-path.css","manifest.webmanifest","assets/icon.svg","assets/icon-192.png","assets/icon-512.png","assets/manifest.json"];
// Git blob revisions of the exact release files. Refresh after editing any CORE file.
const CORE_REVISIONS=Object.freeze({"index.html":"503fcfafb43eb527cfb59ba8cad72af1f9bafda2","worksheet.html":"958e1ed48304b03080ebd7c4881d6889ca79ad26","practice.html":"9b63b9f04282bc3cbd3aa5ac3be8129dfd02c675","observe.html":"a4b1aa970bee7f5908923a5211e438406d250239","hands-on.html":"40baf60cec1d9c9f3ebeb3d14297e64a7e12237f","learn.html":"6e10ec578e5d9fcbfafd11cf21d480c2763213c1","missions.html":"47b976792e2edd32a9113b3a0c055c8bfa228853","missions.js":"baa4eef00bc324a83d40444c603275aa6e4ffab9","missions.css":"6bc7df522f99b0bd515d8bbdc72245288a5f2efa","docs/lesson-pack-sample.html":"21b53674b63b927e23a84c436022c4b956c1da2c","learning-path.js":"2e1dcc4fdf34e7083996effe83af7a2f8a947158","learning-path.css":"263c302b2c700d4e30fb9f3f183f77e88c342807","manifest.webmanifest":"2457ef4913ac8778da4dbc3ead440216b151ca7a","assets/icon.svg":"932d64aa0555a72cb171227643365f11f407df68","assets/icon-192.png":"6b7e9f77e7471c8abf2f75e3f4741e20fd71ad6b","assets/icon-512.png":"3ed32a0d62d2a20264753a568bef00694b0aca08","assets/manifest.json":"2fad72e1d09b7a0f7159fd2c96aa87e705ec69e4"});
const coreType=p=>p.endsWith(".html")?"text/html":p.endsWith(".css")?"text/css":p.endsWith(".js")?"javascript":p.endsWith(".json")||p.endsWith(".webmanifest")?"json":p.endsWith(".svg")||p.endsWith(".png")?"image/":null;
const isArt=p=>typeof p==="string"&&/^assets\/(?:title|museum|festival|map(?:-[a-z]+)?|(?:room|yokai|restored|tool|rare-yokai|modern)-[a-z0-9-]+)\.webp$/.test(p);
const safeResponse=(r,type)=>r&&r.ok&&(!type||(r.headers.get("content-type")||"").toLowerCase().includes(type));
// Refuse partially deployed or corrupted shell files before activation.
async function preload(){
 const shell=await caches.open(SHELL);
 for(const path of CORE){const r=await timedFetch(path);if(!(await matchesCore(r,path)))throw Error("shell revision "+path);await shell.put(abs(path),r)}
}
// Git blob identity is used for both shell and artwork; it is a content check, not an authenticity signature.
async function matchesBlob(response,revision,type,webp=false){
 if(!safeResponse(response,type)||typeof revision!=="string"||! /^[0-9a-f]{40}$/.test(revision)||!self.crypto?.subtle)return false;
 try{
  const data=new Uint8Array(await response.clone().arrayBuffer());
  if(!data.length||data.length>8*1024*1024)return false;
  if(webp&&(data.length<12||String.fromCharCode(...data.subarray(0,4))!=="RIFF"||String.fromCharCode(...data.subarray(8,12))!=="WEBP"))return false;
  const header=new TextEncoder().encode("blob "+data.length+"\0");
  const bytes=new Uint8Array(header.length+data.length);bytes.set(header);bytes.set(data,header.length);
  const digest=await self.crypto.subtle.digest("SHA-1",bytes);
  const actual=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,"0")).join("");
  return actual===revision;
 }catch{return false}
}
const matchesRevision=(response,revision)=>matchesBlob(response,revision,"image/webp",true);
const matchesCore=(response,path)=>Object.prototype.hasOwnProperty.call(CORE_REVISIONS,path)?matchesBlob(response,CORE_REVISIONS[path],coreType(path)):Promise.resolve(false);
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
self.addEventListener("install",e=>e.waitUntil((async()=>{
 // Keep the current release intact. A failed installation leaves no partial candidate shell.
 // A release identifier must be unique for each published set of core files.
 try{await preload()}catch(error){try{await caches.delete(SHELL)}catch{}throw error}
 try{await migrateArt()}catch{/* A valid game shell can still install if artwork migration fails. */}
})()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys()){if(k.startsWith(PREFIX)&&k!==SHELL&&k!==ART)await caches.delete(k)}await self.clients.claim()})()));
async function coreCached(req,path){
 try{
  const cache=await caches.open(SHELL),key=abs(path),old=await cache.match(key);
  if(await matchesCore(old,path))return old;
  const r=await timedFetch(path);
  if(!(await matchesCore(r,path)))throw Error("shell revision "+path);
  try{await cache.put(key,r.clone())}catch{}
  return r;
 }catch{
  // Do not serve a mismatched HTML or script from a different release.
  return new Response("教材の版が一致しないか、通信できません。通信が戻ったら再読み込みしてください。",{status:503,headers:{"content-type":"text/plain; charset=utf-8"}});
 }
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
async function cachedManifest(shell){try{const r=await shell.match(abs("assets/manifest.json"));return await matchesCore(r,"assets/manifest.json")?await r.json():null}catch{return null}}
async function shellStatus(shell){
 const present=await Promise.all(CORE.map(async p=>matchesCore(await shell.match(abs(p)),p)));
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
 if(!artPaths(m))try{const r=await timedFetch("assets/manifest.json");if(!(await matchesCore(r,"assets/manifest.json")))throw Error();m=await r.clone().json();if(!artPaths(m))throw Error();await shell.put(abs("assets/manifest.json"),r)}catch{m=null}
 const paths=artPaths(m);if(!paths)return {ok:false,shellReady:false,cached:0,total:0,reused:0,downloaded:0};
 // Recover missing core files independently. Keep the validated manifest and any usable saved file.
 for(const p of CORE){
  if(p==="assets/manifest.json")continue;
  try{if(!(await matchesCore(await shell.match(abs(p)),p))){const r=await timedFetch(p);if(!(await matchesCore(r,p)))throw Error("core revision");await shell.put(abs(p),r)}}catch{/* shellStatus will report the incomplete shell. */}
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
