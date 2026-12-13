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
// App-side card data contract. This does not validate a separately sold PDF.
function validateCardContract(data,assetSet){
 const {TOOLS,CARD_SET,CARD_TASKS,CARD_COOP,readCardCollection,cardRound,drawCards,coopCheck,CARD_SALES,CARD_PRODUCT_SHA256,cardSaleOffer}=data;
 // rc.132 stays disabled. Synthetic offers are unit-test fixtures, never navigated.
 assert.equal(CARD_SALES.state,"preparing");assert.equal(cardSaleOffer(),null);
 assert.match(CARD_PRODUCT_SHA256,/^[a-f0-9]{64}$/);
 const approved={state:"approved",creator:"test_creator",articleUrl:"https://note.com/test_creator/n/n0123456789ab",priceYen:780,productSha256:CARD_PRODUCT_SHA256,checks:{releaseVerified:true,rightsApproved:true,termsApproved:true,articleVerified:true,downloadVerified:true,ownerApproved:true}};
 assert.deepEqual(cardSaleOffer(approved),{url:approved.articleUrl,priceYen:780});
 for(const k of Object.keys(approved.checks)){assert.equal(cardSaleOffer({...approved,checks:{...approved.checks,[k]:false}}),null);assert.equal(cardSaleOffer({...approved,checks:{...approved.checks,[k]:"true"}}),null)}
 for(const bad of [null,{...approved,state:"preparing"},{...approved,productSha256:"0".repeat(64)},{...approved,priceYen:0},{...approved,priceYen:"780"},{...approved,creator:"other_creator"},{...approved,checks:null}])assert.equal(cardSaleOffer(bad),null);
 for(const articleUrl of ["http://note.com/test_creator/n/n0123456789ab","https://note.com.example.test/test_creator/n/n0123456789ab","https://note.com@evil.example/test_creator/n/n0123456789ab","https://evil.example@note.com/test_creator/n/n0123456789ab","https://note.com:444/test_creator/n/n0123456789ab","https://note.com/test_creator/n/n0123456789ab?x=1","https://note.com/test_creator/n/n0123456789ab#x","https://note.com/test_creator/n/n0123456789ab/","https://note.com/test_creator","javascript:alert(1)","https://note.com/other_creator/n/n0123456789ab"])assert.equal(cardSaleOffer({...approved,articleUrl}),null);
 assert.equal(CARD_SET.length,27);assert.equal(new Set(CARD_SET.map(c=>c.id)).size,27);assert.equal(new Set(CARD_SET.map(c=>c.name)).size,27);
 assert.deepEqual(CARD_SET.map(c=>c.number),Array.from({length:27},(_,i)=>(i<24?"M-":"R-")+String(i+1).padStart(2,"0")));
 const normal=CARD_SET.filter(c=>!c.rare),rare=CARD_SET.filter(c=>c.rare),ids=new Set(CARD_SET.map(c=>c.id)),normalIds=new Set(normal.map(c=>c.id));
 assert.equal(normal.length,24);assert.equal(rare.length,3);
 assert.deepEqual(normal.map(c=>c.id),TOOLS.map(t=>t.id));
 for(const c of normal){const t=TOOLS.find(t=>t.id===c.id);assert.equal(c.tool,t.name);assert.equal(c.chapter,t.chapter);assert.ok(assetSet.has("assets/tool-"+c.id+".webp"))}
 assert.deepEqual(rare.map(c=>[c.id,c.chapter,c.friend,!!c.complete]),[["kasa",1,"andon",false],["tsurube",2,"basket",false],["bell",3,"andon",true]]);
 for(const c of rare){assert.ok(normalIds.has(c.friend));assert.ok(assetSet.has("assets/rare-yokai-"+c.id+".webp"))}
 for(const c of CARD_SET)for(const k of ["name","tool","clue"])assert.ok(typeof c[k]==="string"&&c[k].trim(),c.id+" "+k);
 assert.equal(CARD_TASKS.length,15);assert.deepEqual(CARD_TASKS.map(t=>t.id),Array.from({length:15},(_,i)=>"T-"+String(i+1).padStart(2,"0")));
 for(const t of CARD_TASKS){assert.ok(t.title.trim()&&t.hint.trim());assert.ok(t.ids.length>=2&&new Set(t.ids).size===t.ids.length&&t.ids.every(id=>ids.has(id)))}
 assert.equal(CARD_COOP.length,6);assert.equal(new Set(CARD_COOP.map(m=>m.id)).size,6);assert.equal(CARD_COOP.reduce((n,m)=>n+m.jobs.length,0),17);
 for(const m of CARD_COOP){
  assert.ok(m.title.trim()&&m.story.trim());assert.ok(m.jobs.length>=2&&new Set(m.pool).size===m.pool.length&&m.pool.every(id=>normalIds.has(id)));
  for(const j of m.jobs){assert.ok(j.label.trim()&&j.hint.trim());assert.ok(j.ids.length&&new Set(j.ids).size===j.ids.length&&j.ids.every(id=>m.pool.includes(id)))}
  const chosen=m.jobs.map(j=>j.ids[0]);assert.deepEqual(coopCheck(m,chosen),{ready:true,correct:m.jobs.map(()=>true)});
 }
 for(const [kind,pool] of [["quiz",CARD_SET],["team",CARD_TASKS]]){
  const all=[];for(let group=1;group<=Math.ceil(pool.length/5);group++)all.push(...cardRound(kind,String(group)).items);
  assert.deepEqual(all,pool);
  for(const r of [0,0.25,0.5,0.99]){const chosen=cardRound(kind,"shuffle",()=>r).items;assert.equal(chosen.length,5);assert.equal(new Set(chosen).size,5);assert.ok(chosen.every(c=>pool.includes(c)))}
  assert.deepEqual(cardRound(kind,"__proto__").items,pool.slice(0,5));
 }
 const duel=drawCards(CARD_SET,10,()=>0.25);assert.equal(duel.length,10);assert.equal(new Set(duel).size,10);
 const allRaw=JSON.stringify({collected:[...normalIds],rareOpened:rare.map(c=>c.id),rareFound:rare.map(c=>c.id)});
 assert.equal(readCardCollection(allRaw).found.size,27);
 for(const [raw,status] of [[null,"missing"],["","invalid"],["{","invalid"],["null","invalid"],['{"collected":{}}',"invalid"],['{"version":2,"collected":[]}',"unsupported"],["x".repeat(262145),"oversize"]]){
  const result=readCardCollection(raw);assert.equal(result.status,status);assert.equal(result.found.size,0);
 }
 assert.equal(readCardCollection('{"collected":[]}').status,"ok");
 assert.equal(readCardCollection('{"collected":["kama","kama","fake"],"rareOpened":["bell"],"rareFound":["bell"]}').found.size,1);
 assert.equal(readCardCollection(JSON.stringify({collected:[...normalIds],rareOpened:[],rareFound:rare.map(c=>c.id)})).found.size,24);
 return {cards:CARD_SET.length,cardQuizzes:CARD_SET.length,cardTasks:CARD_TASKS.length,coopScenes:CARD_COOP.length,coopJobs:CARD_COOP.reduce((n,m)=>n+m.jobs.length,0)};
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
 const workshopData=require(path.join(root,"missions.js"));const {TOOLS,MISSIONS,JOURNEYS,LESSON_PLANS,ATLAS_MODERN,PART_HOTSPOTS,PART_ART_REVISIONS,CHAMBERS}=workshopData;
 const cardContract=validateCardContract(workshopData,assetSet);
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
 return {release,offlineCore:core.length,publicFiles:Object.keys(publicFiles).length,artwork:asset.assets.length,artworkBytes:bytes,tools:ids.size,modernArt:Object.keys(ATLAS_MODERN).length,hotspots:39,missions:MISSIONS.length,journeys:JOURNEYS.length,chambers:CHAMBERS.length,...cardContract,localHashes:"pass",sourceUrls:"format only; content and rights not reviewed"};
}
// Explicit development operation, never run by the read-only CI validator.
function refreshCoreRevisions(root=rootDefault){
 const file=path.join(root,"sw.js"),source=fs.readFileSync(file,"utf8"),core=JSON.parse(source.match(/^const CORE=(\[[^\n]*\]);$/m)[1]);
 const revisions=Object.fromEntries(core.map(p=>{assert(safePath(p));const data=fs.readFileSync(path.join(root,p));return [p,createHash("sha1").update("blob "+data.length+"\0").update(data).digest("hex")]}));
 const next=source.replace(/^const CORE_REVISIONS=Object\.freeze\(\{[^\n]*\}\);$/m,"const CORE_REVISIONS=Object.freeze("+JSON.stringify(revisions)+");");
 assert(next.includes("const CORE_REVISIONS=Object.freeze("+JSON.stringify(revisions)+");"),"revision table missing");fs.writeFileSync(file,next);return revisions;
}
module.exports={readCoreContract,validateLocalRelease,refreshCoreRevisions,validateCardContract};
if(require.main===module){if(process.argv.includes("--refresh-core")){refreshCoreRevisions();console.log("Refreshed core revisions")}else{const result=validateLocalRelease();console.log("PASS release contract "+JSON.stringify(result));}}
