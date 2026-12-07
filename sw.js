/* Offline shell, same-origin only. User data remains in localStorage. */
"use strict";
const RELEASE="1.0.0-rc.1";
const ROOT=new URL(self.registration.scope);
const PREFIX="tsukumogami:"+ROOT.pathname+":";
const SHELL=PREFIX+"shell:"+RELEASE;
const ART=PREFIX+"art:"+RELEASE;
const abs=p=>new URL(p,ROOT).href;
const CORE=["index.html","manifest.webmanifest","assets/icon.svg","assets/manifest.json"];
const isArt=p=>typeof p==="string"&&/^assets\/(?:title|museum|festival|map(?:-[a-z]+)?|(?:room|yokai|restored|tool|rare-yokai)-[a-z0-9-]+)\.webp$/.test(p);
const safeResponse=(r,type)=>r&&r.ok&&(!type||(r.headers.get("content-type")||"").toLowerCase().includes(type));
async function requestFresh(url){return fetch(url,{cache:"no-cache",credentials:"same-origin"})}
async function preload(){
 const shell=await caches.open(SHELL);
 for(const path of CORE){const r=await requestFresh(abs(path));if(!safeResponse(r))throw new Error("shell "+path);await shell.put(abs(path),r)}
 // Icons are optional until their PNG files are registered.
 for(const p of ["assets/icon-192.png","assets/icon-512.png"]){try{const r=await requestFresh(abs(p));if(safeResponse(r,"image/"))await shell.put(abs(p),r)}catch{}}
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
  e.respondWith((async()=>{const cache=await caches.open(ART);const old=await cache.match(abs(path));if(old)return old;return networkFirst(req,cache,abs(path),"image/")})());return;
 }
});
async function prepareOffline(){
 const shell=await caches.open(SHELL),art=await caches.open(ART);let m;
 try{const r=await requestFresh(abs("assets/manifest.json"));if(!safeResponse(r,"json"))throw Error();m=await r.clone().json();if(m.version!==1||!Array.isArray(m.assets))throw Error();await shell.put(abs("assets/manifest.json"),r)}catch{const r=await shell.match(abs("assets/manifest.json"));if(r)try{m=await r.json()}catch{}}
 if(!m||m.version!==1||!Array.isArray(m.assets))return {ok:false,cached:0,total:0};
 const paths=[...new Set(m.assets.filter(isArt))].slice(0,256);let cached=0;
 for(const p of paths){try{const r=await requestFresh(abs(p));if(!safeResponse(r,"image/"))throw Error();await art.put(abs(p),r);cached++}catch{if(await art.match(abs(p)))cached++}}
 return {ok:cached===paths.length,cached,total:paths.length};
}
self.addEventListener("message",e=>{
 const port=e.ports&&e.ports[0];if(!port)return;
 if(e.data?.type==="STATUS")e.waitUntil((async()=>{const c=await caches.open(SHELL);const ok=(await Promise.all(CORE.map(p=>c.match(abs(p))))).every(Boolean);port.postMessage({ok,release:RELEASE})})());
 if(e.data?.type==="PREPARE_OFFLINE")e.waitUntil(prepareOffline().then(r=>port.postMessage(r)).catch(()=>port.postMessage({ok:false,cached:0,total:0})));
 if(e.data?.type==="ACTIVATE_UPDATE")e.waitUntil(self.skipWaiting());
});
