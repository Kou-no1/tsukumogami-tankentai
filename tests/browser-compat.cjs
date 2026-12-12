"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const path=require("node:path");
const http=require("node:http");
const {webkit,firefox}=require("playwright");
const engine=process.argv[2];
if(!["webkit","firefox"].includes(engine))throw Error("Choose webkit or firefox");
const root=path.resolve(__dirname,".."),prefix="/tsukumogami-tankentai/";
const out=path.join(root,"artifacts","browser-compat",engine);
const mime={".css":"text/css",".html":"text/html; charset=utf-8",".js":"application/javascript",".json":"application/json",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp"};
let originDown=false;
const server=http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,"http://localhost");
  if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
  if(originDown){res.writeHead(503,{"content-type":"text/plain","cache-control":"no-store"}).end("offline test");return}
  const rel=decodeURIComponent(u.pathname.slice(prefix.length))||"index.html";
  const file=path.resolve(root,rel);
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
  const body=await fs.readFile(file);
  res.writeHead(200,{"content-type":mime[path.extname(file)]||"application/octet-stream","cache-control":"no-store"}).end(body);
 }catch{if(!res.headersSent)res.writeHead(404);res.end()}
});
async function wait(page,predicate,arg,timeout=30000){await page.waitForFunction(predicate,arg,{timeout})}
async function click(page,selector){await page.locator(selector).first().click()}
async function findClueAt(page,i){
 await page.locator("[data-search-scene]").scrollIntoViewIfNeeded();
 const point=await page.evaluate(i=>{const r=document.querySelector("[data-search-scene]").getBoundingClientRect(),p=(roomMeta(current)?.hotspots||FALLBACK_POINTS)[i];return {x:r.left+r.width*p[0]/100,y:r.top+r.height*p[1]/100}},i);
 if(engine==="webkit")await page.touchscreen.tap(point.x,point.y);else await page.mouse.click(point.x,point.y);
}
async function state(page){return page.evaluate(()=>JSON.parse(localStorage.getItem("tsukumogami:v1")||"null"))}
async function imageReady(page,selector,width=0){
 await page.locator(selector).first().scrollIntoViewIfNeeded();
 await wait(page,({selector,width})=>{const img=document.querySelector(selector);return img?.complete&&img.naturalWidth>0&&(!width||img.naturalWidth===width)},{selector,width});
}
async function shot(page,name){
 const size=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
 assert(size.scroll<=size.client+2,name+" horizontal overflow "+JSON.stringify(size));
 await page.screenshot({path:path.join(out,name+".png"),fullPage:true,animations:"disabled"});
}
async function allImages(page,paths){
 return page.evaluate(async paths=>{let n=0;for(const p of paths){const img=new Image();img.src=p;await img.decode();if(img.naturalWidth)n++}return n},paths);
}
async function main(){
 await fs.mkdir(out,{recursive:true});
 const production=JSON.parse(await fs.readFile(path.join(root,"assets/manifest.json"),"utf8"));
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const url="http://127.0.0.1:"+server.address().port+prefix;
 const browser=await ({webkit,firefox})[engine].launch({headless:true});
 const viewport=engine==="webkit"?{width:390,height:844}:{width:768,height:1024};
 const context=await browser.newContext({viewport,locale:"ja-JP",reducedMotion:"reduce",acceptDownloads:true,...(engine==="webkit"?{isMobile:true,hasTouch:true,deviceScaleFactor:2}:{})});
 const page=await context.newPage(),errors=[];
 page.on("pageerror",err=>errors.push(String(err)));page.on("dialog",d=>d.accept());
 try{
  await page.goto(url);
  await wait(page,n=>APPROVED_ASSETS.size===n,production.assets.length);
  await imageReady(page,'img[data-art-path="assets/title.webp"]');
  await shot(page,"title");
  assert.equal(await allImages(page,production.assets),production.assets.length,"every published image decodes");
  console.log("PASS "+engine+": online artwork");
  await click(page,'header button[data-view="map"]');
  assert(await page.locator('button[data-chapter="2"]').isDisabled(),"chapter gate");
  await click(page,'button[data-room="kama"]');
  assert(await page.locator('button[data-act="encounter"]').isDisabled());
  assert.equal(await page.locator("[data-search-scene] .spot-number").count(),0,"unfound locations have no number labels");
  assert.equal(await page.locator(".search-support").getAttribute("open"),null,"assistance is optional");
  await findClueAt(page,0);
  await page.reload();
  await wait(page,()=>document.querySelector('.adventure-guide [data-resume-room="kama"]'));
  assert.deepEqual((await state(page)).clues.kama,[0],"clue survives reload");
  await click(page,'.adventure-guide [data-resume-room="kama"]');
  await findClueAt(page,1);
  await imageReady(page,'.scene img[data-art-path="assets/room-kama.webp"]');
  await shot(page,"exploration");
  await click(page,'button[data-act="encounter"]');
  const answer=await page.evaluate(()=>({identity:DATA[0].options.indexOf(DATA[0].tool),usage:DATA[0].answer}));
  await click(page,'button[data-answer="'+answer.identity+'"]');
  await click(page,'button[data-answer="'+answer.usage+'"]');
  assert((await state(page)).collected.includes("kama"),"collection saved");
  await imageReady(page,'[data-portrait-panel="restored"] img[data-art-path="assets/restored-kama.webp"]',512);
  await click(page,'button[data-portrait-choice="original"]');
  await imageReady(page,'[data-portrait-panel="original"] img[data-art-path="assets/yokai-kama.webp"]',512);
  await click(page,'button[data-portrait-choice="restored"]');
  await shot(page,"recovered");
  await click(page,'header button[data-view="book"]');
  await click(page,'button[data-book-chapter="1"]');
  await click(page,'button[data-book-status="found"]');
  assert.equal(await page.locator(".book-grid .book-card").count(),1);
  await click(page,'button[data-book-mode="tools"]');
  await imageReady(page,'button[data-exhibit="kama"] img[data-art-path="assets/tool-kama.webp"]',512);
  await page.setViewportSize({width:320,height:720});await shot(page,"narrow-book");await page.setViewportSize(viewport);
  await click(page,'button[data-exhibit="kama"]');
  await click(page,'button[data-art-zoom="tool"]');
  assert(await page.locator("#art-viewer").isVisible());
  await imageReady(page,"#art-viewer-image",512);
  await click(page,'#art-viewer [data-art-scale="zoom"]');
  await page.setViewportSize({width:320,height:720});await shot(page,"narrow-zoom");await page.setViewportSize(viewport);
  await click(page,'#art-viewer [data-art-viewer-close]');
  assert(!(await page.locator("#art-viewer").isVisible()));
  await click(page,'header button[data-view="settings"]');
  const ruby=page.locator('[data-setting="ruby"]');
  assert(await page.locator("#app ruby").count()>0);
  await ruby.uncheck();assert.equal(await page.locator("#app ruby").count(),0);
  await click(page,'header button[data-view="home"]');assert.equal(await page.locator("#app ruby").count(),0);
  await click(page,'header button[data-view="map"]');assert.equal(await page.locator("#app ruby").count(),0);
  await click(page,'header button[data-view="settings"]');assert.equal(await ruby.isChecked(),false);
  await ruby.check();
  const backup=await page.evaluate(()=>({app:"tsukumogami-tankentai",schema:1,progress:{...empty(),collected:DATA.filter(t=>t.chapter===1).map(t=>t.id)}}));
  await page.locator("#backup-file").setInputFiles({name:"compat.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(backup))});
  await click(page,'button[data-act="backup-import"]');
  assert.equal((await state(page)).collected.length,5);
  const record=await state(page);
  console.log("PASS "+engine+": exploration, comparison, narrow layout, zoom, ruby and backup");
  await wait(page,()=>!!navigator.serviceWorker?.controller&&!!pwaRegistration?.active,undefined,60000);
  await click(page,'button[data-act="pwa-prepare"]');
  await wait(page,n=>!pwaBusy&&document.getElementById("pwa-status")?.textContent.includes("画像 "+n+" / "+n+" 枚を保存しました"),production.assets.length,180000);
  const status=await page.evaluate(()=>swRequest("STATUS"));
  assert.equal(status.shellReady,true);assert.equal(status.cached,production.assets.length);assert.equal(status.ok,true);
  await shot(page,"offline-ready");
  originDown=true;
  await page.reload();
  await wait(page,n=>APPROVED_ASSETS.size===n,production.assets.length);
  assert.deepEqual(await state(page),record,"offline reopen preserves progress");
  await imageReady(page,'img[data-art-path="assets/title.webp"]');
  await click(page,'header button[data-view="map"]');
  await click(page,'button[data-chapter="2"]');
  await imageReady(page,'.chapter-banner img[data-art-path="assets/map-farm.webp"]');
  await click(page,'button[data-room="senba"]');
  await imageReady(page,'.scene img[data-art-path="assets/room-senba.webp"]');
  await shot(page,"offline-exploration");
  const cached=await allImages(page,production.assets);
  assert.equal(cached,production.assets.length,"all images remain available during origin failure");
  // Synthetic record in this isolated browser only; no production profile.
  await page.evaluate(()=>{state=normalize({...state,collected:DATA.filter(t=>t.chapter<=3).map(t=>t.id)});save();render()});
  const calcBefore=await state(page);
  await click(page,'header button[data-view="museum"]');
  await click(page,'button[data-wing="3"]');
  await click(page,'button[data-exhibit="abacus"]');
  const calcAfterNavigation=await state(page);
  for(const key of ["7","mul","8","equals"])await click(page,'[data-calc-key="'+key+'"]');
  assert.equal(await page.locator("[data-calc-result]").textContent(),"56");
  assert.deepEqual(await state(page),calcAfterNavigation,"calculator exercise preserves record");
  assert.deepEqual(calcAfterNavigation.collected,calcBefore.collected);
  await page.setViewportSize({width:320,height:720});await shot(page,"narrow-calculator");await page.setViewportSize(viewport);
  // Phone labels and comparison viewer in each engine, offline, with ruby enabled.
  await page.evaluate(()=>{state=normalize({...state,collected:DATA.map(t=>t.id),ruby:true});save();render()});
  await click(page,'header button[data-view="museum"]');
  await click(page,'button[data-wing="4"]');
  await click(page,'button[data-exhibit="phone"]');
  const phoneRecord=await state(page),note=page.locator("[data-phone-art-note]");
  assert.equal(await note.getAttribute("data-phone-art-mode"),"illustration");
  assert.equal(await note.locator("ruby").count()>0,true,"phone label has ruby");
  assert((await note.evaluate(el=>{const copy=el.cloneNode(true);copy.querySelectorAll("rt,rp").forEach(n=>n.remove());return copy.textContent})).includes("黒電話の外観イメージ"));
  for(const [kind,asset] of [["compare-old","tool-phone"],["compare-now","modern-phone"]]){
   await click(page,'button[data-art-zoom="'+kind+'"]');
   assert(await page.locator("#art-viewer").isVisible());
   await imageReady(page,"#art-viewer-image",512);
   assert.equal(await page.locator("#art-viewer-image").getAttribute("src"),"assets/"+asset+".webp");
   await click(page,'#art-viewer [data-art-viewer-close]');
   assert.equal(await page.evaluate(()=>document.activeElement.dataset.artZoom),kind);
  }
  assert.deepEqual(await state(page),phoneRecord,"comparison zoom is read-only");
  assert.deepEqual(errors,[],engine+" JavaScript errors");
  console.log("PASS "+engine+": "+cached+" images and PWA offline");
 }finally{originDown=false;await context.close();await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
