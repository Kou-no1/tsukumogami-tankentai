/* Offline shell, same-origin only. User data remains in localStorage. */
"use strict";
const RELEASE="1.0.0-rc.22";
const ROOT=new URL(self.registration.scope);
const PREFIX="tsukumogami:"+ROOT.pathname+":";
const SHELL=PREFIX+"shell:"+RELEASE;
const ART=PREFIX+"art:"+RELEASE;
const abs=p=>new URL(p,ROOT).href;
const CORE=["index.html","manifest.webmanifest","assets/icon.svg","assets/icon-192.png","assets/icon-512.png","assets/manifest.json"];
const coreType=p=>p==="index.html"?"text/html":p.endsWith(".json")||p.endsWith(".webmanifest")?"json":p.endsWith(".svg")||p.endsWith(".png")?"image/":null;
const isArt=p=>typeof p==="string"&&/^assets\/(?:title|museum|festival|map(?:-[a-z]+)?|(?:room|yokai|restored|tool|rare-yokai)-[a-z0-9-]+)\.webp$/.test(p);
const safeResponse=(r,type)=>r&&r.ok&&(!type||(r.headers.get("content-type")||"").toLowerCase().includes(type));
async function requestFresh(url){return fetch(url,{cache:"no-cache",credentials:"same-origin"})}
async function preload(){
 const shell=await caches.open(SHELL);
 for(const path of CORE){const r=await requestFresh(abs(path));if(!safeResponse(r,coreType(path)))throw new Error("shell "+path);await shell.put(abs(path),r)}
}
self.addEventListener("install",e=>e.waitUntil(preload()));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys()){if(k.startsWith(PREFIX)&&k!==SHELL&&k!==ART)await caches.delete(k)}await self.clients.claim()})()));
async function networkFirst(req,cache,key,type){
 try{const r=await fetch(req);if(safeResponse(r,type)){try{await cache.put(key,r.clone())}catch{}return r}const old=await cache.match(key);return old||r}catch(e){const old=await cache.match(key);if(old)return old;return new Response("オフラインのため読み込めません。",{status:503,headers:{"content-type":"text/plain; charset=utf-8"}})}
}
self.addEventListener("fetch",e=>{
 const req=e.request,url=new URL(req.url);
 if(req.method!=="GET"||url.origin!==ROOT.origin||!url.pathname.startsWith(ROOT.pathname))return;
 const path=url.pathname.slice(ROOT.pathname.length);
 if(req.mode==="navigate"){
  if(path!==""&&path!=="index.html")return;
  e.respondWith((async()=>networkFirst(req,await caches.open(SHELL),abs("index.html"),"text/html"))());return;
 }
 if(CORE.includes(path)||/^assets\/icon-(?:192|512)\.png$/.test(path)){
  e.respondWith((async()=>networkFirst(req,await caches.open(SHELL),abs(path),path==="assets/manifest.json"?"json":null))());return;
 }
 if(isArt(path)){
  e.respondWith((async()=>{const cache=await caches.open(ART);const old=await cache.match(abs(path));if(safeResponse(old,"image/webp"))return old;return networkFirst(req,cache,abs(path),"image/webp")})());return;
 }
});
const artPaths=m=>m?.version===1&&Array.isArray(m.assets)?[...new Set(m.assets.filter(isArt))].slice(0,256):null;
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
 const shellReady=await shellStatus(shell),paths=artPaths(await cachedManifest(shell))||[];
 const found=await Promise.all(paths.map(async p=>safeResponse(await art.match(abs(p)),"image/webp")));
 const cached=found.filter(Boolean).length;
 return {ok:shellReady&&cached===paths.length,shellReady,release:RELEASE,cached,total:paths.length};
}
async function prepareOffline(report=()=>{}){
 const shell=await caches.open(SHELL),art=await caches.open(ART);let m;
 try{const r=await timedFetch("assets/manifest.json");if(!safeResponse(r,"json"))throw Error();m=await r.clone().json();if(!artPaths(m))throw Error();await shell.put(abs("assets/manifest.json"),r)}catch{m=await cachedManifest(shell)}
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
    if(safeResponse(old,"image/webp")){reused++;cached++}
    else{const r=await timedFetch(p);if(!safeResponse(r,"image/webp"))throw Error("image");await art.put(abs(p),r);downloaded++;cached++}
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
