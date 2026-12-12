"use strict";
// Read-only local release contract. Run before browser setup; also used after deployment.
const assert=require("node:assert/strict");
const fs=require("node:fs");
const path=require("node:path");
const {createHash}=require("node:crypto");
const {spawnSync}=require("node:child_process");
const rootDefault=path.resolve(__dirname,"..");
const mime={".html":"text/html",".js":"javascript",".css":"text/css",".json":"json",".webmanifest":"json",".svg":"image/svg+xml",".png":"image/png"};
const required=["index.html","worksheet.html","practice.html","observe.html","hands-on.html","learn.html","missions.html","missions.js","missions.css","learning-path.js","learning-path.css","docs/lesson-pack-sample.html","manifest.webmanifest","assets/icon.svg","assets/icon-192.png","assets/icon-512.png","assets/manifest.json"];
const digest=(algorithm,data)=>createHash(algorithm).update(data).digest("hex");
function safePath(p){return typeof p==="string"&&/^[a-z0-9][a-z0-9._/-]*$/i.test(p)&&!p.split("/").some(s=>!s||s==="."||s==="..")}
function readCoreContract(root=rootDefault){
 const sw=fs.readFileSync(path.join(root,"sw.js"),"utf8"),source=sw.match(/^const CORE=(\[[^\n]*\]);$/m),release=sw.match(/^const RELEASE="([^"]+)";$/m)?.[1];
 assert(source&&release,"worker must declare an explicit CORE array and RELEASE");
 assert(/^\d+\.\d+\.\d+(?:-rc\.\d+)?$/.test(release),"invalid worker release");
 const core=JSON.parse(source[1]);assert(Array.isArray(core)&&core.every(safePath),"unsafe core paths");assert.equal(new Set(core).size,core.length,"duplicate core path");
 for(const p of required)assert(core.includes(p),"missing offline core file: "+p);
 assert(!core.includes("sw.js"),"service worker itself is not a shell cache entry");
 const publicFiles=Object.fromEntries([...core,"sw.js"].map(p=>{const type=mime[path.extname(p)];assert(type,"unsupported core MIME: "+p);return [p,type]}));
 const revisions=JSON.parse(sw.match(/^const CORE_REVISIONS=Object\.freeze\((\{[^\n]*\})\);$/m)?.[1]||"null");
 assert(revisions&&Object.keys(revisions).length===core.length&&core.every(p=>/^[0-9a-f]{40}$/.test(revisions[p]||"")),"missing core revision table");
 return {release,core,publicFiles,revisions};
}
function validateLocalRelease(root=rootDefault){
 const contract=readCoreContract(root),{release,core,publicFiles,revisions}=contract;
 const read=p=>{assert(safePath(p),"unsafe path "+p);const file=path.join(root,p);assert(fs.statSync(file).isFile(),"not a file "+p);const data=fs.readFileSync(file);assert(data.length>0,"empty file "+p);return data};
 const html=read("index.html").toString("utf8");assert(html.includes("v"+release),"footer and worker release differ");
 const workshop=read("missions.js").toString("utf8");assert(workshop.includes('const WORKSHOP_RELEASE="'+release+'";'),"teacher offline screen and worker release differ");
 for(const p of core){const data=read(p);const hash=createHash("sha1").update("blob "+data.length+"\0").update(data).digest("hex");assert.equal(hash,revisions[p],"core revision "+p+" (refresh after editing)")}
 for(const p of Object.keys(publicFiles)){read(p);if(p.endsWith(".js")){const check=spawnSync(process.execPath,["--check",path.join(root,p)],{encoding:"utf8"});assert.equal(check.status,0,p+" syntax: "+check.stderr)}}
 const asset=JSON.parse(read("assets/manifest.json"));assert.equal(asset.version,1);assert.equal(asset.assets.length,136);
 const worker=read("sw.js").toString("utf8");assert(worker.includes("const EXPECTED_ART_COUNT="+asset.assets.length+";"),"worker artwork count differs from catalogue");assert.equal(new Set(asset.assets).size,asset.assets.length);assert.equal(Object.keys(asset.revisions).length,asset.assets.length);
 const assetSet=new Set(asset.assets);let bytes=0;
 for(const p of asset.assets){assert(/^assets\/[a-z0-9-]+\.webp$/.test(p),"artwork path "+p);const data=read(p);assert.equal(data.toString("ascii",0,4),"RIFF",p);assert.equal(data.toString("ascii",8,12),"WEBP",p);const hash=createHash("sha1").update("blob "+data.length+"\0").update(data).digest("hex");assert.equal(hash,asset.revisions[p],"artwork revision "+p);bytes+=data.length}
 const {TOOLS,MISSIONS,JOURNEYS,LESSON_PLANS,ATLAS_MODERN,PART_HOTSPOTS,PART_ART_REVISIONS,CHAMBERS}=require(path.join(root,"missions.js"));
 const ids=new Set(TOOLS.map(t=>t.id));assert.equal(ids.size,24);assert.equal(TOOLS.length,24);assert.equal(MISSIONS.length,6);assert.equal(CHAMBERS.length,4);assert.equal(JOURNEYS.length,3);assert.equal(Object.keys(LESSON_PLANS).length,6);assert.equal(Object.keys(ATLAS_MODERN).length,23);assert.equal(Object.keys(asset.rooms).length,24);
 for(const t of TOOLS){for(const type of ["tool","room","yokai","restored"])assert(assetSet.has("assets/"+type+"-"+t.id+".webp"),"missing "+type+" for "+t.id);
  assert.equal(PART_ART_REVISIONS[t.id],asset.revisions["assets/tool-"+t.id+".webp"]);assert.equal(PART_HOTSPOTS[t.id].length,2);
  assert.equal(new URL(t.source).protocol,"https:","non-HTTPS source "+t.id);if(Object.prototype.hasOwnProperty.call(ATLAS_MODERN,t.id))assert(assetSet.has("assets/modern-"+t.id+".webp"),"missing comparison "+t.id);else assert.equal(t.id,"abacus","unexpected missing modern art");
 }
 assert.equal(Object.values(PART_HOTSPOTS).flat().filter(Boolean).length,39);
 for(const m of MISSIONS){assert(m.tools.every(id=>ids.has(id)));assert(Object.prototype.hasOwnProperty.call(LESSON_PLANS,m.id));assert.equal(typeof LESSON_PLANS[m.id].goal,"string")}
 const banner=JSON.parse(read("assets/banner-media.json"));assert.equal(banner.enabled,true);assert.equal(banner.creditBakedIn,true);
 for(const [p,sha] of [[banner.poster,banner.posterSha256],[banner.video,banner.videoSha256],[banner.sourceVideo,banner.sourceSha256]])assert.equal(digest("sha256",read(p)),sha,"banner hash "+p);
 const manifest=JSON.parse(read("manifest.webmanifest"));assert.equal(manifest.scope,"./");assert.equal(manifest.start_url,"./");for(const icon of manifest.icons)assert(core.includes(icon.src),"manifest icon not cached");
 return {release,offlineCore:core.length,publicFiles:Object.keys(publicFiles).length,artwork:asset.assets.length,artworkBytes:bytes,tools:ids.size,modernArt:Object.keys(ATLAS_MODERN).length,hotspots:39,missions:MISSIONS.length,journeys:JOURNEYS.length,chambers:CHAMBERS.length,localHashes:"pass",sourceUrls:"format only; content and rights not reviewed"};
}
// Explicit development operation, never run by the read-only CI validator.
function refreshCoreRevisions(root=rootDefault){
 const file=path.join(root,"sw.js"),source=fs.readFileSync(file,"utf8"),core=JSON.parse(source.match(/^const CORE=(\[[^\n]*\]);$/m)[1]);
 const revisions=Object.fromEntries(core.map(p=>{assert(safePath(p));const data=fs.readFileSync(path.join(root,p));return [p,createHash("sha1").update("blob "+data.length+"\0").update(data).digest("hex")]}));
 const next=source.replace(/^const CORE_REVISIONS=Object\.freeze\(\{[^\n]*\}\);$/m,"const CORE_REVISIONS=Object.freeze("+JSON.stringify(revisions)+");");
 assert(next.includes("const CORE_REVISIONS=Object.freeze("+JSON.stringify(revisions)+");"),"revision table missing");fs.writeFileSync(file,next);return revisions;
}
module.exports={readCoreContract,validateLocalRelease,refreshCoreRevisions};
if(require.main===module){if(process.argv.includes("--refresh-core")){refreshCoreRevisions();console.log("Refreshed core revisions")}else{const result=validateLocalRelease();console.log("PASS release contract "+JSON.stringify(result));}}
