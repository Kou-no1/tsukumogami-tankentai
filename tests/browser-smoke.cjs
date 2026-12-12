"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const http = require("node:http");
const {createHash}=require("node:crypto");
const {chromium} = require("playwright");
const root = path.resolve(__dirname, ".."), prefix="/tsukumogami-tankentai/";
const output=path.join(root,"artifacts","browser-smoke");
const mime={".css":"text/css",".html":"text/html; charset=utf-8",".js":"application/javascript",".json":"application/json",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp",".mp4":"video/mp4"};
// Explicit origin fault injection: Chromium's page offline emulation need not block worker-owned fetches.
const blockedPaths=new Set(),blockedHits=new Map(),substitutedPaths=new Map();let servedWorker=null;
const server=http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,"http://localhost");
  if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
  const rel=decodeURIComponent(u.pathname.slice(prefix.length))||"index.html";
  if(blockedPaths.has(rel)){blockedHits.set(rel,(blockedHits.get(rel)||0)+1);res.writeHead(503,{"content-type":"text/plain","cache-control":"no-store"}).end("simulated network failure");return}
  const file=path.resolve(root,rel);
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
  const buf=rel==="sw.js"&&servedWorker!==null?Buffer.from(servedWorker):substitutedPaths.has(rel)?Buffer.from(substitutedPaths.get(rel)):await fs.readFile(file);
  res.writeHead(200,{"content-type":mime[path.extname(file)]||"application/octet-stream","cache-control":"no-cache"}).end(buf);
 }catch{res.writeHead(404).end("not found")}
});
async function click(page,selector){await page.locator(selector).first().click()}
async function findClueAt(page,i,touch=false){
 await page.locator("[data-search-scene]").scrollIntoViewIfNeeded();
 const point=await page.evaluate(i=>{const r=document.querySelector("[data-search-scene]").getBoundingClientRect(),p=(roomMeta(current)?.hotspots||FALLBACK_POINTS)[i];return {x:r.left+r.width*p[0]/100,y:r.top+r.height*p[1]/100}},i);
 if(touch)await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
}
async function readState(page){return page.evaluate(()=>JSON.parse(localStorage.getItem("tsukumogami:v1")||"null"))}
// Compare the visible Japanese base text, not the extra phonetic ruby readings.
async function baseText(locator){return locator.evaluate(el=>{const copy=el.cloneNode(true);copy.querySelectorAll("rt,rp").forEach(n=>n.remove());return copy.textContent||""})}
async function fit(page,label){const size=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:document.documentElement.clientWidth}));assert(size.scroll<=size.width+2,label+" horizontal overflow: "+JSON.stringify(size))}
async function shot(page,name){await fit(page,name);await page.screenshot({path:path.join(output,name+".png"),fullPage:true,animations:"disabled"})}
async function waitFor(page,predicate){await page.waitForFunction(predicate,undefined,{timeout:15000})}
async function checkActionCards(page,selector,n,label){
 const metrics=await page.locator(selector).evaluateAll(cards=>{
  const luminance=css=>{const nums=css.match(/[\d.]+/g)?.slice(0,3).map(Number);if(!nums||nums.length!==3)return null;const linear=nums.map(v=>{v/=255;return v<=.04045?v/12.92:((v+.055)/1.055)**2.4});return .2126*linear[0]+.7152*linear[1]+.0722*linear[2]};
  const ratio=(a,b)=>{const x=luminance(a),y=luminance(b);return x===null||y===null?0:(Math.max(x,y)+.05)/(Math.min(x,y)+.05)};
  return cards.map(el=>{const r=el.getBoundingClientRect(),s=getComputedStyle(el),copy=el.querySelector(".action-copy,.chapter-copy"),strong=copy?.querySelector("strong"),small=copy?.querySelector("small");return {w:r.width,h:r.height,overflow:copy&&copy.scrollWidth>copy.clientWidth+2,font:strong?parseFloat(getComputedStyle(strong).fontSize):0,contrast:strong?ratio(getComputedStyle(strong).color,s.backgroundColor):0,descContrast:small?ratio(getComputedStyle(small).color,s.backgroundColor):0,art:!!el.querySelector(".action-art,.chapter-preview"),disabled:el.disabled,label:copy?.innerText||""}});
 });
 assert.equal(metrics.length,n,label+" number");
 assert(metrics.every(m=>m.w>=48&&m.h>=56&&!m.overflow&&m.font>=16&&m.art&&m.label.trim()),label+" geometry and labels "+JSON.stringify(metrics));
 assert(metrics.filter(m=>!m.disabled).every(m=>m.contrast>=4.5&&m.descContrast>=4.5),label+" readable contrast "+JSON.stringify(metrics));
}
async function main(){
 await fs.mkdir(output,{recursive:true});
 const production=JSON.parse(await fs.readFile(path.join(root,"assets","manifest.json"),"utf8"));
 assert.equal(production.version,1);const timelineArt=["twin-washer","oil-lamp","push-phone","electric-fridge","well-bucket","hand-pump","water-tap"].map(id=>"assets/tool-"+id+".webp");const installedTimelineArt=timelineArt.filter(p=>production.assets.includes(p)).length;assert.equal(installedTimelineArt,7,"all seven timeline illustrations must be registered");assert.equal(production.assets.length,129+installedTimelineArt,"existing 129 plus complete timeline set");
 const modernIds=["kama","wash","hibachi","andon","iron","senba","tomi","mill","hoe","basket","thresh","slate","brush","randoseru","kendama","otedama","phone","tv","gramophone","chabudai","icebox","radio","sewing"];for(const id of modernIds)assert(production.assets.includes("assets/modern-"+id+".webp"),"modern artwork "+id);
 assert(!production.assets.includes("assets/modern-abacus.webp"),"unapproved calculator illustration must not be published");
 const restoredIds=["kama","wash","hibachi","andon","iron","senba","tomi","mill","hoe","basket","thresh","slate","abacus","brush","randoseru","kendama","otedama","phone","tv","gramophone","chabudai","icebox","radio","sewing"];
 for(const id of restoredIds)assert(production.assets.includes("assets/restored-"+id+".webp"),"recovered portrait "+id);
 const toolIds=["kama","wash","hibachi","andon","iron","senba","tomi","mill","hoe","basket","thresh","slate","abacus","brush","randoseru","kendama","otedama","phone","tv","gramophone","chabudai","icebox","radio","sewing"];
 for(const id of toolIds)assert(production.assets.includes("assets/tool-"+id+".webp"),"published tool artwork "+id);
 const chapterMaps=["assets/map.webp","assets/map-farm.webp","assets/map-school.webp","assets/map-town.webp"];
 for(const path of chapterMaps)assert(production.assets.includes(path),"chapter map "+path);
 const rareIds=["kasa","tsurube","bell"];
 for(const id of rareIds)assert(production.assets.includes("assets/rare-yokai-"+id+".webp"),"rare artwork "+id);
 const townIds=["phone","tv","gramophone","chabudai","icebox","radio","sewing"];
 assert.equal(Object.keys(production.rooms).length,24,"all 24 exploration rooms have metadata");
 assert(production.assets.includes("assets/map-town.webp"),"town map must be published");
 for(const id of townIds){assert(production.assets.includes("assets/room-"+id+".webp"),"town room "+id);const m=production.rooms[id];assert(m&&m.hotspots.length===2,"room hotspots "+id);assert(m.hotspots.every(p=>p.length===2&&p.every(v=>Number.isFinite(v)&&v>=10&&v<=90)),"hotspots bounds "+id)}
 const hashes=new Set();for(const p of production.assets){assert(/^assets\/[a-z0-9-]+\.webp$/.test(p),"art path");const raw=await fs.readFile(path.join(root,p));assert.equal(raw.subarray(0,4).toString(),"RIFF");assert.equal(raw.subarray(8,12).toString(),"WEBP");const hash=createHash("sha256").update(raw).digest("hex");assert(!hashes.has(hash),"duplicate art "+p);hashes.add(hash);assert.equal(production.revisions?.[p],createHash("sha1").update("blob "+raw.length+"\0").update(raw).digest("hex"),"asset revision "+p)}
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const url="http://127.0.0.1:"+server.address().port+prefix;
 const browser=await chromium.launch({headless:true});
 try{

  // Master v2.7: classroom route, printable worksheets, museum editing, and offline access.
  {
   const context=await browser.newContext({viewport:{width:320,height:720},locale:"ja-JP"});
   const page=await context.newPage(),errors=[];page.on("pageerror",err=>errors.push(String(err)));
   const decodeSheet=()=>page.locator("#sheet img").evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.every(i=>i.naturalWidth>0)});
   const pdf=async name=>{const file=path.join(output,name+".pdf"),bytes=await page.pdf({path:file,preferCSSPageSize:true,printBackground:false});assert.equal((bytes.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length,1,name+" should be one A4 page");};
   try{
    await page.goto(url);await waitFor(page,()=>!!navigator.serviceWorker.controller&&typeof swRequest==="function");
    const before=await readState(page);
    assert.equal(await page.locator(".home-learn-grid a.action-card").count(),4);
    assert.equal(await page.locator(".home-hero .banner-media video").count(),1);
    await fit(page,"cinematic home at 320px");
    const bannerConfig=JSON.parse(await fs.readFile(path.join(root,"assets/banner-media.json"),"utf8"));
    assert.equal(bannerConfig.enabled,true,"published banner must be enabled");
    for(const [p,digest] of [[bannerConfig.poster,bannerConfig.posterSha256],[bannerConfig.video,bannerConfig.videoSha256]])assert.equal(createHash("sha256").update(await fs.readFile(path.join(root,p))).digest("hex"),digest,"approved banner bytes "+p);
    await page.waitForFunction(()=>{const p=document.querySelector(".banner-poster");return p&&!p.hidden&&p.complete&&p.naturalWidth>0});
    const video=page.locator(".banner-video");
    assert(await video.evaluate(v=>v.muted&&v.loop&&v.playsInline));
    const supportsVideo=await video.evaluate(v=>!!v.canPlayType('video/mp4; codecs="avc1.42E01E"'));
    if(supportsVideo){
      await page.waitForFunction(()=>{const v=document.querySelector(".banner-video");return v&&v.readyState>=2&&!v.paused&&v.currentTime>0});
      await page.locator(".banner-control").click();await page.waitForFunction(()=>document.querySelector(".banner-video")?.paused);
      assert(await page.locator(".banner-poster").isVisible());
      await page.locator(".banner-control").click();await page.waitForFunction(()=>!document.querySelector(".banner-video")?.paused);
      console.log("PASS supplied MP4 playback, pause, resume");
    }else{console.log("NOTE H.264 unsupported in this browser; static poster remains available")}
    await page.emulateMedia({reducedMotion:"reduce"});
    assert(await page.locator(".banner-video").isHidden());
    await page.waitForFunction(()=>document.querySelector(".banner-video")?.paused);
    await page.emulateMedia({reducedMotion:"no-preference"});
    // Inject a media failure without altering the valid poster or learning record.
    await page.locator(".banner-video").evaluate(v=>v.dispatchEvent(new Event("error")));
    assert(await page.locator(".banner-control").isHidden());
    assert(await page.locator(".banner-poster").isVisible());
    assert.deepEqual(await readState(page),before,"banner controls preserve learning record");
    const prepared=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));
    assert.equal(prepared.ok,true);
    await page.locator('a.worksheet-entry[href="./worksheet.html"]').click();await page.waitForURL("**/worksheet.html");
    assert.equal(await page.locator("#compareMode").getAttribute("aria-pressed"),"true");
    let count=0;
    for(let chapter=1;chapter<=4;chapter++){
     await click(page,'#chapters button[data-chapter="'+chapter+'"]');
     const ids=await page.locator("#topics button").evaluateAll(b=>b.map(x=>x.dataset.id));
     for(const id of ids){
      await click(page,'#topics button[data-id="'+id+'"]');await click(page,"#student");assert(await decodeSheet());await fit(page,"worksheet "+id);
      assert.equal(await page.locator("#sheet .lines").count(),3);
      await click(page,"#teacher");assert.equal(await page.locator("#sheet .answer").count(),3);
      if(id==="abacus"){assert.equal(await page.locator(".calc span").count(),16);assert.equal(await page.locator("#sheet img").count(),1)}
      count++;
     }
    }
    assert.equal(count,24);
    await click(page,"#student");await click(page,"#timelineMode");
    for(let j=0;j<6;j++){
     await click(page,'#timelineTopics button[data-index="'+j+'"]');assert.equal(await page.locator("#sheet figure").count(),3);assert(await decodeSheet());await fit(page,"timeline "+j);
     const expectedImages=installedTimelineArt===7?3:[2,2,3,2,2,0][j];assert.equal(await page.locator("#sheet img").count(),expectedImages,"timeline image count "+j);assert.equal(await page.locator("#sheet .process-diagram").count(),3-expectedImages,"timeline fallback count "+j);
     await click(page,"#teacher");assert.equal(await page.locator("#sheet .answer").count(),2);await click(page,"#student");
    }
    assert.equal(await page.locator("#sheet .process-diagram").count(),installedTimelineArt===7?0:3,"water illustrations or concept diagrams");assert.equal(await page.locator("#sheet img").count(),installedTimelineArt===7?3:0,"water image count");
    await click(page,"#cardMode");assert.equal(await page.locator("#cardMode").getAttribute("aria-pressed"),"true");
    let totalCards=0;
    for(let j=1;j<=4;j++){
     await click(page,'#cardTopics button[data-chapter="'+j+'"]');const expected=[5,6,6,7][j-1];assert.equal(await page.locator(".tool-cut-card").count(),expected);
     assert.equal(await page.locator("#sheet img").count(),expected);assert(await decodeSheet());await fit(page,"tool cards "+j);
     assert.equal(await page.locator(".card-purpose").count(),expected*2);
     await click(page,"#teacher");assert.equal(await page.locator(".card-purpose").count(),expected);await click(page,"#student");totalCards+=expected;
    }
    assert.equal(totalCards,24);
    await click(page,"#lifeMapMode");assert.equal(await page.locator("#lifeMapMode").getAttribute("aria-pressed"),"true");
    for(let j=0;j<4;j++){
     await click(page,'#lifeMapTopics button[data-index="'+j+'"]');assert.equal(await page.locator(".life-map-row").count(),3);
     assert.equal(await page.locator("#sheet .lines").count(),2);assert(await decodeSheet());await fit(page,"life map "+j);
     assert.equal(await page.locator("#sheet img").count(),j===2?5:6);
     await click(page,"#teacher");assert.equal(await page.locator("#sheet .answer").count(),2);await click(page,"#student");
    }
    await click(page,"#museumMode");assert.equal(await page.locator("#sheet .museum-card").count(),3);
    await click(page,"#museumClear");assert.equal(await page.locator("#sheet .museum-blank").count(),3);
    await click(page,'#museumTools button[data-museum-id="wash"]');
    await click(page,'#museumTools button[data-museum-id="kama"]');
    await click(page,'#museumTools button[data-museum-id="andon"]');
    assert.equal(await page.locator("#museumCount").innerText(),"展示 3 / 3");
    assert(await page.locator('#museumTools button[data-museum-id="hibachi"]').isDisabled());
    await page.locator("#sheet textarea").first().fill("板のぎざぎざを観察した。<em>記録</em>");
    assert.equal(await page.locator(".museum-print-note").first().textContent(),"板のぎざぎざを観察した。<em>記録</em>");
    assert.equal(await page.locator(".museum-print-note em").count(),0,"notes stay plain text");
    await click(page,"#teacher");assert.equal(await page.locator("#sheet .answer").count(),6);await click(page,"#student");
    assert.equal(await page.locator("#sheet textarea").first().inputValue(),"板のぎざぎざを観察した。<em>記録</em>");
    await fit(page,"museum 320");
    await page.setViewportSize({width:768,height:1024});await decodeSheet();await shot(page,"worksheet-museum");await pdf("worksheet-museum-student");
    await click(page,"#teacher");await pdf("worksheet-museum-teacher");
    await click(page,"#compareMode");await click(page,'#chapters button[data-chapter="1"]');await click(page,'#topics button[data-id="wash"]');await click(page,"#student");await decodeSheet();await pdf("worksheet-compare-student");await click(page,"#teacher");await pdf("worksheet-compare-teacher");
    await click(page,"#timelineMode");await click(page,'#timelineTopics button[data-index="2"]');await click(page,"#student");await decodeSheet();await pdf("worksheet-timeline-student");await click(page,"#teacher");await pdf("worksheet-timeline-teacher");
    await click(page,"#lifeMapMode");await click(page,'#lifeMapTopics button[data-index="0"]');await click(page,"#student");await decodeSheet();await pdf("worksheet-lifemap-student");await click(page,"#teacher");await pdf("worksheet-lifemap-teacher");
    await click(page,"#cardMode");await click(page,'#cardTopics button[data-chapter="4"]');await click(page,"#student");await decodeSheet();await pdf("worksheet-cards-student");await click(page,"#teacher");await pdf("worksheet-cards-teacher");
    await click(page,"#timelineMode");await click(page,'#timelineTopics button[data-index="5"]');await click(page,"#student");await pdf("worksheet-water-student");await click(page,"#teacher");await pdf("worksheet-water-teacher");
    await context.setOffline(true);await page.reload();await waitFor(page,()=>document.querySelector("#sheet h2")?.textContent.includes("羽釜"));assert(await decodeSheet());assert.deepEqual(await readState(page),before,"worksheet does not modify the existing save");
    // New standalone practice uses the same cached assets and never writes learning progress.
    await page.locator('a[href="./practice.html"]').click();await page.waitForURL("**/practice.html");
    assert.equal(await page.locator("#scene-menu button").count(),6);
    for(const [i,id] of ["wash","slate","phone","basket","icebox","otedama"].entries()){
     await click(page,'#scene-menu button[data-scene="'+id+'"]');
     assert.equal(await page.locator("#activity .pair img").count(),2);
     assert(await page.locator("#activity .pair img").evaluateAll(async imgs=>{await Promise.all(imgs.map(im=>im.decode()));return imgs.every(im=>im.naturalWidth>0)}));
     await page.setViewportSize({width:320,height:720});await fit(page,"practice "+id);
     assert.equal(await page.locator(".steps .step-text small").count(),0,"no answer hints by default");
     await click(page,"#step-hint");assert.equal(await page.locator(".steps .step-text small").count(),3,"optional process hints");
     await click(page,'#step-2');assert.match(await page.locator(".feedback").innerText(),/もう一度/);
     assert.equal(await page.locator(".progress .done").count(),0);
     for(let n=0;n<3;n++){await click(page,"#step-"+n);assert.equal(await page.locator(".progress .done").count(),n+1)}
     const answer=[1,2,0,1,2,0][i];await click(page,"#quiz-"+((answer+1)%3));assert.equal(await page.locator("#result-heading").count(),0);
     await click(page,"#quiz-"+answer);assert(await page.locator("#result-heading").isVisible());assert.equal(await page.locator("#activity .complete").count(),0);
     assert.equal(await page.locator("#activity").evaluate(el=>el.classList.contains("complete")),true);
     assert.match(await page.locator('#scene-menu button[data-scene="'+id+'"] .scene-progress').innerText(),/体験済み/);
     if(i===0){await click(page,"#next-practice");assert.equal(await page.locator('#scene-menu button[aria-pressed="true"]').getAttribute("data-scene"),"slate");assert(await page.locator("#activity h2").evaluate(e=>document.activeElement===e));await click(page,'#scene-menu button[data-scene="wash"]');for(let n=0;n<3;n++)await click(page,"#step-"+n);await click(page,"#quiz-1")}
     if(i===5){assert(await page.locator("#practice-complete").isVisible());assert.equal(await page.locator("#next-practice").count(),0)}
     await page.getByRole("button",{name:"もう一度",exact:true}).click();assert.equal(await page.locator(".progress .done").count(),0);
    }
    assert.match(await page.locator("#session-progress").innerText(),/6 \/ 6/);
    assert.deepEqual(await readState(page),before,"practice does not modify the existing save");
    await page.locator('a[href="./index.html"]').click();await page.waitForURL("**/index.html");await waitFor(page,()=>document.querySelector("#app h1"));
    assert.deepEqual(await readState(page),before,"return from practice preserves save");
    await page.locator('a[href="./observe.html"]').click();await page.waitForURL("**/observe.html");
    let observed=0;
    for(let c=1;c<=4;c++){
     await click(page,'#chapters button[data-chapter="'+c+'"]');const ids=await page.locator("#tools button").evaluateAll(bs=>bs.map(b=>b.dataset.tool));
     assert.equal(ids.length,[5,6,6,7][c-1]);
     for(const id of ids){await click(page,'#tools button[data-tool="'+id+'"]');await fit(page,"observe "+id);assert.equal(await page.locator("#detail .choices button").count(),3);
      assert.equal(await page.locator("#hint-text").count(),0,"observation hint initially hidden");await click(page,"#observation-hint");assert(await page.locator("#hint-text").isVisible());
      await click(page,'#choice-1');assert.match(await page.locator("#observation-status").innerText(),/もう一度/);
      await click(page,'#choice-0');assert.match(await page.locator("#observation-status").innerText(),/工夫を発見/);
      assert.equal(await page.locator('#detail .button-link[href^="./worksheet.html?"]').getAttribute("href"),"./worksheet.html?tool="+id);observed++;
     }
     if(c<4){await click(page,"#next-observation");assert.equal(await page.locator('#chapters button[aria-pressed="true"]').getAttribute("data-chapter"),String(c+1));assert(await page.locator("#detail h2").evaluate(e=>document.activeElement===e))}
     else{assert(await page.locator("#observation-complete").isVisible());assert.equal(await page.locator("#next-observation").count(),0)}
    }
    assert.equal(observed,24);assert.match(await page.locator("#observation-progress").innerText(),/24 \/ 24/);assert.equal(await page.locator("#observation-meter .done").count(),24);
    const zoom=page.getByRole("button",{name:"大きく観察する",exact:true});await zoom.click();assert(await page.locator("#zoom").isVisible());
    await click(page,"#zoomMore");assert.equal(await page.locator("#zoomMore").getAttribute("aria-pressed"),"true");
    await click(page,"#closeZoom");assert(!(await page.locator("#zoom").isVisible()));assert(await zoom.evaluate(el=>document.activeElement===el));
    await page.locator('#detail .button-link[href="./worksheet.html?tool=sewing"]').click();await page.waitForURL("**/worksheet.html?tool=sewing");
    assert.match(await page.locator("#sheet h2").innerText(),/足踏みミシン/);
    assert.deepEqual(await readState(page),before,"observation and linked worksheet preserve save");
    await click(page,'#chapters button[data-chapter="1"]');await click(page,'#topics button[data-id="wash"]');
    await page.locator('#relatedActivities a[href^="./practice.html?"]').click();await page.waitForURL("**/practice.html?tool=wash");assert.equal(await page.locator('#scene-menu button[aria-pressed="true"]').getAttribute("data-scene"),"wash");
    for(let n=0;n<3;n++)await click(page,"#step-"+n);await click(page,"#quiz-1");await page.locator('#activity a[href^="./observe.html?"]').click();await page.waitForURL("**/observe.html?tool=wash");assert.equal(await page.locator('#tools button[aria-pressed="true"]').getAttribute("data-tool"),"wash");assert.deepEqual(await readState(page),before,"reciprocal deep links preserve existing save");
    // Offline hands-on models, accessible button alternatives, and non-persistence.
    await page.locator('#detail a[href="./hands-on.html?tool=wash"]').click();await page.waitForURL("**/hands-on.html?tool=wash");
    assert.equal(await page.locator("#activity").getAttribute("data-tool"),"wash");await fit(page,"hands-on wash");
    // Illustrated galleries retain all 24 tool IDs, filter without altering the active model, and work offline.
    assert.equal(await page.locator("#chapter-picker button").count(),4);
    assert.equal(await page.locator("#menu button[data-tool]:visible").count(),24);
    assert(await page.locator("#chapter-picker img").evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.every(i=>i.naturalWidth>0)}));
    for(const [chapter,count] of [[1,5],[2,6],[3,6],[4,7]]){
     await click(page,'#chapter-picker button[data-gallery-filter="'+chapter+'"]');
     assert.equal(await page.locator("#menu button[data-tool]:visible").count(),count);
     assert.equal(await page.locator('#chapter-picker button[aria-pressed="true"]').getAttribute("data-gallery-filter"),String(chapter));
     assert.equal(await page.locator("#activity").getAttribute("data-tool"),"wash","filter does not reset active tool");
     await fit(page,"gallery "+chapter);
    }
    await click(page,"#activity-menu-return");assert.equal(await page.locator('#chapter-picker button[aria-pressed="true"]').getAttribute("data-gallery-filter"),"1");assert(await page.locator('#menu button[data-tool="wash"]').evaluate(b=>document.activeElement===b));
    await click(page,"#chapter-all");assert.equal(await page.locator("#menu button[data-tool]:visible").count(),24);
    const galleryViewport=page.viewportSize();for(const width of [320,768]){await page.setViewportSize({width,height:850});await fit(page,"gallery "+width);assert(await page.locator("#chapter-picker button,#menu button[data-tool]").evaluateAll(bs=>bs.every(b=>{const r=b.getBoundingClientRect();return r.width>=44&&r.height>=44&&b.scrollWidth<=b.clientWidth+2})));}await page.setViewportSize(galleryViewport);
    assert(await page.locator("#wash-up").isDisabled());assert(await page.locator("#wash-rinse").isDisabled());
    for(const direction of ["down","up","down","up"])await click(page,"#wash-"+direction);
    assert.match(await page.locator("#wash-progress").innerText(),/4 \/ 4/);await click(page,"#wash-rinse");assert(await page.locator("#fact").isVisible());
    assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"1");assert.match(await page.locator("#chapter-progress-1").innerText(),/1 \/ 5/);assert(await page.locator("#activity-next").isVisible());
    // Compare the old and modern tools after the actual wash model completion.
    assert(await page.locator("#comparison-toggle").isVisible());await click(page,"#comparison-toggle");
    assert.equal(await page.locator("#activity-compare").getAttribute("data-tool"),"wash");
    assert.equal(await page.locator("#activity-compare .workshop-compare-pair img").count(),2);
    assert(await page.locator("#activity-compare .workshop-compare-pair img").evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.every(i=>i.naturalWidth>0)}));
    const washQs=await page.evaluate(()=>comparisonQuestions(byId.get("wash")));
    const washQ0=page.locator('#activity-compare [data-question="0"]');
    await washQ0.getByRole("button",{name:washQs[0].answers.find(x=>x!==washQs[0].correct),exact:true}).click();
    assert.match(await page.locator("#activity-compare-score").innerText(),/0 \/ 2/);
    await washQ0.getByRole("button",{name:washQs[0].correct,exact:true}).click();
    await page.locator('#activity-compare [data-question="1"]').getByRole("button",{name:washQs[1].correct,exact:true}).click();
    assert.match(await page.locator("#activity-compare-score").innerText(),/2 \/ 2/);assert.match(await page.locator("#comparison-progress").innerText(),/1 \/ 24/);
    assert.deepEqual(await readState(page),before,"comparison does not write exploration data");
    await click(page,"#comparison-toggle");assert(!(await page.locator("#activity-compare").isVisible()));
    await click(page,"#activity-next");assert.equal(await page.locator("#activity").getAttribute("data-tool"),"kama");assert(!(await page.locator("#activity-follow").isVisible()));
    await click(page,'#menu button[data-tool="wash"]');
    await click(page,"#restart");assert(await page.locator("#wash-rinse").isDisabled());assert(!(await page.locator("#fact").isVisible()));
    await click(page,'#menu button[data-tool="slate"]');await fit(page,"hands-on slate");assert(await page.locator("#slate-erase").isDisabled());await click(page,"#slate-write");assert(!(await page.locator("#slate-erase").isDisabled()));
    const pixels=()=>page.locator("#slate-board").evaluate(c=>c.getContext("2d").getImageData(0,0,c.width,c.height).data.some((x,i)=>i%4===3&&x>0));assert(await pixels());await click(page,"#slate-erase");assert(!(await pixels()));assert(await page.locator("#fact").isVisible());
    await click(page,'#menu button[data-tool="mill"]');await fit(page,"hands-on mill");assert(await page.locator("#mill-turn").isDisabled());await click(page,"#mill-feed");for(let i=0;i<3;i++)await click(page,"#mill-turn");assert(await page.locator("#mill-turn").isDisabled());assert.equal(await page.locator("#mill-flour").getAttribute("data-filled"),"true");assert(await page.locator("#fact").isVisible());
    // Soroban: one five-bead and four one-beads per rod; only beads near the beam count.
    await click(page,'#menu button[data-tool="abacus"]');await fit(page,"hands-on abacus");
    assert.equal(await page.locator(".abacus-upper .bead").count(),2);assert.equal(await page.locator(".abacus-lower .bead").count(),8);
    assert.equal(await page.locator("#abacus-value").textContent(),"0");
    // Real mouse pointer gestures on a 320px viewport; taps remain independent.
    async function dragFrom(locator,dx,dy){await locator.scrollIntoViewIfNeeded();const r=await locator.boundingBox();assert(r);await page.mouse.move(r.x+r.width/2,r.y+r.height/2);await page.mouse.down();await page.mouse.move(r.x+r.width/2+dx,r.y+r.height/2+dy,{steps:8});await page.mouse.up()}
    await dragFrom(page.locator("#abacus-0-lower-2"),0,-34);assert.equal(await page.locator("#abacus-value").textContent(),"20");
    await dragFrom(page.locator("#abacus-1-upper"),0,34);assert.equal(await page.locator("#abacus-value").textContent(),"25");
    await dragFrom(page.locator("#abacus-1-upper"),0,-34);assert.equal(await page.locator("#abacus-value").textContent(),"20");
    await dragFrom(page.locator("#abacus-0-lower-1"),0,34);assert.equal(await page.locator("#abacus-value").textContent(),"0");
    await click(page,"#abacus-1-lower-2");assert.equal(await page.locator("#abacus-value").textContent(),"2");await click(page,"#abacus-reset");
    await click(page,"#abacus-check");assert.equal(await page.locator("#abacus-goal").textContent(),"27");assert(!(await page.locator("#fact").isVisible()));
    await click(page,"#abacus-0-lower-2");await click(page,"#abacus-1-upper");await click(page,"#abacus-1-lower-2");assert.equal(await page.locator("#abacus-value").textContent(),"27");
    await click(page,"#abacus-1-lower-2");assert.equal(await page.locator("#abacus-value").textContent(),"26");await click(page,"#abacus-1-lower-2");
    await click(page,"#abacus-check");assert.equal(await page.locator("#abacus-goal").textContent(),"54");assert.equal(await page.locator("#abacus-value").textContent(),"0");
    await click(page,"#abacus-0-upper");await click(page,"#abacus-1-lower-4");assert.equal(await page.locator("#abacus-value").textContent(),"54");
    await click(page,"#abacus-reset");assert.equal(await page.locator("#abacus-value").textContent(),"0");
    await click(page,"#abacus-0-upper");await click(page,"#abacus-1-lower-4");await click(page,"#abacus-check");assert(await page.locator("#fact").isVisible());assert(await page.locator("#abacus-check").isDisabled());
    await click(page,'#menu button[data-tool="tomi"]');await fit(page,"hands-on tomi");assert(await page.locator("#tomi-turn").isDisabled());
    await click(page,"#tomi-load");assert(await page.locator("#tomi-load").isDisabled());for(let i=0;i<3;i++)await click(page,"#tomi-turn");
    assert(await page.locator("#tomi-turn").isDisabled());assert.equal(await page.locator(".tomi-bin .kernel").count(),3);assert.equal(await page.locator(".tomi-bin .husk").count(),3);assert.equal(await page.locator(".tomi-hopper .kernel,.tomi-hopper .husk").count(),0);assert(await page.locator("#fact").isVisible());
    await click(page,'#menu button[data-tool="gramophone"]');await fit(page,"hands-on gramophone");assert(await page.locator("#gram-spin").isDisabled());assert(await page.locator("#gram-needle").isDisabled());
    for(let i=0;i<3;i++)await click(page,"#gram-crank");assert(await page.locator("#gram-crank").isDisabled());
    await click(page,"#gram-spin");assert.equal(await page.locator("#gram-deck").getAttribute("data-playing"),"true");assert(await page.locator("#gram-stop").isDisabled());
    await click(page,"#gram-needle");assert.equal(await page.locator("#gram-deck").getAttribute("data-needle"),"true");
    await click(page,"#gram-stop");assert.equal(await page.locator("#gram-deck").getAttribute("data-playing"),"false");assert.equal(await page.locator("#gram-deck").getAttribute("data-needle"),"false");assert(await page.locator("#fact").isVisible());
    await click(page,'#menu button[data-tool="sewing"]');await fit(page,"hands-on sewing");assert(await page.locator("#sew-back").isDisabled());
    for(let i=0;i<4;i++)await click(page,i%2===0?"#sew-front":"#sew-back");
    assert.equal(await page.locator('.sew-stitches span[data-made="true"]').count(),4);assert(await page.locator("#sew-front").isDisabled());assert(await page.locator("#sew-back").isDisabled());assert(await page.locator("#fact").isVisible());
    await click(page,'#menu button[data-tool="phone"]');await fit(page,"hands-on phone");assert.equal(await page.locator(".phone-dial-model button").count(),10);assert(await page.locator("#phone-digit-1").isDisabled());
    const phoneViewport=page.viewportSize();await page.setViewportSize({width:320,height:720});await fit(page,"hands-on phone 320px");
    assert(await page.locator(".phone-dial-model").evaluate(d=>{const a=Array.from(d.querySelectorAll("button"),b=>b.getBoundingClientRect());return a.every((r,i)=>r.width>=44&&r.height>=44&&a.every((q,j)=>i===j||Math.hypot((r.left+r.width/2)-(q.left+q.width/2),(r.top+r.height/2)-(q.top+q.height/2))>=(r.width+q.width)/2-1))}),"narrow dial buttons remain separated");await page.setViewportSize(phoneViewport);
    await click(page,"#phone-lift");await click(page,"#phone-digit-0");await click(page,"#phone-digit-0");await click(page,"#phone-digit-0");assert.equal(await page.locator("#phone-number").textContent(),"000");assert(!(await page.locator("#fact").isVisible()));
    await click(page,"#phone-clear");assert.equal(await page.locator("#phone-number").textContent(),"―");
    // Rotary pointer arc: a partial rotation must not enter a digit; a full rotation enters exactly one.
    async function rotateDigit(n,degrees){
      const dial=page.locator(".phone-dial-model");await dial.scrollIntoViewIfNeeded();const frame=await dial.boundingBox(),b=await page.locator("#phone-digit-"+n).boundingBox();assert(frame&&b);
      const cx=frame.x+frame.width/2,cy=frame.y+frame.height/2,x=b.x+b.width/2,y=b.y+b.height/2,r=Math.hypot(x-cx,y-cy),angle=Math.atan2(y-cy,x-cx);
      await page.mouse.move(x,y);await page.mouse.down();
      for(let i=1;i<=12;i++){const a=angle+degrees*Math.PI/180*i/12;await page.mouse.move(cx+r*Math.cos(a),cy+r*Math.sin(a))}
      await page.mouse.up();
    }
    await rotateDigit(1,26);assert.equal(await page.locator("#phone-number").textContent(),"―");
    await rotateDigit(1,87);assert.equal(await page.locator("#phone-number").textContent(),"1");
    await click(page,"#phone-digit-2");await click(page,"#phone-digit-3");assert.equal(await page.locator("#phone-number").textContent(),"123");assert(!(await page.locator("#fact").isVisible()));
    await click(page,"#phone-hang");assert.equal(await page.locator("#phone-model").getAttribute("data-lifted"),"false");assert(await page.locator("#fact").isVisible());assert(await page.locator("#phone-lift").isDisabled());
    await click(page,'#menu button[data-tool="senba"]');await fit(page,"hands-on senba");for(let i=0;i<3;i++)await click(page,"#senba-pull");
    assert.equal(await page.locator('#senba-model .farm-stalk[data-separated="true"]').count(),3);assert.equal(await page.locator("#senba-model .kernel").count(),9);assert(await page.locator("#senba-pull").isDisabled());assert(await page.locator("#fact").isVisible());
    await click(page,'#menu button[data-tool="thresh"]');await fit(page,"hands-on thresh");assert(await page.locator("#thresh-separate").isDisabled());
    for(let i=0;i<3;i++){await click(page,"#thresh-pedal");assert(await page.locator("#thresh-pedal").isDisabled());assert.equal(await page.locator("#thresh-model").getAttribute("data-powered"),"true");await click(page,"#thresh-separate")}
    assert.equal(await page.locator("#thresh-model .kernel").count(),9);assert(await page.locator("#thresh-pedal").isDisabled());assert(await page.locator("#fact").isVisible());
    await click(page,'#menu button[data-tool="icebox"]');await fit(page,"hands-on icebox");assert(await page.locator("#ice-time").isDisabled());assert(await page.locator("#ice-door").isDisabled());
    await click(page,"#ice-add");assert.equal(await page.locator(".ice-pieces span").count(),3);await click(page,"#ice-door");assert.equal(await page.locator("#ice-cabinet").getAttribute("data-closed"),"true");assert(await page.locator("#ice-add").isDisabled());
    for(let i=0;i<3;i++)await click(page,"#ice-time");assert.equal(await page.locator(".ice-pieces span").count(),0);assert(await page.locator("#ice-time").isDisabled());assert(!(await page.locator("#fact").isVisible()));
    await click(page,"#ice-door");await click(page,"#ice-add");await click(page,"#ice-door");assert.equal(await page.locator(".ice-pieces span").count(),3);assert(await page.locator("#fact").isVisible());
    // Safe observation models: any order, no duplicate progress, state matches the selected observation.
    for(const id of ["kama","andon","hibachi","iron"]){
      await click(page,'#menu button[data-tool="'+id+'"]');await fit(page,"hands-on "+id);
      assert(!(await page.locator("#fact").isVisible()));assert.equal(await page.locator("#"+id+"-spot-0").getAttribute("aria-pressed"),"false");
      await click(page,"#"+id+"-spot-1");assert.equal(await page.locator("#"+id+"-diagram").getAttribute("data-observation"),"1");assert.equal(await page.locator("#"+id+"-diagram .highlight").count(),1);
      await click(page,"#"+id+"-spot-1");assert.match(await page.locator("#"+id+"-progress").innerText(),/1 \/ 3/);assert(!(await page.locator("#fact").isVisible()));
      await click(page,"#"+id+"-spot-0");assert.match(await page.locator("#"+id+"-progress").innerText(),/2 \/ 3/);await click(page,"#"+id+"-spot-2");assert.match(await page.locator("#"+id+"-progress").innerText(),/3 \/ 3/);assert(await page.locator("#fact").isVisible());
      assert.equal(await page.locator("#"+id+"-diagram .highlight").count(),1);
      if(id==="kama")assert.equal(await page.locator(".kama-pot").getAttribute("data-cooked"),"true");
      if(id==="andon")assert.equal(await page.locator(".andon-room").getAttribute("data-paper"),"true");
      if(id==="hibachi")assert.equal(await page.locator("#hibachi-diagram").getAttribute("data-warm"),"true");
      if(id==="iron")assert.equal(await page.locator(".iron-board").getAttribute("data-flat"),"true");
      await click(page,"#restart");assert.match(await page.locator("#"+id+"-progress").innerText(),/0 \/ 3/);assert(!(await page.locator("#fact").isVisible()));
    }
    // Hoe: direct soil buttons, no double counting, reset and narrow layouts.
    await click(page,'#menu button[data-tool="hoe"]');await fit(page,"hands-on hoe");
    assert.match(await page.locator("#hoe-progress").innerText(),/0 \/ 3/);assert.equal(await page.locator(".hoe-soil[data-turned=true]").count(),0);
    for(const i of [2,0,1]){await click(page,"#hoe-soil-"+i);assert(await page.locator("#hoe-soil-"+i).isDisabled())}
    assert.equal(await page.locator(".hoe-soil[data-turned=true]").count(),3);assert.match(await page.locator("#hoe-progress").innerText(),/3 \/ 3/);assert(await page.locator("#fact").isVisible());
    await click(page,"#restart");assert.equal(await page.locator(".hoe-soil[data-turned=true]").count(),0);assert(!(await page.locator("#fact").isVisible()));
    // Basket: fill, transport and unload. Previous steps cannot be repeated.
    await click(page,'#menu button[data-tool="basket"]');await fit(page,"hands-on basket");
    assert(await page.locator("#basket-carry").isDisabled());assert(await page.locator("#basket-empty").isDisabled());
    for(const id of ["wood","vegetable","grass"]){await click(page,"#basket-"+id);assert(await page.locator("#basket-"+id).isDisabled())}
    assert.equal(await page.locator(".basket-weave span").count(),3);assert(!(await page.locator("#basket-carry").isDisabled()));assert(!(await page.locator("#fact").isVisible()));
    await click(page,"#basket-carry");assert.equal(await page.locator("#basket-model").getAttribute("data-arrived"),"true");assert(await page.locator("#basket-carry").isDisabled());
    await click(page,"#basket-empty");assert.equal(await page.locator(".basket-weave span").count(),0);assert.equal(await page.locator(".basket-unloaded span").count(),3);assert(await page.locator("#fact").isVisible());assert(await page.locator("#basket-empty").isDisabled());
    const farmViewport=page.viewportSize();await page.setViewportSize({width:320,height:720});await fit(page,"hands-on basket 320px");await click(page,'#menu button[data-tool="hoe"]');await fit(page,"hands-on hoe 320px");await page.setViewportSize(farmViewport);
    await click(page,'#menu button[data-tool="brush"]');await fit(page,"hands-on brush");assert(await page.locator("#brush-rub").isDisabled());assert(await page.locator("#brush-write").isDisabled());
    await click(page,"#brush-water");for(let i=0;i<3;i++)await click(page,"#brush-rub");assert(await page.locator("#brush-rub").isDisabled());await click(page,"#brush-dip");await click(page,"#brush-write");assert(await page.locator("#fact").isVisible());assert(await page.locator("#brush-write").isDisabled());
    await click(page,'#menu button[data-tool="chabudai"]');await fit(page,"hands-on chabudai");assert(await page.locator("#table-fold").isDisabled());await click(page,"#table-open");assert.equal(await page.locator(".table-room").getAttribute("data-folded"),"false");await click(page,"#table-set");assert.equal(await page.locator(".table-dish").count(),3);await click(page,"#table-clear");await click(page,"#table-fold");assert.equal(await page.locator(".table-room").getAttribute("data-folded"),"true");assert(await page.locator("#fact").isVisible());
    await click(page,'#menu button[data-tool="radio"]');await fit(page,"hands-on radio");assert(await page.locator("#radio-tune").isDisabled());await click(page,"#radio-power");await click(page,"#radio-next");assert(await page.locator("#radio-listen").isDisabled());await click(page,"#radio-next");await click(page,"#radio-listen");assert(await page.locator("#radio-listen").isDisabled());for(let i=0;i<3;i++)await click(page,"#radio-next");await click(page,"#radio-listen");for(let i=0;i<3;i++)await click(page,"#radio-next");await click(page,"#radio-listen");assert(await page.locator("#fact").isVisible());assert(await page.locator("#radio-tune").isDisabled());

    await click(page,'#menu button[data-tool="randoseru"]');await fit(page,"hands-on randoseru");assert(await page.locator("#pack-close").isDisabled());await click(page,"#pack-item-3");assert.equal(await page.locator(".pack-items span").count(),0);for(const i of [1,0,2])await click(page,"#pack-item-"+i);assert.equal(await page.locator(".pack-items span").count(),3);await click(page,"#pack-close");assert.equal(await page.locator("#pack-bag").getAttribute("data-closed"),"true");await click(page,"#pack-go");assert(await page.locator("#fact").isVisible());
    for(const [id,targets] of [["kendama",[2,0,1]],["otedama",[1,0,1]]]){
     await click(page,'#menu button[data-tool="'+id+'"]');await fit(page,"hands-on "+id);
     if(await page.locator("#"+id+"-slow").getAttribute("aria-pressed")!=="true")await click(page,"#"+id+"-slow");
     assert(await page.locator("#"+id+"-step").isDisabled());
     // Incorrect position/hand does not award a point or prevent retry.
     await click(page,"#"+id+"-launch");for(let i=0;i<4;i++)await click(page,"#"+id+"-step");
     if(id==="kendama"){await click(page,"#kendama-pos-0");await click(page,"#kendama-catch")}else await click(page,"#otedama-pos-0");
     assert.match(await page.locator("#"+id+"-progress").innerText(),/0 \/ 3/);assert(!(await page.locator("#fact").isVisible()));
     for(const [round,target] of targets.entries()){
      if(round===0)await click(page,"#"+id+"-field .toss-ball");else await click(page,"#"+id+"-launch");
      for(let i=0;i<4;i++)await click(page,"#"+id+"-step");
      const field=page.locator("#"+id+"-field");assert.equal(await field.getAttribute("data-phase"),"catch");
      if(round===0&&id==="kendama"){
       const cup=field.locator(".toss-cup");await field.scrollIntoViewIfNeeded();const f=await field.boundingBox(),c=await cup.boundingBox();assert(f&&c);
       const x=c.x+c.width/2,y=c.y+c.height/2;await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(f.x+f.width*.81,y,{steps:10});await page.mouse.up();
      }else if(round===0&&id==="otedama"){await field.locator(".toss-hand").nth(target).click()}
      else{await click(page,"#"+id+"-pos-"+target);if(id==="kendama")await click(page,"#kendama-catch")}
      assert.match(await page.locator("#"+id+"-progress").innerText(),new RegExp("成功："+(round+1)+" / 3"));
     }
     assert.match(await page.locator("#"+id+"-progress").innerText(),/3 \/ 3/);assert(await page.locator("#fact").isVisible());assert(await page.locator("#"+id+"-launch").isDisabled());
    }
    await click(page,'#menu button[data-tool="tv"]');await fit(page,"hands-on tv");assert(await page.locator("#tv-observe").isDisabled());await click(page,"#tv-power");
    for(let i=0;i<3;i++){await click(page,"#tv-channel-"+i);await click(page,"#tv-mono");assert.equal(await page.locator("#tv-scene").getAttribute("data-mode"),"mono");await click(page,"#tv-observe");assert(await page.locator("#tv-observe").isDisabled());await click(page,"#tv-color");assert.equal(await page.locator("#tv-scene").getAttribute("data-mode"),"color");await click(page,"#tv-observe")}
    assert(await page.locator("#fact").isVisible());assert.match(await page.locator("#tv-progress").innerText(),/6 \/ 6/);
    assert.equal(await page.locator('#menu button small').filter({hasText:"体験済み"}).count(),24);
    assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"24");
    assert(await page.locator("#passport-resume").isDisabled());
    assert.equal(await page.evaluate(()=>JSON.parse(sessionStorage.getItem("tsukumogami:activities:session:v1")).completed.length),24);
    // All 24 activities stay complete after leaving the page or reloading, but the current model starts fresh.
    await page.locator('a[href="./observe.html?tool=tv"]').click();await page.waitForURL("**/observe.html?tool=tv");
    await page.locator('#detail a[href="./hands-on.html?tool=tv"]').click();await page.waitForURL("**/hands-on.html?tool=tv");
    assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"24");assert(await page.locator("#passport-previous").isVisible());assert(!(await page.locator("#fact").isVisible()));
    await page.reload();assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"24");
    assert.deepEqual(await readState(page),before,"passport navigation does not modify exploration data");
    // Recomplete a model after returning so the existing all-complete follow-up assertions still exercise it.
    await click(page,"#tv-power");for(let i=0;i<3;i++){await click(page,"#tv-channel-"+i);await click(page,"#tv-mono");await click(page,"#tv-observe");await click(page,"#tv-color");await click(page,"#tv-observe")}
    // All tool experiences have completed in this same offline page. Verify the new reflection data matches the main game.
    const mainSource=await fs.readFile(path.join(root,"index.html"),"utf8");
    const life=JSON.parse(mainSource.match(/const LIFE_COMPARE=Object\.freeze\((\{[^\n]+\})\);/)[1]);
    const compareRows=await page.evaluate(()=>Object.fromEntries(Object.entries(activityComparisons).map(([id,c])=>[id,[c.same,c.old,c.now]])));
    assert.deepEqual(compareRows,life);
    for(const id of Object.keys(life)){
      await click(page,'#menu button[data-tool="'+id+'"]');assert(await page.locator("#comparison-toggle").isVisible());
      await click(page,"#comparison-toggle");await fit(page,"comparison "+id);
      const questions=await page.evaluate(id=>comparisonQuestions(byId.get(id)),id);
      assert.equal(questions.length,2);
      assert(await page.locator("#activity-compare .workshop-compare-pair img").evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));return imgs.every(i=>i.naturalWidth>0)}));
      if(id==="abacus"){for(const key of ["7","add","5","equals"])await click(page,'#activity-compare [data-calc-key="'+key+'"]');assert.equal(await page.locator("#activity-compare [data-calc-result]").innerText(),"12");await click(page,'#activity-compare [data-calc-key="clear"]');assert.equal(await page.locator("#activity-compare [data-calc-result]").innerText(),"0")}
      for(const [i,q] of questions.entries()){
        assert.equal(new Set(q.answers).size,3);
        const correct=page.locator('#activity-compare [data-question="'+i+'"]').getByRole("button",{name:q.correct,exact:true});
        if(!(await correct.isDisabled()))await correct.click();
        assert(await correct.isDisabled());
      }
      assert.match(await page.locator("#activity-compare-score").innerText(),/2 \/ 2/);
    }
    assert.match(await page.locator("#comparison-progress").innerText(),/24 \/ 24/);
    assert(await page.locator("#passport-compare").isDisabled());
    await page.reload();assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"24");assert.match(await page.locator("#comparison-progress").innerText(),/24 \/ 24/);
    await click(page,"#comparison-toggle");assert.match(await page.locator("#activity-compare-score").innerText(),/2 \/ 2/);
    assert(await page.locator("#activity-compare [data-question] button").evaluateAll(bs=>bs.every(b=>b.disabled)));
    assert.deepEqual(await readState(page),before,"all 24 comparison reflections preserve exploration data");
    // Re-enter TV and finish again so the original final-activity checks retain their meaning.
    await click(page,'#menu button[data-tool="tv"]');await click(page,"#tv-power");
    for(let i=0;i<3;i++){await click(page,"#tv-channel-"+i);await click(page,"#tv-mono");await click(page,"#tv-observe");await click(page,"#tv-color");await click(page,"#tv-observe")}

    assert(!(await page.locator("#activity-next").isVisible()));assert.match(await page.locator("#activity-next-message").innerText(),/全24種類/);
    for(const [chapter,count] of [[1,5],[2,6],[3,6],[4,7]])assert.match(await page.locator("#chapter-progress-"+chapter).innerText(),new RegExp(count+" / "+count));
    assert.equal(await page.locator("#menu button[data-tool]").count(),24);await click(page,"#activity-menu-return");assert(await page.locator('#menu button[data-tool="tv"]').evaluate(b=>document.activeElement===b));
    for(const id of ["brush","chabudai","radio","randoseru","kendama","otedama","tv"]){await click(page,'#menu button[data-tool="'+id+'"]');await page.locator('a[href="./worksheet.html?tool='+id+'"]').click();await page.waitForURL("**/worksheet.html?tool="+id);assert(await page.locator('#relatedActivities a[href="./hands-on.html?tool='+id+'"]').isVisible());await page.locator('#relatedActivities a[href="./observe.html?tool='+id+'"]').click();await page.waitForURL("**/observe.html?tool="+id);await page.locator('#detail a[href="./hands-on.html?tool='+id+'"]').click();await page.waitForURL("**/hands-on.html?tool="+id);assert.equal(await page.locator("#activity").getAttribute("data-tool"),id)}
    for(const id of ["icebox","senba","thresh","kama","andon","hibachi","iron","hoe","basket"]){await click(page,'#menu button[data-tool="'+id+'"]');await page.locator('a[href="./worksheet.html?tool='+id+'"]').click();await page.waitForURL("**/worksheet.html?tool="+id);assert(await page.locator('#relatedActivities a[href="./hands-on.html?tool='+id+'"]').isVisible());await page.locator('#relatedActivities a[href="./observe.html?tool='+id+'"]').click();await page.waitForURL("**/observe.html?tool="+id);await page.locator('#detail a[href="./hands-on.html?tool='+id+'"]').click();await page.waitForURL("**/hands-on.html?tool="+id);assert.equal(await page.locator("#activity").getAttribute("data-tool"),id)}await click(page,'#menu button[data-tool="phone"]');
    await page.locator('a[href="./worksheet.html?tool=phone"]').click();await page.waitForURL("**/worksheet.html?tool=phone");assert(await page.locator('#relatedActivities a[href="./hands-on.html?tool=phone"]').isVisible());
    await page.locator('#relatedActivities a[href="./observe.html?tool=phone"]').click();await page.waitForURL("**/observe.html?tool=phone");await page.locator('#detail a[href="./hands-on.html?tool=phone"]').click();await page.waitForURL("**/hands-on.html?tool=phone");assert.equal(await page.locator("#activity").getAttribute("data-tool"),"phone");
    await click(page,'#menu button[data-tool="sewing"]');await page.locator('a[href="./worksheet.html?tool=sewing"]').click();await page.waitForURL("**/worksheet.html?tool=sewing");assert(await page.locator('#relatedActivities a[href="./hands-on.html?tool=sewing"]').isVisible());await page.locator('#relatedActivities a[href="./observe.html?tool=sewing"]').click();await page.waitForURL("**/observe.html?tool=sewing");await page.locator('#detail a[href="./hands-on.html?tool=sewing"]').click();await page.waitForURL("**/hands-on.html?tool=sewing");assert.equal(await page.locator("#activity").getAttribute("data-tool"),"sewing");await click(page,'#menu button[data-tool="gramophone"]');
    await page.locator('a[href="./worksheet.html?tool=gramophone"]').click();await page.waitForURL("**/worksheet.html?tool=gramophone");assert(await page.locator('#relatedActivities a[href="./hands-on.html?tool=gramophone"]').isVisible());
    await page.locator('#relatedActivities a[href="./observe.html?tool=gramophone"]').click();await page.waitForURL("**/observe.html?tool=gramophone");assert(await page.locator('#detail a[href="./hands-on.html?tool=gramophone"]').isVisible());
    await page.locator('#detail a[href="./hands-on.html?tool=gramophone"]').click();await page.waitForURL("**/hands-on.html?tool=gramophone");assert.equal(await page.locator("#activity").getAttribute("data-tool"),"gramophone");
    await click(page,'#menu button[data-tool="tomi"]');await page.locator('a[href="./worksheet.html?tool=tomi"]').click();await page.waitForURL("**/worksheet.html?tool=tomi");assert(await page.locator('#relatedActivities a[href="./hands-on.html?tool=tomi"]').isVisible());
    await page.locator('#relatedActivities a[href="./observe.html?tool=tomi"]').click();await page.waitForURL("**/observe.html?tool=tomi");await page.locator('#detail a[href="./hands-on.html?tool=tomi"]').click();await page.waitForURL("**/hands-on.html?tool=tomi");assert.equal(await page.locator("#activity").getAttribute("data-tool"),"tomi");await click(page,'#menu button[data-tool="abacus"]');
    await page.locator('a[href="./worksheet.html?tool=abacus"]').click();await page.waitForURL("**/worksheet.html?tool=abacus");assert(await page.locator('#relatedActivities a[href="./hands-on.html?tool=abacus"]').isVisible());
    await page.locator('#relatedActivities a[href="./observe.html?tool=abacus"]').click();await page.waitForURL("**/observe.html?tool=abacus");assert(await page.locator('#detail a[href="./hands-on.html?tool=abacus"]').isVisible());
    await page.locator('#detail a[href="./hands-on.html?tool=abacus"]').click();await page.waitForURL("**/hands-on.html?tool=abacus");assert.equal(await page.locator("#activity").getAttribute("data-tool"),"abacus");
    await click(page,'#menu button[data-tool="mill"]');assert.deepEqual(await readState(page),before,"hands-on models preserve existing save");
    await page.locator('a[href="./worksheet.html?tool=mill"]').click();await page.waitForURL("**/worksheet.html?tool=mill");assert(await page.locator('#relatedActivities a[href="./hands-on.html?tool=mill"]').isVisible());
    // Separate test-only record in this isolated browser context; production/user records are not accessed.
    const spiritSeed=JSON.stringify({collected:["kama"],clues:{kama:[0,1]},activeChapter:1,museumWing:1});
    await page.evaluate(seed=>localStorage.setItem("tsukumogami:v1",seed),spiritSeed);
    const rawRecord=()=>page.evaluate(()=>localStorage.getItem("tsukumogami:v1"));
    await page.goto(url+"index.html?memory=kama");assert.equal(await page.evaluate(()=>view),"detail");
    assert(await page.locator('#app a[data-workshop="kama"]').isVisible());
    await page.locator('#app a[data-workshop="kama"]').click();await page.waitForURL("**/hands-on.html?tool=kama");
    assert.equal(await page.locator("#activity-spirit").getAttribute("data-known"),"true");
    assert.equal(await page.locator("#activity-spirit img").getAttribute("src"),"./assets/restored-kama.webp");
    assert(await page.locator("#activity-spirit img").evaluate(async im=>{await im.decode();return im.naturalWidth>0}));
    const introSpirit=await page.locator(".spirit-copy p").innerText();for(const i of [0,1,2])await click(page,"#kama-spot-"+i);
    assert(await page.locator("#fact").isVisible());assert.equal(await page.locator("#activity-spirit").getAttribute("data-complete"),"true");assert.notEqual(await page.locator(".spirit-copy p").innerText(),introSpirit);
    assert.equal(await rawRecord(),spiritSeed,"activity and completion do not write exploration data");
    assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"24");assert.match(await page.locator("#comparison-progress").innerText(),/24 \/ 24/);
    await click(page,"#passport-reset");assert(await page.locator("#passport-confirm").isVisible());await click(page,"#passport-cancel-reset");assert(!(await page.locator("#passport-confirm").isVisible()));assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"24");
    await click(page,"#passport-reset");await click(page,"#passport-confirm-reset");assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"0");assert.match(await page.locator("#comparison-progress").innerText(),/0 \/ 24/);assert.equal(await rawRecord(),spiritSeed);assert(await page.locator("#passport-reset").isDisabled());
    await click(page,"#passport-resume");assert.equal(await page.locator("#activity").getAttribute("data-tool"),"kama");
    for(const i of [0,1,2])await click(page,"#kama-spot-"+i);
    assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"1");await page.reload();assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"1");assert(await page.locator("#passport-previous").isVisible());
    await click(page,"#passport-compare");assert.equal(await page.locator("#activity").getAttribute("data-tool"),"kama");assert(await page.locator("#activity-compare").isVisible());
    const first=await page.evaluate(()=>comparisonQuestions(byId.get("kama"))[0].correct);await page.locator('#activity-compare [data-question="0"]').getByRole("button",{name:first,exact:true}).click();
    assert.equal(await page.evaluate(()=>document.activeElement?.closest("[data-question]")?.dataset.question),"1","correct answer focuses the remaining comparison question");
    await page.reload();await click(page,"#passport-compare");assert.match(await page.locator("#activity-compare-score").innerText(),/1 \/ 2/);
    const second=await page.evaluate(()=>comparisonQuestions(byId.get("kama"))[1].correct);
    assert(await page.locator("#activity-follow").isHidden(),"resuming comparison does not repeat the tool experience");
    await page.locator('#activity-compare [data-question="1"]').getByRole("button",{name:second,exact:true}).focus();await page.keyboard.press("Enter");
    assert.match(await page.locator("#comparison-progress").innerText(),/1 \/ 24/);
    assert.equal(await page.evaluate(()=>document.activeElement?.id),"comparison-toggle","resumed comparison finishes on a visible control");
    await page.keyboard.press("Enter");assert(await page.locator("#activity-compare").isHidden(),"keyboard can close comparison after the final answer");
    await click(page,"#passport-resume");assert.equal(await page.locator("#activity").getAttribute("data-tool"),"wash");assert.equal(await rawRecord(),spiritSeed);await click(page,'#menu button[data-tool="kama"]');
    await page.locator("#spirit-memory-link").click();await page.waitForURL("**/index.html?memory=kama");assert.equal(await page.evaluate(()=>view),"detail");assert.equal(await rawRecord(),spiritSeed);
    await page.goto(url+"hands-on.html?tool=wash");assert.equal(await page.locator("#activity-spirit").getAttribute("data-known"),"false");assert.equal(await page.locator("#activity-spirit img").count(),0);assert(!(await page.locator("#activity-spirit").innerText()).includes("ゴシゴシ坊"));
    await page.locator("#spirit-memory-link").click();await page.waitForURL("**/index.html?explore=wash");assert.deepEqual(await page.evaluate(()=>({view,id:current.id,step})),{view:"room",id:"wash",step:"search"});assert.equal(await rawRecord(),spiritSeed);
    await page.goto(url+"hands-on.html?tool=tv");assert.equal(await page.locator("#activity-spirit").getAttribute("data-known"),"false");assert.match(await page.locator("#spirit-memory-link").innerText(),/探索できる場所/);
    await page.locator("#spirit-memory-link").click();await page.waitForURL("**/index.html?explore=tv");assert.equal(await page.evaluate(()=>view),"map");assert.equal(await rawRecord(),spiritSeed);
    await page.goto(url+"index.html?memory=tv");assert.equal(await page.evaluate(()=>view),"map");assert(!(await page.locator('#app a[data-workshop="tv"]').count()));assert.equal(await rawRecord(),spiritSeed);
    await page.goto(url+"index.html?memory=unknown");assert.equal(await page.evaluate(()=>view),"home");assert.equal(await rawRecord(),spiritSeed);
    await page.evaluate(()=>localStorage.setItem("tsukumogami:v1","{broken"));await page.goto(url+"hands-on.html?tool=kama");assert.equal(await page.locator("#activity-spirit").getAttribute("data-known"),"false");assert.equal(await rawRecord(),"{broken");
    // Reject unknown IDs, de-duplicate known IDs and tolerate malformed tab records.
    await page.evaluate(()=>sessionStorage.setItem("tsukumogami:activities:session:v1",JSON.stringify({version:1,completed:["kama","kama","not-a-tool",123],compared:[["kama",[0,0,1,8]],["wash",[0,1]],["not-a-tool",[0,1]]]})));await page.reload();assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"1");assert.match(await page.locator("#comparison-progress").innerText(),/1 \/ 24/);assert.equal(await rawRecord(),"{broken");
    await page.evaluate(()=>sessionStorage.setItem("tsukumogami:activities:session:v1","{bad"));await page.reload();assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"0");assert.equal(await rawRecord(),"{broken");
    // A malformed, oversized or future-version passport is never replaced by practice or reset.
    for(const raw of ["{bad",JSON.stringify({version:2,completed:["radio"],future:"keep"}),"x".repeat(8193)]){
     await page.evaluate(value=>sessionStorage.setItem("tsukumogami:activities:session:v1",value),raw);await page.reload();
     for(const i of [0,1,2])await click(page,"#kama-spot-"+i);
     assert(await page.locator("#fact").isVisible());assert.equal(await page.locator("#gallery-progress").getAttribute("value"),"1");
     assert.match(await page.locator("#passport-note").textContent(),/元の記録は上書きせず/);
     assert.equal(await page.evaluate(()=>sessionStorage.getItem("tsukumogami:activities:session:v1")),raw);
     await click(page,"#passport-reset");await click(page,"#passport-confirm-reset");
     assert.match(await page.locator("#passport-feedback").textContent(),/表示だけ/);
     assert.equal(await page.evaluate(()=>sessionStorage.getItem("tsukumogami:activities:session:v1")),raw);
    }
    const other=await context.newPage();try{await other.goto(url+"hands-on.html?tool=kama");assert.equal(await other.locator("#gallery-progress").getAttribute("value"),"0")}finally{await other.close()}
    assert.deepEqual(errors,[],"worksheet, practice, observation and hands-on page errors");
    console.log("PASS worksheets: 24 comparisons, 6 timelines, 4 life maps, 24 tool cards, museum draft, twelve A4 samples, offline");
   }finally{await context.close()}
  }

  // rc.115: stale-tab writes, reset and recovery protection in an isolated browser context.
  {
   const context=await browser.newContext({serviceWorkers:"block",acceptDownloads:true});
   const a=await context.newPage(),b=await context.newPage(),errors=[];
   a.on("pageerror",e=>errors.push(e.message));b.on("pageerror",e=>errors.push(e.message));
   a.on("dialog",d=>d.accept());b.on("dialog",d=>d.accept());
   try{
    await a.goto(url+"index.html");await b.goto(url+"index.html");
    const key="tsukumogami:v1",raw=()=>a.evaluate(k=>localStorage.getItem(k),key);
    await click(a,'header [data-view="settings"]');await click(b,'header [data-view="settings"]');
    await a.locator('[data-setting="bright"]').check();const latest=await raw();assert.equal(JSON.parse(latest).bright,true);
    await b.locator('[data-setting="calm"]').check();assert.equal(await raw(),latest,"stale tab cannot overwrite another tab");
    assert.match(await b.locator("#app").innerText(),/別の画面で記録が変更されました/);
    await click(b,'[data-act="reset"]');assert.equal(await raw(),latest,"stale reset cannot overwrite another tab");
    const exported=b.waitForEvent("download");await click(b,'[data-act="backup-raw"]');const download=await exported;assert.equal(download.suggestedFilename(),"tsukumogami-protected-record.json");assert.equal(await raw(),latest);
    await b.reload();await click(b,'header [data-view="settings"]');await b.locator('[data-setting="calm"]').check();const current=await raw();assert.equal(JSON.parse(current).bright,true);assert.equal(JSON.parse(current).calm,true);
    // A second damaged record must not overwrite the first recovery copy.
    await a.evaluate(k=>{localStorage.setItem(k,"{bad-second");localStorage.setItem(k+":recovery","{bad-first")},key);await a.reload();await click(a,'header [data-view="settings"]');await a.locator('[data-setting="bright"]').check();assert.equal(await raw(),"{bad-second");assert.equal(await a.evaluate(k=>localStorage.getItem(k+":recovery"),key),"{bad-first");assert.match(await a.locator("#app").innerText(),/復旧用記録が残っている/);
    for(const value of [JSON.stringify({version:2,collected:["kama"],future:"keep"}),"x".repeat(262145)]){
     await a.evaluate(({key,value})=>localStorage.setItem(key,value),{key,value});await a.reload();await click(a,'header [data-view="settings"]');await a.locator('[data-setting="sound"]').check();assert.equal(await raw(),value);assert.ok(await a.locator('[data-act="backup-raw"]').isVisible());
    }
    assert.deepEqual(errors,[]);console.log("PASS record protection: stale tabs, reset, raw export, recovery collision, future and oversized saves");
   }finally{await context.close()}
  }

  // Isolated route simulation: no actual HTTP requests to the production site.
  {
   const guardContext=await browser.newContext({serviceWorkers:"block"});
   const httpURL="http://manabitane.jp/tsukumogami-tankentai/",httpsURL="https://manabitane.jp/tsukumogami-tankentai/";
   const oldRecord=JSON.stringify({collected:["kama"],clues:{kama:[0,1]}});
   const appSource=await fs.readFile(path.join(root,"index.html"),"utf8");
   let httpServed=false,httpsReached=false;
   await guardContext.addInitScript(({httpURL,oldRecord})=>{if(location.href===httpURL)localStorage.setItem("tsukumogami:v1",oldRecord)},{httpURL,oldRecord});
   await guardContext.route("**/*",async route=>{
    const target=route.request().url();
    if(target===httpURL&&route.request().isNavigationRequest()){
     httpServed=true;await route.fulfill({status:200,contentType:"text/html; charset=utf-8",body:appSource});
    }else if(target===httpsURL&&route.request().isNavigationRequest()){
     httpsReached=true;await route.fulfill({status:200,contentType:"text/html; charset=utf-8",body:'<!doctype html><title>HTTPS destination</title><main id="guard-destination">OK</main>'});
    }else await route.abort();
   });
   const guardPage=await guardContext.newPage();
   try{
    await guardPage.goto(httpURL,{waitUntil:"commit"});
    await guardPage.waitForURL(httpsURL,{waitUntil:"domcontentloaded",timeout:15000});
    assert(httpServed&&httpsReached,"HTTP document redirected to canonical HTTPS");
    assert(await guardPage.locator("#guard-destination").isVisible());
    const stored=await guardContext.storageState();
    const old=stored.origins.find(o=>o.origin==="http://manabitane.jp")?.localStorage.find(x=>x.name==="tsukumogami:v1");
    assert.equal(old?.value,oldRecord,"HTTP learning record is not modified or deleted");
    console.log("PASS application HTTP entry recovery (not server enforcement)");
   }finally{await guardContext.close()}
  }

  // Number-free searching uses real scene coordinates, including overlapping touch areas.
  {
   const context=await browser.newContext({viewport:{width:320,height:720},locale:"ja-JP",hasTouch:true,reducedMotion:"reduce"});
   const page=await context.newPage(),errors=[];page.on("pageerror",err=>errors.push(String(err)));
   const rawRecord=()=>page.evaluate(()=>localStorage.getItem("tsukumogami:v1"));
   const openFixture=async id=>{
    // Unlock only preceding chapters in this isolated profile; leave the target undiscovered.
    await page.evaluate(id=>{const t=DATA.find(x=>x.id===id);state=normalize({collected:DATA.filter(x=>x.chapter<t.chapter).map(x=>x.id),activeChapter:t.chapter,ruby:false});save();view="map";render()},id);
    await click(page,'button[data-room="'+id+'"]');
    await page.waitForFunction(id=>{const i=document.querySelector('[data-search-scene] img[data-art-path="assets/room-'+id+'.webp"]');return i?.complete&&i.naturalWidth>0},id);
   };
   try{
    await page.goto(url);await page.waitForFunction(n=>APPROVED_ASSETS.size===n,production.assets.length);
    for(const id of toolIds){
     await openFixture(id);
     assert.equal(await page.locator("[data-search-scene] .search-target").count(),2,id+" has two searchable areas");
     assert.equal(await page.locator("[data-search-scene] .spot-number").count(),0,id+" does not expose number markers");
     const invisible=await page.locator(".search-target").evaluateAll(bs=>bs.every(b=>{const s=getComputedStyle(b);return /^(transparent|rgba\(0, 0, 0, 0\))$/.test(s.backgroundColor)&&s.boxShadow==="none"}));
     assert(invisible,id+" does not reveal the target before discovery");
     if(id==="kama"){
      const before=await rawRecord();const zoom=page.locator('[data-art-zoom="room"]');await zoom.click();assert(await page.locator("#art-viewer").isVisible());await page.waitForFunction(()=>{const im=document.getElementById("art-viewer-image");return im?.complete&&im.naturalWidth>0&&im.getAttribute("src").endsWith("room-kama.webp")});assert.equal(await page.locator("#art-viewer .search-target").count(),0);await click(page,'#art-viewer [data-art-scale="zoom"]');assert(await page.locator(".art-viewer-stage").evaluate(e=>e.scrollWidth>e.clientWidth));await page.keyboard.press("Escape");await waitFor(page,()=>!document.getElementById("art-viewer").open);assert.equal(await page.evaluate(()=>document.activeElement.dataset.artZoom),"room");assert.equal(await rawRecord(),before,"room viewing does not save clues");await page.locator("[data-search-scene]").scrollIntoViewIfNeeded();
      const r=await page.locator("[data-search-scene]").boundingBox();
      await page.touchscreen.tap(r.x+5,r.y+5);
      assert.equal(await rawRecord(),before,"a missed tap does not write exploration data");
      assert((await page.locator("#search-feedback").innerText()).trim(),"a missed tap gives feedback");
      await click(page,"#search-hint");assert.equal(await page.locator(".search-target.is-hinted").count(),0,"first hint does not mark the answer");
      await click(page,"#search-hint");assert.equal(await page.locator(".search-target.is-hinted").count(),1,"second hint highlights only one missing clue");
      assert.equal(await rawRecord(),before,"asking for hints does not write exploration data");
     }
     const before=await readState(page),order=id==="phone"?[1,0]:[0,1];
     await findClueAt(page,order[0],true);
     assert.deepEqual((await readState(page)).clues[id],[order[0]],id+" touch selects only the closest clue");
     assert(await page.locator('[data-act="encounter"]').isDisabled(),id+" still needs its second clue");
     const once=await rawRecord();await findClueAt(page,order[0],true);assert.equal(await rawRecord(),once,id+" repeated tap preserves the same record");
     await findClueAt(page,order[1],true);
     assert.deepEqual(await readState(page),{...before,clues:{...before.clues,[id]:order}},id+" changes only the target room's clue list");
     assert(!(await page.locator('[data-act="encounter"]').isDisabled()),id+" both clues enable the encounter");
     await fit(page,id+" number-free search at 320px");
     if(id==="phone")await shot(page,"320-phone-search");
    }
    await openFixture("kama");
    await click(page,".search-support summary");
    await click(page,'[data-place="tray"][data-clue="0"]');
    assert(await page.locator(".search-support").evaluate(e=>e.open),"assistance stays open after discovering a clue");
    assert.deepEqual(await page.evaluate(()=>({place:document.activeElement.dataset.place,clue:document.activeElement.dataset.clue})),{place:"tray",clue:"0"},"assistance keeps focus on the used visible control");
    await page.locator('[data-place="tray"][data-clue="1"]').focus();await page.keyboard.press("Enter");
    assert.deepEqual((await readState(page)).clues.kama,[0,1],"keyboard assistance discovers both clues");
    const beforeReload=await rawRecord();await page.reload();
    assert.equal(await rawRecord(),beforeReload,"search discoveries survive reload without migrating the save");
    await click(page,'.adventure-guide [data-resume-room="kama"]');
    assert.equal(await page.locator("[data-search-scene] .search-target.found").count(),2,"restored clues remain marked on the painting");
    assert(!(await page.locator('[data-act="encounter"]').isDisabled()));
    assert.deepEqual(errors,[],"number-free exploration page errors");
    console.log("PASS number-free exploration: 24 rooms, narrow touch targets, misses, hints, assistance, keyboard and unchanged save schema");
   }finally{await context.close()}
  }

  for(const viewport of [{width:390,height:844},{width:768,height:1024},{width:1366,height:768}]){
   const tag=String(viewport.width);
   const context=await browser.newContext({viewport,locale:"ja-JP",reducedMotion:"reduce",acceptDownloads:true});
   const page=await context.newPage(), errors=[];
   page.on("pageerror",err=>errors.push(String(err)));
   page.on("dialog",d=>d.accept());
   await page.goto(url);
   await waitFor(page,()=>document.querySelector("#app h1"));
   await page.waitForFunction(n=>APPROVED_ASSETS.size===n,production.assets.length,{timeout:15000});
   await waitFor(page,()=>{const i=document.querySelector('img[data-art-path="assets/title.webp"]');return i&&i.complete&&i.naturalWidth>0&&i.closest(".asset-frame").classList.contains("loaded")});
   assert.equal(await page.locator('img[data-art-path="assets/title.webp"]').getAttribute("fetchpriority"),"high","title artwork priority");
   assert.equal(await page.locator('img[data-art-path="assets/title.webp"]').getAttribute("loading"),"eager");
   if(viewport.width===390){
    const decoded=await page.evaluate(async m=>{const results=[];for(const p of m.assets){const i=new Image();i.src=p;await i.decode();results.push({path:p,width:i.naturalWidth,height:i.naturalHeight})}return results},production);
    assert.equal(decoded.length,production.assets.length);
    for(const x of decoded){assert(x.width>0&&x.height>0);if(x.path.startsWith("assets/room-")){const id=x.path.slice(12,-5);assert.equal(x.width,production.rooms[id].width);assert.equal(x.height,production.rooms[id].height)}}
    console.log("PASS decoded every published WebP: "+decoded.length);
   }
   if(viewport.width===390){
    const evolutionArt=await page.evaluate(()=>{
     const rows=[];for(const e of EVOLUTIONS)for(const step of e.steps){const wrap=document.createElement("div");wrap.innerHTML=evolutionIcon(step);rows.push({icon:step.icon,path:wrap.querySelector("img[data-art-path]")?.dataset.artPath||null,fallback:!!wrap.querySelector("svg")})}return rows;
    });
    const expected={twin:"tool-twin-washer",lamp:"tool-oil-lamp",pushphone:"tool-push-phone",fridge1:"tool-electric-fridge",tsurube:"tool-well-bucket",pump:"tool-hand-pump",tap:"tool-water-tap",auto:"modern-wash",bulb:"modern-andon",combine:"modern-senba",smartphone:"modern-phone",fridge2:"modern-icebox"};
    assert.equal(evolutionArt.length,18);
    for(const row of evolutionArt){const target=expected[row.icon];if(!target)continue;const file="assets/"+target+".webp";assert.equal(row.path,production.assets.includes(file)?file:null,"timeline artwork "+row.icon);assert(row.fallback,"timeline keeps fallback "+row.icon)}
   }
   assert.equal(await page.locator('header button[data-view="home"]').getAttribute("aria-current"),"page");
   assert.equal(await page.locator('.adventure-guide [data-resume-room]').getAttribute("data-resume-room"),"kama");
   // Master v2.3: real hit targets and action destinations, not just CSS presence.
   const initialViewport=page.viewportSize();
   if(viewport.width===390){
    for(const size of [{width:320,height:568},{width:375,height:667},{width:390,height:844},{width:768,height:1024},{width:1024,height:768},{width:1440,height:900},{width:844,height:390}]){
     await page.setViewportSize(size);
     await fit(page,"home CTA "+size.width+"x"+size.height);
     const metrics=await page.locator(".home-entries button.action-card").evaluateAll(cards=>cards.map(el=>{
      const r=el.getBoundingClientRect(),s=getComputedStyle(el),copy=el.querySelector(".action-copy"),desc=copy.querySelector("small");
      return {width:r.width,height:r.height,top:r.top,bottom:r.bottom,left:r.left,right:r.right,font:parseFloat(getComputedStyle(desc).fontSize),primary:el.classList.contains("primary"),overflow:copy.scrollWidth>copy.clientWidth+2,label:copy.innerText,colors:[s.color,s.backgroundColor,getComputedStyle(desc).color]};
     }));
     assert.equal(metrics.length,4,"four purpose-led entrances");
     assert.equal(metrics.filter(m=>m.primary).length,1,"one primary entrance");
     assert(metrics.every(m=>m.width>=48&&m.height>=56&&m.font>=16&&!m.overflow&&m.label.trim()),"usable CTA geometry "+JSON.stringify(metrics));
     for(let i=0;i<metrics.length;i++)for(let j=i+1;j<metrics.length;j++){const a=metrics[i],b=metrics[j];const xGap=Math.max(b.left-a.right,a.left-b.right),yGap=Math.max(b.top-a.bottom,a.top-b.bottom);assert(Math.max(xGap,yGap)>=7.5,"action cards separated");}
     if(size.height>=568)assert(metrics[0].bottom<=size.height,"primary entrance visible before scrolling "+JSON.stringify(metrics[0]));
     await shot(page,"cta-"+size.width+"x"+size.height);
    }
    await page.setViewportSize(initialViewport);
    const stateBefore=await readState(page);
    const primary=page.locator(".home-guide button.action-card");
    await primary.focus();
    assert(await primary.evaluate(el=>el.matches(":focus-visible")&&getComputedStyle(el).outlineStyle!=="none"),"visible keyboard focus");
    await page.keyboard.press("Enter");
    assert(await page.locator('button[data-act="encounter"]').isDisabled(),"primary starts exploration in one operation");
    await click(page,'header button[data-view="home"]');
    await click(page,'.home-action-grid button[data-view="map"]');
    assert(await page.locator('button[data-room="kama"]').isVisible(),"map entrance");
    await click(page,'header button[data-view="home"]');
    await click(page,'.home-action-grid button[data-view="book"]');
    assert(await page.locator('.book-controls').isVisible(),"book entrance");
    await click(page,'header button[data-view="home"]');
    assert.deepEqual((await readState(page))?.collected||[],stateBefore?.collected||[],"navigation must not award a discovery");
    // Remove a card illustration in this isolated browser; the labeled CTA must remain usable.
    const card=page.locator('.home-action-grid button[data-view="museum"]');
    await card.locator('.action-art').evaluate(el=>el.replaceChildren());
    assert(await card.isVisible());
    assert((await card.innerText()).includes("資料館"));
    await card.click();
    assert(await page.locator(".museum-stage").isVisible(),"museum CTA survives absent artwork");
    await click(page,'header button[data-view="home"]');
   }
   await checkActionCards(page,".home-entries button.action-card",4,"home CTA");
   assert.equal(await page.locator(".journal-chapter").count(),4);
   assert.equal(await page.locator(".journal-lamps span").count(),24);
   assert.equal(await page.locator(".journal-lamps .lit").count(),0);
   assert.equal(await page.locator(".chapter-journal img").count(),0,"journal does not spoil undiscovered portraits");
   await shot(page,tag+"-title");
   await click(page,'#app button[data-view="museum"]');
   await waitFor(page,()=>{const i=document.querySelector('img[data-art-path="assets/museum.webp"]');return i&&i.complete&&i.naturalWidth>0});
   await checkActionCards(page,".museum-actions.illustrated-actions button.action-card",4,"museum action cards");
   await checkActionCards(page,".museum .chapter-card",4,"museum chapter cards");
   assert.equal(await page.locator(".museum .chapter-card:disabled").count(),3);
   assert((await page.locator('.museum .chapter-card[data-wing="2"]').innerText()).includes("未解放"));
   assert.equal(await page.locator('.museum .adventure-guide button.primary').count(),1);
   if(viewport.width===390){
    for(const [dest,marker] of [["book",".book-controls"],["friends",".friend-grid"],["memories",".memory-grid"]]){
     await click(page,'.museum-actions button[data-view="'+dest+'"]');
     if(dest==="memories"){assert(await page.locator("#app h2").isVisible());assert.equal(await page.evaluate(()=>view),"memories");}
     else assert(await page.locator(marker).isVisible(),dest+" museum destination");
     await click(page,'header button[data-view="museum"]');
    }
   }
   await shot(page,tag+"-museum");
   await click(page,'header button[data-view="map"]');
   assert(await page.locator('button[data-chapter="2"]').isDisabled());
   await checkActionCards(page,".chapter-tabs.illustrated-chapters button.chapter-card",4,"map chapter cards");
   assert.equal(await page.locator('.chapter-card[aria-pressed="true"]').count(),1,"selected chapter");
   assert((await page.locator('button[data-chapter="2"]').innerText()).includes("未解放"));
   assert((await page.locator('button[data-room="kama"] .room-action').innerText()).includes("ここを調べる"));
   await shot(page,tag+"-map-cta");
   await click(page,'button[data-room="kama"]');
   assert(await page.locator('button[data-act="encounter"]').isDisabled());
   assert.equal(await page.locator('.room-steps [aria-current="step"]').count(),1);
   assert((await page.locator('.room-steps [aria-current="step"]').innerText()).includes("1"));
   assert.equal(await page.locator(".evidence-list .is-found").count(),0,"no clues revealed in advance");
   const clueTexts=await page.evaluate(()=>[...DATA[0].clues,...DATA[0].spots]);
   for(const text of clueTexts)assert(!(await page.locator(".evidence-notebook").innerText()).includes(text),"unfound clue is hidden");
   assert.equal(await page.locator(".search-support").getAttribute("open"),null,"assistance starts closed");
   assert.equal(await page.locator("[data-search-scene] .spot-number").count(),0,"painting has no numbered locations");
   assert.equal(await page.locator("[data-search-scene] .is-hinted").count(),0,"locations are not highlighted before asking");
   await findClueAt(page,1);
   assert.equal(await page.locator('[data-evidence="1"].is-found').count(),1);
   assert.equal(await page.locator('[data-evidence="0"].is-found').count(),0);
   assert.equal(await page.locator('[data-evidence-pip="1"].lit').count(),1,"second clue first");
   assert.equal(await page.locator('[data-evidence-pip="0"].lit').count(),0);
   assert((await page.locator(".evidence-meter").innerText()).includes("1 / 2"));
   assert(await page.locator('button[data-act="encounter"]').isDisabled());
   assert.equal(await page.locator('[data-clue="1"].found').count(),2,"marker and tray agree");
   await findClueAt(page,1);
   assert.deepEqual((await readState(page)).clues.kama,[1],"repeated inspection does not duplicate clues");
   await click(page,'header button[data-view="map"]');
   assert.equal(await page.locator('header button[data-view="map"]').getAttribute("aria-current"),"page");
   assert(await page.locator('button[data-room="kama"].in-progress').count());
   assert.equal(await page.locator('.adventure-guide [data-resume-room]').getAttribute("data-resume-room"),"kama");
   await click(page,'.adventure-guide [data-resume-room="kama"]');
   assert.deepEqual((await readState(page)).clues.kama,[1],"resume preserves clues");
   assert.equal(await page.locator('[data-evidence="1"].is-found').count(),1);
   await page.locator('button[data-clue="0"][data-place="marker"]').focus();await page.keyboard.press("Enter");
   assert.equal(await page.locator(".evidence-list .is-found").count(),2);
   assert(!(await page.locator('button[data-act="encounter"]').isDisabled()));
   if(viewport.width===390){await page.setViewportSize({width:320,height:720});await shot(page,"320-evidence-notebook");await page.setViewportSize(viewport);}
   await waitFor(page,()=>{const i=document.querySelector('img[data-art-path="assets/room-kama.webp"]');return i&&i.complete&&i.naturalWidth>0});
   await shot(page,tag+"-explore");
   await click(page,'button[data-act="encounter"]');
   assert.equal(await page.locator('.room-steps .is-done').count(),1);
   await page.waitForFunction(()=>{const i=document.querySelector('.scene .spirit img[data-art-path="assets/yokai-kama.webp"]');return i&&i.complete&&i.naturalWidth===512});
   assert.equal(await page.locator('.scene .spirit img[data-art-path="assets/restored-kama.webp"]').count(),0,"encounter does not reveal recovered art");
   const answer=await page.evaluate(()=>({identity:DATA[0].options.indexOf(DATA[0].tool),usage:DATA[0].answer}));
   assert.equal(await page.locator(".evidence-list .is-found").count(),2,"clues remain available in identity quiz");
   const incorrect=(answer.identity+1)%3;
   await click(page,'button[data-answer="'+incorrect+'"]');
   assert(await page.locator('button[data-answer="'+incorrect+'"]').isDisabled());
   assert((await page.locator(".quiz-feedback").innerText()).includes("もう一度"));
   assert.equal(await page.locator(".evidence-list .is-found").count(),2,"wrong answer keeps evidence");
   assert.equal((await readState(page)).collected.length,0,"wrong answer does not award a discovery");
   await shot(page,tag+"-reasoning-feedback");
   await click(page,'button[data-answer="'+answer.identity+'"]');
   assert.equal(await page.locator('.room-steps .is-done').count(),2);
   assert.equal(await page.locator(".evidence-list .is-found").count(),2,"evidence remains available in usage quiz");
   assert(await page.locator(".choices button.answer-choice").evaluateAll(els=>els.every(el=>el.getBoundingClientRect().height>=56&&parseFloat(getComputedStyle(el).fontSize)>=18)));
   await click(page,'button[data-answer="'+answer.usage+'"]');
   assert((await readState(page)).collected.includes("kama"));
   await page.waitForFunction(()=>{const i=document.querySelector('.portrait-panel[data-portrait-panel="restored"]:not([hidden]) img[data-art-path="assets/restored-kama.webp"]');return i&&i.complete&&i.naturalWidth===512&&i.naturalHeight===512});
   assert.equal(await page.locator('[data-portrait-choice="restored"]').getAttribute("aria-pressed"),"true");
   assert.equal(await page.locator(".recovery-summary").count(),1,"first regular discovery card");
   assert.equal(await page.locator("[data-recovery-pair='kama']").count(),1);assert.equal(await page.locator(".recovery-portraits img").count(),2);assert.equal(await page.locator(".recovery-after .recovery-art").evaluate(e=>getComputedStyle(e).animationName),"none","reduced motion on recovery portraits");
   assert((await page.locator(".recovery-summary").innerText()).includes("1 / 24"),"first discovery count");
   assert((await page.locator(".discovery-chapter").innerText()).includes("1 / 5"),"chapter-specific discovery count");
   assert.equal(await page.locator(".discovery-stamp").evaluate(e=>getComputedStyle(e).animationName),"none","system reduced motion is respected");
   const beforeRender=await readState(page);
   await page.evaluate(()=>render());
   assert.equal(await page.locator(".discovery-motion,.entry.reveal").count(),0,"re-render does not replay discovery");
   assert.equal(await page.locator(".recovery-summary").count(),1,"first discovery information remains");
   assert.deepEqual(await readState(page),beforeRender,"visual rendering does not award more discoveries");
   assert.equal(await page.locator(".adventure-guide button.primary").count(),1,"recommended next adventure");
   assert.equal(await page.locator(".adventure-guide [data-resume-room]").getAttribute("data-resume-room"),"wash");
   assert.equal(await page.locator(".result-actions button.primary").count(),0,"optional navigation is secondary");
   assert.equal(await page.locator(".result-actions button").count(),3);
   await shot(page,tag+"-discovery");
   await click(page,'header button[data-view="map"]');
   await click(page,'button[data-room="kama"]');
   assert.equal(await page.locator(".recovery-summary").count(),0,"regular revisit does not replay first discovery");assert.equal(await page.locator("[data-recovery-pair]").count(),0);
   assert.equal((await readState(page)).collected.filter(id=>id==="kama").length,1);
   const beforePortrait=await readState(page);
   await click(page,'button[data-portrait-choice="original"]');
   assert(await page.locator('[data-portrait-panel="original"]').isVisible());
   assert.equal(await page.locator('[data-portrait-choice="original"]').getAttribute("aria-pressed"),"true");
   assert(!(await page.locator('[data-portrait-panel="restored"]').isVisible()));
   await click(page,'button[data-portrait-choice="restored"]');
   assert(await page.locator('[data-portrait-panel="restored"]').isVisible());
   assert.deepEqual(await readState(page),beforePortrait,"portrait choices do not change collection or settings");
   await click(page,'header button[data-view="book"]');
   assert.equal(await page.locator('header button[data-view="book"]').getAttribute("aria-current"),"page");
   assert.equal(await page.locator(".book-grid .book-card").count(),24);
   assert.equal(await page.locator(".journal-lamps .lit").count(),1);
   assert((await page.locator('[data-journal-chapter="1"] strong').innerText()).includes("1 / 5"));
   await checkActionCards(page,".book-mode-cards button.action-card",2,"book mode cards");
   assert.equal(await page.locator('.book-mode-cards [aria-pressed="true"]').count(),1);
   assert.equal(await page.locator('.book-mode-cards [data-book-mode="yokai"]').getAttribute("aria-pressed"),"true");
   const beforeFilters=await readState(page);
   await click(page,'button[data-book-chapter="1"]');
   assert.equal(await page.locator(".book-grid .book-card").count(),5);
   await click(page,'button[data-book-status="missing"]');
   assert.equal(await page.locator(".book-grid .book-card:disabled").count(),4);
   assert.equal(await page.locator(".book-grid img[data-art-path]").count(),0,"unfound artwork stays hidden");
   await click(page,'button[data-book-status="found"]');
   assert.equal(await page.locator(".book-grid .book-card").count(),1);
   await click(page,'button[data-book-mode="tools"]');
   await page.locator('.book-grid button[data-exhibit="kama"]').scrollIntoViewIfNeeded();
   await page.waitForFunction(()=>{const i=document.querySelector('.book-grid button[data-exhibit="kama"] img[data-art-path="assets/tool-kama.webp"]');return i&&i.complete&&i.naturalWidth>0});
   assert.equal(await page.locator('.book-grid img[data-art-path="assets/tool-kama.webp"]').getAttribute("loading"),"lazy","catalog thumbnail deferred");
   assert.deepEqual(await readState(page),beforeFilters,"filters do not change saved state");
   if(viewport.width===390){await page.setViewportSize({width:320,height:720});await shot(page,"320-book-filters");await page.setViewportSize(viewport)}
   await shot(page,tag+"-book-filters");
   await click(page,'.book-grid button[data-exhibit="kama"]');
   assert.equal(await page.locator('header button[data-view="book"]').getAttribute("aria-current"),"page");
   assert.equal(await page.locator(".book-browse button:disabled").count(),2,"single discovered item");
   const beforeZoom=await readState(page);
   assert.equal(await page.locator('.life-comparison[data-compare-tool="kama"] .compare-task').count(),2);
   for(const [era,asset] of [["old","tool-kama"],["now","modern-kama"]]){
    const image=page.locator('.life-artwork[data-compare-era="'+era+'"] img[data-art-path="assets/'+asset+'.webp"]');await image.scrollIntoViewIfNeeded();await page.waitForFunction(p=>{const img=document.querySelector('.life-artwork img[data-art-path="'+p+'"]');return img?.complete&&img.naturalWidth===512&&img.naturalHeight===512},"assets/"+asset+".webp");
   }
   assert.equal(await page.locator(".life-pair.has-pair-art").count(),1);
   if(viewport.width===390){await page.setViewportSize({width:320,height:720});await shot(page,"320-life-art-pair");await page.setViewportSize(viewport)}
   assert(await page.evaluate(()=>DATA.length===24&&DATA.every(t=>LIFE_COMPARE[t.id]?.length===3)&&Object.keys(LIFE_COMPARE).length===24),"all normal tools have comparison content");
   assert(await page.locator(".compare-options button").evaluateAll(els=>els.every(el=>el.getBoundingClientRect().height>=56&&parseFloat(getComputedStyle(el).fontSize)>=16)));
   await click(page,'[data-compare-task="0"] button[data-compare-choice="change"]');
   assert.equal(await page.locator(".compare-task.is-correct").count(),0);
   assert((await page.locator('[data-compare-task="0"] .compare-feedback').innerText()).includes("もう一度"));
   await click(page,'[data-compare-task="0"] button[data-compare-choice="same"]');
   await click(page,'[data-compare-task="1"] button[data-compare-choice="change"]');
   assert.equal(await page.locator(".compare-task.is-correct").count(),2);
   assert((await page.locator(".compare-overall").innerText()).includes("2 / 2"));
   assert.deepEqual(await readState(page),beforeZoom,"comparison practice does not modify saved progress");
   if(viewport.width===390){await page.setViewportSize({width:320,height:720});await shot(page,"320-life-comparison");await page.setViewportSize(viewport)}
   await shot(page,tag+"-life-comparison");
   await click(page,'[data-compare-reset]');
   assert.equal(await page.locator(".compare-task.is-correct").count(),0);
   assert.equal(await page.locator(".compare-options button:disabled").count(),0);
   await click(page,'#app button[data-art-zoom="tool"]');
   assert(await page.locator("#art-viewer").isVisible());
   await page.waitForFunction(()=>{const i=document.getElementById("art-viewer-image");return i.complete&&i.naturalWidth===512});
   assert((await page.locator("#art-viewer-image").getAttribute("src")).endsWith("tool-kama.webp"));
   await click(page,'#art-viewer [data-art-scale="zoom"]');
   assert(await page.locator(".art-viewer-stage").evaluate(e=>e.scrollWidth>e.clientWidth),"zoom scrolls inside dialog");
   await click(page,'#art-viewer [data-art-scale="fit"]');
   assert.equal(await page.locator('#art-viewer [data-art-scale="fit"]').getAttribute("aria-pressed"),"true");
   if(viewport.width===390){await page.setViewportSize({width:320,height:720});await shot(page,"320-art-viewer");await page.setViewportSize(viewport)}
   await shot(page,tag+"-art-viewer");
   await page.keyboard.press("Escape");
   assert(!(await page.locator("#art-viewer").isVisible()));
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.artZoom),"tool","focus returns to zoom opener");
   assert.deepEqual(await readState(page),beforeZoom,"zoom does not change learning state");
   await click(page,'#app button[data-view="book"][data-return-item="kama"]');
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.exhibit),"kama","return focuses original card");
   assert.equal(await page.locator('button[data-book-mode="tools"]').getAttribute("aria-pressed"),"true");
   await click(page,'button[data-book-mode="yokai"]');
   await click(page,'button[data-book-chapter="4"]');
   assert(await page.locator(".book-empty").isVisible(),"empty found list is explained");
   await click(page,'button[data-book-chapter="0"]');
   await click(page,'.book-controls button[data-book-status="all"]');
   assert.equal(await page.locator(".book-grid .book-card").count(),24);
   await click(page,'header button[data-view="home"]');
   assert.equal(await page.locator('.adventure-guide [data-resume-room]').getAttribute("data-resume-room"),"wash");
   await click(page,'header button[data-view="settings"]');
   await waitFor(page,()=>document.querySelector("#app [data-setting=ruby]"));
   assert(await page.locator("#app ruby").count()>0,"ruby is rendered");
   await page.locator('[data-setting="ruby"]').uncheck();
   assert(await page.locator("#app ruby").count()===0,"ruby off");
   // Explicit room-name readings must obey the same setting, including reload.
   await click(page,'header button[data-view="home"]');
   assert.equal(await page.locator("#app ruby").count(),0,"home explicit ruby off");
   await click(page,'.home-action-grid button[data-view="map"]');
   assert.equal(await page.locator("#app ruby").count(),0,"map explicit ruby off");
   await click(page,'button[data-room="wash"]');
   assert.equal(await page.locator("#app ruby").count(),0,"room explicit ruby off");
   await page.reload();
   await waitFor(page,()=>document.querySelector("#app h1"));
   assert.equal(await page.locator("#app ruby").count(),0,"ruby setting persists on reload");
   await click(page,'header button[data-view="settings"]');
   assert.equal(await page.locator('[data-setting="ruby"]').isChecked(),false);
   await page.locator('[data-setting="ruby"]').check();
   await click(page,'header button[data-view="home"]');
   assert(await page.locator(".home-guide ruby").count()>0,"explicit ruby on again");
   await click(page,'header button[data-view="settings"]');
   // A synthetic WebP fixture checks the real import pipeline without claiming it is production artwork.
   const base64=await page.evaluate(()=>{const c=document.createElement("canvas");c.width=760;c.height=335;const x=c.getContext("2d");x.fillStyle="#263a40";x.fillRect(0,0,760,335);x.fillStyle="#d8b77d";x.fillRect(130,100,180,180);return c.toDataURL("image/webp",0.85).split(",")[1]});
   const bytes=Buffer.from(base64,"base64"),digest=createHash("sha256").update(bytes).digest("hex");
   const fixture={app:"tsukumogami-tankentai",format:1,manifest:{version:1,assets:["assets/room-senba.webp"],rooms:{senba:{width:760,height:335,hotspots:[[28,52],[83,76]]}}},images:[{path:"assets/room-senba.webp",width:760,height:335,bytes:bytes.length,sha256:digest,base64}]};
   await page.locator("#art-pack-file").setInputFiles({name:"fixture-art.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(fixture))});
   await waitFor(page,()=>localArtUrls.size===1&&APPROVED_ASSETS.has("assets/room-senba.webp")&&!artBusy);
   assert((await readState(page)).collected.includes("kama"),"art import preserves progress");
   // A partial pack must retain existing local assets and metadata.
   const extra={...fixture,mode:"merge",manifest:{version:1,assets:["assets/room-phone.webp"],rooms:{phone:{width:760,height:335,hotspots:[[54,57],[64,76]]}}},images:[{...fixture.images[0],path:"assets/room-phone.webp"}]};
   await page.locator("#art-pack-file").setInputFiles({name:"extra-art.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(extra))});
   await waitFor(page,()=>localArtUrls.size===2&&!artBusy);
   assert(await page.evaluate(()=>localArtUrls.has("assets/room-senba.webp")&&localArtUrls.has("assets/room-phone.webp")),"partial pack preserves old local image");
   assert.equal(await page.evaluate(()=>roomMeta(DATA.find(t=>t.id==="phone")).hotspots[0][0]),54,"new room metadata");
   // Reimporting the same path must replace rather than duplicate it.
   extra.manifest.rooms.phone.hotspots[0][0]=55;
   await page.locator("#art-pack-file").setInputFiles({name:"updated-extra-art.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(extra))});
   await waitFor(page,()=>!artBusy&&roomMeta(DATA.find(t=>t.id==="phone")).hotspots[0][0]===55);
   assert.equal(await page.evaluate(()=>localArtUrls.size),2,"same path replaces without duplicate");
   const bad=JSON.parse(JSON.stringify(extra));bad.images[0].sha256="0".repeat(64);
   await page.locator("#art-pack-file").setInputFiles({name:"bad-art.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(bad))});
   await waitFor(page,()=>!artBusy&&artStatus.includes("読み込めません"));
   assert(await page.evaluate(()=>localArtUrls.size===2),"bad pack preserves previous artwork");
   const data=await page.evaluate(()=>({app:"tsukumogami-tankentai",schema:1,progress:{...empty(),collected:DATA.map(t=>t.id)}}));
   await page.locator("#backup-file").setInputFiles({name:"backup.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(data))});
   await page.locator('[data-act="backup-import"]').waitFor({state:"visible"});
   await click(page,'button[data-act="backup-import"]');
   assert((await readState(page)).collected.length===24,"backup imported");
   const downloading=page.waitForEvent("download");
   await click(page,'button[data-act="backup-export"]');
   const download=await downloading;
   assert(download.suggestedFilename().endsWith(".json"));
   await download.saveAs(path.join(output,tag+"-backup.json"));
   const saved=JSON.parse(await fs.readFile(path.join(output,tag+"-backup.json"),"utf8"));
   assert.equal(saved.progress.collected.length,24);
   await page.evaluate(()=>navigator.serviceWorker.ready);
   await waitFor(page,()=>!!navigator.serviceWorker.controller);
   await click(page,'button[data-act="pwa-prepare"]');
   await page.waitForFunction(n=>!pwaBusy&&document.getElementById("pwa-status")?.textContent.includes("画像 "+n+" / "+n+" 枚を保存しました"),production.assets.length,{timeout:120000});
   assert.equal(await page.locator('#pwa-progress').isVisible(),false,"progress hidden when done");
   const prepared=await page.evaluate(async()=>{const updates=[];const result=await swRequest("PREPARE_OFFLINE",null,p=>updates.push(p));return {result,updates}});
   assert.equal(prepared.result.ok,true);
   assert.equal(prepared.result.total,production.assets.length);
   assert.equal(prepared.result.reused,production.assets.length,"second prepare reuses all images");
   assert.equal(prepared.result.downloaded,0,"second prepare downloads no images");
   assert(prepared.updates.length>=2,"progress events delivered");
   assert.equal(prepared.updates.at(-1).checked,production.assets.length);
   assert(prepared.updates.every((p,i)=>p.checked>=0&&p.cached<=p.checked&&p.checked<=p.total&&(i===0||p.checked>=prepared.updates[i-1].checked)),"monotonic cache progress");
   const cacheStatus=await page.evaluate(()=>swRequest("STATUS"));
   assert.equal(cacheStatus.cached,production.assets.length,"accurate cache status");
   if(viewport.width===390){
    const missing="assets/tool-sewing.webp",manifestPath="assets/manifest.json",coreMissing="assets/icon-192.png";
    const release=cacheStatus.release;
    assert.equal(cacheStatus.ok,true);assert.equal(cacheStatus.shellReady,true);
    const dropCache=async(kind,p)=>page.evaluate(async({kind,p,release})=>{const key=(await caches.keys()).find(k=>k.endsWith(":"+kind+":"+release));return !!key&&await (await caches.open(key)).delete(new URL(p,location.href).href)},{kind,p,release});
    // Use deterministic origin failures, not browser-page offline emulation, to exercise worker fetch failures.
    blockedPaths.add(missing);blockedPaths.add(manifestPath);
    try{
     assert(await dropCache("art",missing),"remove exactly one stored image");
     const before=await page.evaluate(()=>swRequest("STATUS"));
     assert.equal(before.shellReady,true);assert.equal(before.ok,false);assert.equal(before.cached,production.assets.length-1);
     const partial=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));
     assert.equal(partial.ok,false,"incomplete offline cache is not called complete");
     assert.equal(partial.shellReady,true,"cached manifest and game shell remain usable");
     assert.equal(partial.total,production.assets.length);assert.equal(partial.cached,production.assets.length-1);assert.equal(partial.downloaded,0);
     assert((blockedHits.get(missing)||0)>0,"worker really encountered image failure");
     assert.equal(blockedHits.get(manifestPath)||0,0,"installed manifest is reused without a network request");
     await click(page,'button[data-act="pwa-prepare"]');
     await page.waitForFunction(()=>!pwaBusy&&document.getElementById("pwa-status")?.textContent.includes("一部の画像を保存できませんでした"));
     assert(!(await page.locator("#pwa-status").textContent()).includes("オフライン準備完了"));
    }finally{blockedPaths.delete(missing);blockedPaths.delete(manifestPath)}
    const repaired=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));
    assert.equal(repaired.ok,true);assert.equal(repaired.shellReady,true);
    assert.equal(repaired.reused,production.assets.length-1);
    assert.equal(repaired.downloaded,1,"retry saves only missing image");
    // rc.107: same-MIME wrong image and truncated image must not be counted or served.
    const damaged=["assets/tool-wash.webp","assets/tool-iron.webp"],source="assets/tool-kama.webp";
    const collectionBefore=await readState(page);
    await page.evaluate(async({release,damaged,source})=>{
     const key=(await caches.keys()).find(k=>k.endsWith(":art:"+release)),cache=await caches.open(key);
     const correct=await cache.match(new URL(source,location.href).href);
     await cache.put(new URL(damaged[0],location.href).href,correct);
     await cache.put(new URL(damaged[1],location.href).href,new Response("RIFFbrokenWEBP",{headers:{"content-type":"image/webp"}}));
    },{release,damaged,source});
    for(const p of damaged)blockedPaths.add(p);
    try{
     const bad=await page.evaluate(()=>swRequest("STATUS"));assert.equal(bad.ok,false);assert.equal(bad.cached,production.assets.length-2);assert.equal(bad.invalid,2);assert.equal(bad.missing,0);
     const statuses=await page.evaluate(async paths=>Promise.all(paths.map(async p=>(await fetch(p)).status)),damaged);assert.deepEqual(statuses,[503,503],"invalid cached art must not be served");
     const partial=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));assert.equal(partial.ok,false);assert.equal(partial.reused,production.assets.length-2);assert.equal(partial.downloaded,0);
    }finally{for(const p of damaged)blockedPaths.delete(p)}
    const repairedArt=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));assert.equal(repairedArt.ok,true);assert.equal(repairedArt.reused,production.assets.length-2);assert.equal(repairedArt.downloaded,2);
    const validAgain=await page.evaluate(()=>swRequest("STATUS"));assert.equal(validAgain.invalid,0);assert.equal(validAgain.cached,production.assets.length);assert.deepEqual(await readState(page),collectionBefore);
    // A truncated but valid JSON catalogue is not accepted as an empty successful pack.
    await page.evaluate(async release=>{const key=(await caches.keys()).find(k=>k.endsWith(":shell:"+release));await (await caches.open(key)).put(new URL("assets/manifest.json",location.href).href,new Response(JSON.stringify({version:1,assets:[],revisions:{}}),{headers:{"content-type":"application/json"}}))},release);
    blockedPaths.add(manifestPath);
    try{const badManifest=await page.evaluate(()=>swRequest("STATUS"));assert.equal(badManifest.ok,false);assert.equal(badManifest.shellReady,false);assert.equal(badManifest.total,production.assets.length);const retry=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));assert.equal(retry.ok,false)}finally{blockedPaths.delete(manifestPath)}
    const restoredManifest=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));assert.equal(restoredManifest.ok,true);assert.equal(restoredManifest.downloaded,0);
    // A missing manifest must be detected independently of a complete image cache.
    blockedPaths.add(manifestPath);
    try{
     assert(await dropCache("shell",manifestPath));
     const noManifest=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));
     assert.equal(noManifest.ok,false);assert.equal(noManifest.shellReady,false);
     assert((blockedHits.get(manifestPath)||0)>0,"missing manifest failure really exercised");
    }finally{blockedPaths.delete(manifestPath)}
    const fixedManifest=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));
    assert.equal(fixedManifest.ok,true);assert.equal(fixedManifest.downloaded,0);
    // A full artwork cache is not sufficient if a core file is missing.
    blockedPaths.add(coreMissing);
    try{
     assert(await dropCache("shell",coreMissing));
     const status=await page.evaluate(()=>swRequest("STATUS"));
     assert.equal(status.cached,production.assets.length);assert.equal(status.shellReady,false);assert.equal(status.ok,false);
     const partialShell=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));
     assert.equal(partialShell.ok,false);assert.equal(partialShell.shellReady,false);assert.equal(partialShell.downloaded,0);
     assert((blockedHits.get(coreMissing)||0)>0,"worker really encountered core failure");
    }finally{blockedPaths.delete(coreMissing)}
    const fixedShell=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));
    assert.equal(fixedShell.ok,true);assert.equal(fixedShell.shellReady,true);assert.equal(fixedShell.downloaded,0,"repair core without downloading art");
    // rc.118: a same-MIME script from another release is not a valid core file.
    const wrongCore="missions.js",correctCore="learning-path.js";
    await page.evaluate(async({release,wrongCore,correctCore})=>{const key=(await caches.keys()).find(k=>k.endsWith(":shell:"+release)),cache=await caches.open(key);await cache.put(new URL(wrongCore,location.href),await cache.match(new URL(correctCore,location.href)))},{release,wrongCore,correctCore});
    blockedPaths.add(wrongCore);
    try{
     const status=await page.evaluate(()=>swRequest("STATUS"));assert.equal(status.cached,production.assets.length);assert.equal(status.shellReady,false);assert.equal(status.ok,false);
     assert.equal(await page.evaluate(async p=>(await fetch(p)).status,wrongCore),503,"wrong-release script must not be served");
     const partial=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));assert.equal(partial.ok,false);assert.equal(partial.shellReady,false);assert.equal(partial.downloaded,0);
    }finally{blockedPaths.delete(wrongCore)}
    const fixedWrongCore=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));assert.equal(fixedWrongCore.ok,true);assert.equal(fixedWrongCore.downloaded,0);
    const correctScript=await fs.readFile(path.join(root,wrongCore),"utf8");assert.equal(await page.evaluate(async p=>(await fetch(p)).text(),wrongCore),correctScript);
    assert.equal((await readState(page)).collected.length,24,"cache repairs preserve collection");
   }
   await context.setOffline(true);
   const offlineRetry=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));
   assert.equal(offlineRetry.ok,true,"fully cached prep works without network");
   assert.equal(offlineRetry.downloaded,0);
   console.log("PASS "+tag+"px: cache reuse, progress and offline preparation");
   await page.reload();
   await waitFor(page,()=>document.querySelector("#app h1"));
   assert((await readState(page)).collected.length===24,"offline progress");
   await waitFor(page,()=>localArtUrls.size===2&&APPROVED_ASSETS.has("assets/room-senba.webp")&&APPROVED_ASSETS.has("assets/room-phone.webp"));
   assert.equal(await page.evaluate(()=>roomMeta(DATA.find(t=>t.id==="senba")).hotspots[0][0]),28,"offline restored room metadata");
   await click(page,'header button[data-view="map"]');
   await click(page,'button[data-chapter="2"]');
   await waitFor(page,()=>{const x=document.querySelector('[data-room="senba"] img[data-art-path="assets/room-senba.webp"]');return !!x&&x.complete&&x.naturalWidth===760&&x.src.startsWith("blob:")});
   await shot(page,tag+"-offline-art");
   await click(page,'button[data-chapter="4"]');
   await waitFor(page,()=>{const x=document.querySelector('[data-room="phone"] img[data-art-path="assets/room-phone.webp"]');return !!x&&x.complete&&x.naturalWidth===760&&x.src.startsWith("blob:")});
   assert.equal(await page.evaluate(()=>roomMeta(DATA.find(t=>t.id==="phone")).hotspots[0][0]),55,"merged room metadata restored offline");
   await click(page,'header button[data-view="settings"]');
   await click(page,'button[data-act="art-pack-clear"]');
   await waitFor(page,()=>localArtUrls.size===0&&!artBusy);
   assert((await readState(page)).collected.length===24,"clearing art preserves progress");
   await page.reload();
   await waitFor(page,()=>artStatus!=="端末に保存した素材を確認しています。");
   assert.equal(await page.evaluate(()=>localArtUrls.size),0,"clear persists");
   await page.waitForFunction(n=>APPROVED_ASSETS.size===n,production.assets.length,{timeout:15000});
   await waitFor(page,()=>{const i=document.querySelector('img[data-art-path="assets/title.webp"]');return i&&i.complete&&i.naturalWidth>0&&!i.src.startsWith("blob:")});
   if(viewport.width===390){const count=await page.evaluate(async paths=>{let n=0;for(const p of paths){const img=new Image();img.src=p;await img.decode();if(img.naturalWidth)n++}return n},production.assets);assert.equal(count,production.assets.length,"all published art available offline");}
   await click(page,'header button[data-view="map"]');
   await click(page,'button[data-chapter="4"]');
   await waitFor(page,()=>{const i=document.querySelector('img[data-art-path="assets/map-town.webp"]');return i&&i.complete&&i.naturalWidth>0&&!i.src.startsWith("blob:")});
   for(const id of townIds){
    const path="assets/room-"+id+".webp";
    await page.waitForFunction(({id,path})=>{const i=document.querySelector('[data-room="'+id+'"] img[data-art-path="'+path+'"]');return i&&i.complete&&i.naturalWidth>0&&!i.src.startsWith("blob:")},{id,path});
    assert.deepEqual(await page.evaluate(id=>roomMeta(DATA.find(t=>t.id===id)),id),production.rooms[id],"published room metadata "+id);
   }
   await shot(page,tag+"-town-offline");
   assert.equal((await readState(page)).collected.length,24,"published artwork preserves collection");
   console.log("PASS "+tag+"px: published artwork online and offline, seven town rooms and map");
   // Verify the actual chapter banner, not only direct image decoding.
   for(let chapter=1;chapter<=4;chapter++){
    await click(page,'header button[data-view="map"]');
    await click(page,'button[data-chapter="'+chapter+'"]');
    await page.waitForFunction(p=>{const i=document.querySelector('.chapter-banner img[data-art-path="'+p+'"]');return i&&i.complete&&i.naturalWidth>0&&i.naturalHeight>0&&!i.src.startsWith("blob:")},chapterMaps[chapter-1]);
    await shot(page,tag+"-chapter-map-"+chapter);
   }
   console.log("PASS "+tag+"px: all four chapter landscapes rendered offline");
   // Verify all registered chapter 1–4 tool art in the actual learning views, offline.
   for(const id of toolIds){
    const path="assets/tool-"+id+".webp";
    await click(page,'header button[data-view="museum"]');
    const chapter=await page.evaluate(id=>DATA.find(t=>t.id===id).chapter,id);
    await click(page,'button[data-wing="'+chapter+'"]');
    await page.waitForFunction(({id,path})=>{const i=document.querySelector('button[data-exhibit="'+id+'"] img[data-art-path="'+path+'"]');return i&&i.complete&&i.naturalWidth===512&&i.naturalHeight===512},{id,path});
    await click(page,'button[data-exhibit="'+id+'"]');
    await page.waitForFunction(p=>{const i=document.querySelector('.entry .art img[data-art-path="'+p+'"]');return i&&i.complete&&i.naturalWidth===512&&i.naturalHeight===512},path);
    assert.equal(await page.locator('.life-comparison[data-compare-tool="'+id+'"] .compare-task').count(),2,"offline comparison exhibit "+id);
    if(modernIds.includes(id)){
     assert.equal(await page.locator(".life-pair.has-pair-art .modern-example").count(),1,"explicit modern example "+id);
     assert.equal(await page.locator('.life-artwork button[data-art-zoom="compare-old"]').count(),1,"old comparison zoom "+id);
     assert.equal(await page.locator('.life-artwork button[data-art-zoom="compare-now"]').count(),1,"modern comparison zoom "+id);
     if(["kama","hibachi","andon","iron","senba","tomi","mill","hoe","basket","thresh","sewing"].includes(id))assert.equal(await page.locator(".observation-safety").count(),1,"safe observation note "+id);
     const image=page.locator('.life-artwork[data-compare-era="now"] img[data-art-path="assets/modern-'+id+'.webp"]');await image.scrollIntoViewIfNeeded();
     await page.waitForFunction(p=>{const img=document.querySelector('.life-artwork img[data-art-path="'+p+'"]');return img?.complete&&img.naturalWidth===512&&img.naturalHeight===512&&!img.src.startsWith("blob:")},"assets/modern-"+id+".webp");
    }else{
     assert.equal(await page.locator(".life-pair.has-pair-art").count(),0,"text comparison stays available");
     if(id==="abacus"){
      assert.equal(await page.locator(".life-comparison .life-pair article").count(),2);
      assert.equal(await page.locator(".life-pair.has-calculator [data-calc-model]").count(),1);
      assert.equal(await page.locator(".life-comparison .compare-task").count(),2,"calculator comparison practice remains available");
      const keys=await page.locator("[data-calc-key]").evaluateAll(xs=>xs.map(x=>x.dataset.calcKey));
      assert.deepEqual(keys,["7","8","9","div","4","5","6","mul","1","2","3","sub","0","clear","equals","add"]);
      const before=await readState(page),type=async keys=>{for(const k of keys)await click(page,'[data-calc-key="'+k+'"]')};
      const result=()=>page.locator("[data-calc-result]").textContent();
      for(const [input,want] of [[["7","add","5","equals"],"12"],[["clear","9","sub","1","2","equals"],"-3"],[["clear","7","mul","8","equals"],"56"],[["clear","8","div","2","equals"],"4"],[["clear","1","div","3","equals"],"0.333333"]]){
       await type(input);assert.equal(await result(),want,"calculator arithmetic "+input.join(" "));
      }
      assert((await page.locator("[data-calc-history]").textContent()).includes("約"),"rounded division marked approximate");
      await type(["clear","9","div","0","equals"]);assert.equal(await result(),"計算できない");
      await type(["clear","0"]);assert.equal(await result(),"0");
      assert.deepEqual(await readState(page),before,"calculator never alters learning record");
      if(viewport.width===390){await page.setViewportSize({width:320,height:720});await shot(page,"320-calculator");assert(await page.locator("[data-calc-key]").evaluateAll(xs=>xs.every(x=>{const r=x.getBoundingClientRect();return r.width>=48&&r.height>=48})),"calculator touch targets");await page.setViewportSize(viewport)}
      await type(["clear"]);
     }
    }

    if(viewport.width===390){
     const answerKinds=await page.locator(".compare-task").evaluateAll(els=>els.map(el=>el.dataset.compareKind));
     const old=await readState(page);
     for(let i=0;i<answerKinds.length;i++)await click(page,'[data-compare-task="'+i+'"] button[data-compare-choice="'+answerKinds[i]+'"]');
     assert.equal(await page.locator(".compare-task.is-correct").count(),2,"offline comparison correct "+id);
     assert.deepEqual(await readState(page),old,"offline comparison does not modify save "+id);
     await click(page,'[data-compare-reset]');
    }
    await shot(page,tag+"-tool-exhibit-"+id);
    await click(page,'#app button[data-entry="'+id+'"]');
    await page.waitForFunction(p=>{const i=document.querySelector('.object-plate img[data-art-path="'+p+'"]');return i&&i.complete&&i.naturalWidth===512&&i.naturalHeight===512},path);
    assert.equal(await page.locator('.life-comparison[data-compare-tool="'+id+'"] .compare-task').count(),2,"offline comparison encyclopedia "+id);
    if(modernIds.includes(id)){
     const picture=page.locator('.life-artwork[data-compare-era="now"] img[data-art-path="assets/modern-'+id+'.webp"]');await picture.scrollIntoViewIfNeeded();
     await page.waitForFunction(p=>{const img=document.querySelector('.life-artwork img[data-art-path="'+p+'"]');return img?.complete&&img.naturalWidth===512&&img.naturalHeight===512},"assets/modern-"+id+".webp");
    }else if(id==="abacus"){assert.equal(await page.locator("[data-calc-model]").count(),1);assert.equal(await page.locator("[data-calc-result]").textContent(),"0","fresh model in encyclopedia");}
   }
   assert.equal((await readState(page)).collected.length,24,"tool views preserve collection");
   console.log("PASS "+tag+"px: twenty-four chapter 1–4 tools in exhibits and encyclopedia offline");
   // Contextual navigation and enlarged artwork work offline.
   await click(page,'header button[data-view="book"]');
   await click(page,'button[data-book-chapter="1"]');
   await click(page,'button[data-book-mode="tools"]');
   await click(page,'button[data-book-status="found"]');
   await click(page,'.book-grid button[data-exhibit="kama"]');
   await click(page,'button[data-book-neighbor="wash"]');
   assert(await page.locator('.entry img[data-art-path="assets/tool-wash.webp"]').count());
   await click(page,'button[data-book-neighbor="kama"]');
   await click(page,'#app button[data-view="book"][data-return-item="kama"]');
   assert.equal(await page.locator('button[data-book-chapter="1"]').getAttribute("aria-pressed"),"true");
   assert.equal(await page.locator('button[data-book-status="found"]').getAttribute("aria-pressed"),"true");
   await click(page,'button[data-book-mode="yokai"]');
   await click(page,'.book-grid button[data-entry="kama"]');
   await click(page,'button[data-portrait-choice="original"]');
   await click(page,'button[data-art-zoom="portrait"]');
   assert((await page.locator("#art-viewer-image").getAttribute("src")).endsWith("yokai-kama.webp"));
   await click(page,'button[data-art-viewer-close]');
   await waitFor(page,()=>!document.getElementById("art-viewer").open);
   await click(page,'button[data-portrait-choice="restored"]');
   await click(page,'button[data-art-zoom="portrait"]');
   await page.waitForFunction(()=>{const i=document.getElementById("art-viewer-image");return i.src.endsWith("restored-kama.webp")&&i.complete&&i.naturalWidth===512});
   await click(page,'button[data-art-viewer-close]');
   await waitFor(page,()=>!document.getElementById("art-viewer").open);
   await click(page,'button[data-book-neighbor="wash"]');
   assert(await page.locator('.portrait-panel[data-portrait-panel="restored"] img[data-art-path="assets/restored-wash.webp"]').count());
   await click(page,'#app button[data-view="book"][data-return-item="wash"]');
   await click(page,'button[data-book-chapter="0"]');
   await click(page,'button[data-book-status="all"]');
   assert.equal((await readState(page)).collected.length,24,"viewer and navigation preserve collected records");
   console.log("PASS "+tag+"px: offline art viewer, contextual return and adjacent entries");
   // Recovered portraits on the encyclopedia, museum and companions, offline.
   await click(page,'header button[data-view="book"]');
   for(const id of restoredIds){
    const path="assets/restored-"+id+".webp";
    await page.locator('button[data-entry="'+id+'"]').scrollIntoViewIfNeeded();
    await page.waitForFunction(({id,path})=>{const i=document.querySelector('button[data-entry="'+id+'"] img[data-art-path="'+path+'"]');return i&&i.complete&&i.naturalWidth===512&&i.naturalHeight===512&&!i.src.startsWith("blob:")},{id,path});
    await click(page,'button[data-entry="'+id+'"]');
    await page.waitForFunction(p=>{const i=document.querySelector('[data-portrait-panel="restored"]:not([hidden]) img[data-art-path="'+p+'"]');return i&&i.complete&&i.naturalWidth===512},path);
    await click(page,'button[data-portrait-choice="original"]');
    assert(await page.locator('[data-portrait-panel="original"]').isVisible());
    await click(page,'button[data-portrait-choice="restored"]');
    assert(await page.locator('[data-portrait-panel="restored"]').isVisible());
    await shot(page,tag+"-restored-"+id);
    await click(page,'header button[data-view="book"]');
   }
   assert.equal(restoredIds.length,24,"all regular yokai have recovered portraits");
   await click(page,'header button[data-view="museum"]');
   for(const chapter of [1,2,3,4]){
    await click(page,'button[data-wing="'+chapter+'"]');
    const ids=await page.evaluate(({chapter,ids})=>DATA.filter(t=>t.chapter===chapter&&ids.includes(t.id)).map(t=>t.id),{chapter,ids:restoredIds});
    for(const id of ids)await page.waitForFunction(p=>{const i=document.querySelector('.museum-stage img[data-art-path="'+p+'"]');return i&&i.complete&&i.naturalWidth===512&&i.naturalHeight===512},"assets/restored-"+id+".webp");
   }
   await click(page,'header button[data-view="friends"]');
   for(const id of restoredIds)await page.waitForFunction(p=>{const i=document.querySelector('.friend-grid img[data-art-path="'+p+'"]');return i&&i.complete&&i.naturalWidth===512},"assets/restored-"+id+".webp");
   assert.equal((await readState(page)).collected.length,24,"recovered portraits preserve all collection");
   console.log("PASS "+tag+"px: original/recovered portrait comparison and all twenty-four recovered portraits offline");
   // Verify offline dial learning, without changing saved learning data.
   await click(page,'header button[data-view="museum"]');
   await click(page,'button[data-wing="4"]');
   await click(page,'button[data-exhibit="phone"]');
   const dialBefore=await readState(page);
   assert.deepEqual(await page.locator("[data-phone-digit]").evaluateAll(xs=>xs.map(x=>x.dataset.phoneDigit)),["1","2","3","4","5","6","7","8","9","0"]);
   assert.equal(await page.locator(".phone-hole").count(),10);
   assert.equal(await page.locator(".phone-source").getAttribute("href"),"https://online.bunka.go.jp/heritages/detail/274016");
   assert((await page.locator("[data-phone-source-note]").textContent()).includes("1975"));
   assert((await page.locator(".phone-lab").textContent()).includes("正確に再現したものではありません"));
   const phoneNote=page.locator("[data-phone-art-note]");
   assert.equal(await phoneNote.getAttribute("data-phone-art-mode"),"illustration");
   assert((await baseText(phoneNote)).includes("黒電話の外観イメージ"),"new phone exterior label, ignoring ruby pronunciation");
   assert((await baseText(phoneNote)).includes("数字は省略"),"phone exterior is not a precise dial diagram");
   await page.waitForFunction(()=>{const img=document.querySelector('.entry .art img[data-art-path="assets/tool-phone.webp"]');return img?.complete&&img.naturalWidth===512&&img.naturalHeight===512});
   for(const n of [1,2,3])await click(page,'button[data-phone-digit="'+n+'"]');
   assert.equal(await page.locator("[data-phone-output]").textContent(),"123");
   assert((await page.locator("[data-phone-status]").textContent()).includes("できた"));
   assert(await page.locator('[data-phone-digit="0"]').isDisabled());
   assert.equal(await page.locator(".phone-wheel").evaluate(e=>e.getAnimations().length),0,"reduced-motion dial");
   assert.deepEqual(await readState(page),dialBefore,"practice does not persist numbers");
   await shot(page,tag+"-phone-dial");
   await click(page,'button[data-act="phone-reset"]');
   assert.equal(await page.locator("[data-phone-output]").textContent(),"―");
   await click(page,'button[data-phone-digit="0"]');
   assert.equal(await page.locator("[data-phone-output]").textContent(),"0","zero usable");
   await click(page,'#app button[data-entry="phone"]');
   assert.equal(await page.locator("[data-phone-output]").textContent(),"―","fresh practice in encyclopedia");
   assert.equal(await page.locator("[data-phone-digit]").count(),10);
   assert.equal(await page.locator('.life-comparison[data-compare-tool="phone"] .compare-task').count(),2);
   assert((await baseText(page.locator('.life-comparison .life-art-note'))).includes("数字は省略"));
   for(const asset of ["tool-phone","modern-phone"]){
    const img=page.locator('.life-artwork img[data-art-path="assets/'+asset+'.webp"]');await img.scrollIntoViewIfNeeded();
    await page.waitForFunction(p=>{const i=document.querySelector('.life-artwork img[data-art-path="'+p+'"]');return i?.complete&&i.naturalWidth===512&&i.naturalHeight===512},"assets/"+asset+".webp");
   }
   const phoneCompareBefore=await readState(page);
   for(const [kind,asset] of [["compare-old","tool-phone"],["compare-now","modern-phone"]]){
    const opener=page.locator('.life-artwork button[data-art-zoom="'+kind+'"]');
    await opener.click();
    assert(await page.locator("#art-viewer").isVisible());
    await page.waitForFunction(p=>{const img=document.querySelector("#art-viewer-image");return img?.complete&&img.naturalWidth===512&&img.getAttribute("src")===p},"assets/"+asset+".webp");
    await click(page,'#art-viewer button[data-art-scale="zoom"]');
    assert.equal(await page.locator(".art-viewer-stage.is-zoomed").count(),1);
    if(viewport.width===390&&kind==="compare-now"){await page.setViewportSize({width:320,height:720});await shot(page,"320-modern-compare-zoom");await page.setViewportSize(viewport)}
    await click(page,'#art-viewer button[data-art-viewer-close]');
    assert(!(await page.locator("#art-viewer").isVisible()));
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.artZoom),kind,"comparison zoom returns focus");
   }
   assert.deepEqual(await readState(page),phoneCompareBefore,"comparison zoom does not alter record");
   for(const task of [0,1]){const kind=await page.locator('[data-compare-task="'+task+'"]').getAttribute("data-compare-kind");await click(page,'[data-compare-task="'+task+'"] button[data-compare-choice="'+kind+'"]')}
   assert.equal(await page.locator(".compare-task.is-correct").count(),2);
   assert.deepEqual(await readState(page),phoneCompareBefore);
   // A simulated thumbnail error in this isolated profile must not erase completed answers.
   const compare=page.locator('.life-comparison[data-compare-tool="phone"]');
   await compare.locator('.life-artwork[data-compare-era="now"] img').evaluate(img=>img.dispatchEvent(new Event("error")));
   assert.equal(await compare.locator(".compare-task.is-correct").count(),2,"thumbnail error preserves comparison answers");
   assert.equal(await compare.locator('.life-artwork[data-compare-era="old"] img').count(),1);
   assert(await compare.locator('.life-artwork[data-compare-era="now"] .life-art-fallback').isVisible());
   assert(await compare.locator('button[data-art-zoom="compare-now"]').isDisabled());
   assert.equal(await compare.locator('.life-artwork[data-compare-era="now"] .asset-fallback').getAttribute("aria-hidden"),null);
   assert.deepEqual(await readState(page),phoneCompareBefore,"thumbnail error preserves saved record");
   await click(page,'[data-compare-reset]');
   assert.equal(await compare.locator(".compare-task.is-correct").count(),0);
   console.log("PASS "+tag+"px: offline rotary dial practice, old and modern artwork zoom, all 24 comparison activities and collection preservation");
   // Exercise each hidden passage in a fully unlocked, offline game.
   for(const id of rareIds){
    const r=await page.evaluate(id=>{const x=rareBy(id);return {chapter:x.chapter,identity:x.options.indexOf(x.tool),usage:x.answer}},id);
    await click(page,'header button[data-view="map"]');
    await click(page,'button[data-chapter="'+r.chapter+'"]');
    await click(page,'button[data-passage="'+id+'"]');
    await click(page,'button[data-act="passage-open"]');
    assert(await page.locator('[data-act="rare-encounter"]').isDisabled(),"two clues required");
    for(const clue of [0,1])await click(page,'button[data-rare-clue="'+clue+'"]');
    await click(page,'button[data-act="rare-encounter"]');
    await click(page,'button[data-rare-answer="'+((r.identity+1)%3)+'"]');
    assert(!(await readState(page)).rareFound.includes(id),"wrong answer does not discover");
    await click(page,'button[data-rare-answer="'+r.identity+'"]');
    await click(page,'button[data-rare-answer="'+r.usage+'"]');
    assert.equal((await readState(page)).rareFound.filter(x=>x===id).length,1,"rare discovered once");
    assert.equal(await page.locator(".rare-reveal--new").count(),1,"first discovery celebration");
    assert.equal(await page.locator(".rare-portrait").evaluate(e=>getComputedStyle(e).animationName),"none","reduced motion");
    const artPath="assets/rare-yokai-"+id+".webp";
    await page.waitForFunction(p=>{const i=document.querySelector('.rare-portrait img[data-art-path="'+p+'"]');return i&&i.complete&&i.naturalWidth===512&&i.naturalHeight===512&&!i.src.startsWith("blob:")},artPath);
    await shot(page,tag+"-rare-"+id);
    await page.evaluate(()=>render());
    assert.equal(await page.locator(".rare-reveal--motion").count(),0,"rare motion does not replay on redraw");
    assert.equal(await page.locator(".rare-reveal--new").count(),1,"rare discovery information remains");
    await click(page,'button[data-view="bonus"]');
    assert.equal(await page.locator(".rare-card.is-found").count(),(await readState(page)).rareFound.length);
    await page.waitForFunction(p=>{const i=document.querySelector('.rare-card.is-found img[data-art-path="'+p+'"]');return i&&i.complete&&i.naturalWidth===512&&i.naturalHeight===512},artPath);
    assert.equal(await page.locator(".rare-card:not(.is-found) img[data-art-path^='assets/rare-yokai-']").count(),0,"unfound portraits stay hidden");
    await click(page,'button[data-passage="'+id+'"]');
    assert.equal(await page.locator(".rare-reveal--new").count(),0,"revisit does not replay celebration");
   }
   await page.reload();
   await waitFor(page,()=>document.querySelector("#app h1"));
   const rareSave=await readState(page);
   assert.equal(rareSave.rareFound.length,3,"all rare records persist offline");
   assert.equal(rareSave.collected.length,24,"normal collection unchanged");
   assert.equal(await page.locator(".journal-lamps .lit").count(),24);
   assert.equal(await page.locator(".journal-chapter.is-complete").count(),4);
   assert((await page.locator(".journal-extras").innerText()).includes("3 / 3"),"rare progress is separate from regular collection");
   await click(page,'header button[data-view="museum"]');
   console.log("PASS "+tag+"px: three rare discoveries, reduced motion, revisits and persistence");
   await click(page,'button[data-act="festival-open"]');
   for(const i of [0,1,2,0])await click(page,'button[data-festival-answer="'+i+'"]');
   await click(page,'button[data-act="festival-finish"]');
   assert((await readState(page)).festivalComplete,"offline finale");
   assert.equal(await page.locator(".parade-person.rare").count(),3,"rare yokai join the festival");
   for(const id of rareIds)await page.waitForFunction(p=>{const i=document.querySelector('.parade-person.rare img[data-art-path="'+p+'"]');return i&&i.complete&&i.naturalWidth===512&&i.naturalHeight===512},"assets/rare-yokai-"+id+".webp");
   await waitFor(page,()=>{const i=document.querySelector('img[data-art-path="assets/festival.webp"]');return i&&i.complete&&i.naturalWidth>0});
   await shot(page,tag+"-festival");
   await click(page,'button[data-act="certificate-open"]');
   await shot(page,tag+"-certificate");
   await page.pdf({path:path.join(output,tag+"-certificate.pdf"),format:"A4",printBackground:true,margin:{top:"10mm",bottom:"10mm",left:"10mm",right:"10mm"}});
   assert.deepEqual(errors,[],tag+" browser JS errors");
   await context.close();
   console.log("PASS "+tag+"px: touch layout, explore, ruby, backup, offline, finale and print");
  }

  // Test a chapter milestone, motion enabled, and redraw in an isolated test profile.
  {
   const milestoneContext=await browser.newContext({viewport:{width:390,height:844},locale:"ja-JP",reducedMotion:"no-preference"});
   const milestonePage=await milestoneContext.newPage();
   try{
    await milestonePage.goto(url);
    await milestonePage.waitForFunction(n=>APPROVED_ASSETS.size===n,production.assets.length);
    await milestonePage.evaluate(()=>{state=normalize({collected:["kama","wash","hibachi","andon"],clues:{},ruby:true});save();render()});
    assert.equal(await milestonePage.locator(".journal-lamps .lit").count(),4);
    await click(milestonePage,'.home-guide [data-resume-room="iron"]');
    await findClueAt(milestonePage,0);
    await findClueAt(milestonePage,1);
    await click(milestonePage,'button[data-act="encounter"]');
    assert((await milestonePage.locator(".scene .spirit").evaluate(e=>getComputedStyle(e).animationName)).includes("lantern-arrival"),"encounter motion enabled");
    const a=await milestonePage.evaluate(()=>({identity:current.options.indexOf(current.tool),usage:current.answer}));
    await click(milestonePage,'button[data-answer="'+a.identity+'"]');
    await click(milestonePage,'button[data-answer="'+a.usage+'"]');
    assert((await milestonePage.locator(".chapter-unlock").innerText()).includes("第二章"));
    assert.equal(await milestonePage.locator(".discovery-stamp").evaluate(e=>getComputedStyle(e).animationName),"lantern-stamp");
    assert.equal((await readState(milestonePage)).collected.length,5);
    await shot(milestonePage,"chapter-milestone");
    await milestonePage.evaluate(()=>{state.calm=true;render()});
    assert.equal(await milestonePage.locator(".discovery-motion,.entry.reveal").count(),0);
    await click(milestonePage,'header button[data-view="home"]');
    assert.equal(await milestonePage.locator('[data-journal-chapter="1"].is-complete').count(),1);
    assert.equal(await milestonePage.locator('[data-journal-chapter="2"]').getAttribute("data-journal-status"),"open");
    assert.equal(await milestonePage.evaluate(()=>chapterUnlocked(2)),true);
    const journalLabel=await milestonePage.locator('[data-journal-chapter="2"] small').evaluate(el=>{const copy=el.cloneNode(true);copy.querySelectorAll("rt,rp").forEach(n=>n.remove());return copy.textContent});
    assert(journalLabel.includes("探索できる"),"visible label without phonetic ruby text");
    assert.equal(await milestonePage.locator(".journal-lamps .lit").count(),5);
    console.log("PASS chapter milestone, lantern journal, optional motion and no repeat awards");
   }finally{await milestoneContext.close()}
  }

  // Exercise a real worker installation and activation without publishing a dummy release.
  const context=await browser.newContext({viewport:{width:390,height:844},locale:"ja-JP",reducedMotion:"reduce"});
  const page=await context.newPage(),errors=[];page.on("pageerror",err=>errors.push(String(err)));page.on("dialog",d=>d.accept());
  try{
   await page.goto(url);
   await waitFor(page,()=>!!navigator.serviceWorker.controller&&!!pwaRegistration?.active);
   await page.waitForFunction(n=>APPROVED_ASSETS.size===n,production.assets.length);
   await click(page,'header button[data-view="map"]');
   await click(page,'button[data-room="kama"]');
   await findClueAt(page,0);
   await findClueAt(page,1);
   await click(page,'button[data-act="encounter"]');
   const answer=await page.evaluate(()=>({identity:DATA[0].options.indexOf(DATA[0].tool),usage:DATA[0].answer}));
   await click(page,'button[data-answer="'+answer.identity+'"]');await click(page,'button[data-answer="'+answer.usage+'"]');
   await click(page,'header button[data-view="settings"]');
   const originalState=await readState(page);
   assert(originalState.collected.includes("kama"));
   const prepared=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));
   assert.equal(prepared.ok,true);assert.equal(prepared.cached,production.assets.length);
   const original=await page.evaluate(()=>swRequest("STATUS"));
   const wrong="assets/tool-sewing.webp",missing="assets/tool-radio.webp",source="assets/tool-kama.webp";
   await page.evaluate(async({release,wrong,missing,source})=>{
    const key=(await caches.keys()).find(k=>k.endsWith(":art:"+release)),cache=await caches.open(key);
    const response=await cache.match(new URL(source,location.href).href);
    await cache.put(new URL(wrong,location.href).href,response);
    await cache.delete(new URL(missing,location.href).href);
   },{release:original.release,wrong,missing,source});
   const simulatedRelease=original.release+"-update-test";
   const workerSource=await fs.readFile(path.join(root,"sw.js"),"utf8");
   servedWorker=workerSource.replace('const RELEASE="'+original.release+'";','const RELEASE="'+simulatedRelease+'";');
   assert.notEqual(servedWorker,workerSource);
   for(const p of production.assets)blockedPaths.add(p);
   // rc.119: deliver one wrong-version core file, with the right MIME, during a real update.
   // The browser must reject the candidate and keep the current active worker and record.
   substitutedPaths.set("missions.js","/* simulated partial deployment: stale script */");
   try{
    const failed=await page.evaluate(async()=>{
     let timer,listener;const rejected=new Promise((resolve,reject)=>{
      timer=setTimeout(()=>reject(Error("failed update did not settle")),60000);
      listener=()=>{const w=pwaRegistration.installing;if(!w)return;const changed=()=>{if(w.state==="redundant")resolve("redundant");else if(w.state==="installed")resolve("installed")};w.addEventListener("statechange",changed);changed()};
      pwaRegistration.addEventListener("updatefound",listener);
     });
     try{await pwaRegistration.update();return await rejected}finally{clearTimeout(timer);pwaRegistration.removeEventListener("updatefound",listener)}
    });
    assert.equal(failed,"redundant","mixed-version candidate must not install");
    assert.equal(await page.evaluate(()=>!!pwaRegistration.waiting),false);
    assert.equal((await page.evaluate(()=>swRequest("STATUS"))).release,original.release);
    assert.equal(await page.evaluate(release=>caches.keys().then(keys=>keys.some(k=>k.endsWith(":shell:"+release))),simulatedRelease),false,"failed candidate shell cleaned up");
    assert.deepEqual(await readState(page),originalState,"failed update preserves collection");
    await click(page,'header button[data-view="book"]');
    await page.waitForFunction(()=>{const i=document.querySelector('button[data-entry="kama"] img[data-art-path="assets/restored-kama.webp"]');return i&&i.complete&&i.naturalWidth===512});
    await click(page,'header button[data-view="settings"]');
    assert.equal((await page.evaluate(()=>swRequest("STATUS"))).release,original.release,"old app still usable");
   }finally{substitutedPaths.clear()}
   // Serve a different worker byte sequence on retry so the browser detects a new install attempt.
   servedWorker+="\n// retry after complete deployment\n";
   await page.evaluate(()=>pwaRegistration.update());
   await page.waitForFunction(()=>!!pwaRegistration?.waiting&&updateAvailable,undefined,{timeout:90000});
   const migrated=await page.evaluate(()=>swRequest("STATUS",pwaRegistration.waiting));
   assert.equal(migrated.release,simulatedRelease);assert.equal(migrated.shellReady,true);
   assert.equal(migrated.cached,production.assets.length-2,"only byte-identical images migrate");
   assert.equal(migrated.ok,false);
   assert(await page.evaluate(release=>caches.keys().then(keys=>keys.some(k=>k.endsWith(":art:"+release))),original.release),"old cache remains until activation");
   await Promise.all([page.waitForEvent("load",{timeout:90000}),click(page,'button[data-act="pwa-update"]')]);
   await waitFor(page,()=>!!navigator.serviceWorker.controller&&!!pwaRegistration?.active);
   await page.waitForFunction(async release=>(await swRequest("STATUS")).release===release,simulatedRelease,{timeout:90000});
   assert.deepEqual(await readState(page),originalState,"worker activation preserves learning progress");
   const status=await page.evaluate(()=>swRequest("STATUS"));
   assert.equal(status.cached,production.assets.length-2);
   assert(!(await page.evaluate(release=>caches.keys().then(keys=>keys.some(k=>k.endsWith(":art:"+release))),original.release)),"obsolete cache cleaned after activation");
   blockedPaths.clear();
   const repaired=await page.evaluate(()=>swRequest("PREPARE_OFFLINE"));
   assert.equal(repaired.ok,true);assert.equal(repaired.reused,production.assets.length-2);assert.equal(repaired.downloaded,2,"only missing or mismatched images downloaded");
   await context.setOffline(true);await page.reload();await waitFor(page,()=>document.querySelector("#app h1"));
   assert.deepEqual(await readState(page),originalState,"offline reopen after update retains record");
   await page.waitForFunction(n=>APPROVED_ASSETS.size===n,production.assets.length);
   await click(page,'header button[data-view="book"]');
   await page.waitForFunction(()=>{const i=document.querySelector('button[data-entry="kama"] img[data-art-path="assets/restored-kama.webp"]');return i&&i.complete&&i.naturalWidth===512});
   assert.deepEqual(errors,[],"update scenario browser errors");
   console.log("PASS real worker update: "+migrated.cached+" verified images retained, two repaired, learning record preserved");
  }finally{blockedPaths.clear();substitutedPaths.clear();await context.close();servedWorker=null}
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
