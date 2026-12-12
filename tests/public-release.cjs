"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const path=require("node:path");
const {createHash}=require("node:crypto");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,"..");
const output=path.join(root,"artifacts","public-release");
const base=new URL(process.env.PUBLIC_BASE_URL||"https://manabitane.jp/tsukumogami-tankentai/");
const legacy=new URL(process.env.PUBLIC_LEGACY_URL||"https://kou-no1.github.io/tsukumogami-tankentai/");
assert.equal(base.protocol,"https:");
assert(base.pathname.endsWith("/")&&!base.username&&!base.password&&!base.search&&!base.hash,"base URL must be an HTTPS directory");
const {readCoreContract,validateLocalRelease}=require("./release-contract.cjs");
const core=readCoreContract(root).publicFiles;
const hash=(data)=>createHash("sha256").update(data).digest("hex");
const blobHash=(data)=>createHash("sha1").update("blob "+data.length+"\0").update(data).digest("hex");
const report={base:base.href,legacy:legacy.href,checkedAt:new Date().toISOString(),routes:{},core:[],images:[],browser:{},result:"running"};
// Check public entry points separately. Never follow a downgrade or an untrusted host.
async function inspectRoute(start){
 const steps=[];let current=new URL(start);
 for(let i=0;i<6;i++){
  if(![base.origin,legacy.origin,"http://"+base.host].includes(current.origin))return {ok:false,steps,error:"unexpected origin: "+current.origin};
  try{
   const res=await fetch(current,{redirect:"manual",signal:AbortSignal.timeout(15000),cache:"no-store"});
   const location=res.headers.get("location");
   steps.push({url:current.href,status:res.status,location});
   await res.body?.cancel();
   if(res.status>=300&&res.status<400&&location){
    const next=new URL(location,current);
    if(current.protocol==="https:"&&next.protocol!=="https:")return {ok:false,steps,error:"HTTPS downgrade: "+next.href};
    current=next;continue;
   }
   return {ok:res.status===200&&current.href===base.href&&current.protocol==="https:",steps,final:current.href};
  }catch(e){return {ok:false,steps,error:String(e.cause||e)}}
 }
 return {ok:false,steps,error:"too many redirects"};
}
async function checkRoutes(){
 const httpBase=new URL(base);httpBase.protocol="http:";
 const [canonical,alias,http]=await Promise.all([inspectRoute(base),inspectRoute(legacy),inspectRoute(httpBase)]);
 report.routes={canonical,alias,http};
 console.log("PUBLIC ROUTES "+JSON.stringify(report.routes));
 return canonical.ok;
}
async function get(relative,mime){
 const url=new URL(relative,base);
 const res=await fetch(url,{redirect:"error",signal:AbortSignal.timeout(20000),cache:"no-store"});
 const actual=new URL(res.url);
 assert.equal(actual.protocol,"https:","HTTPS required "+relative);
 assert.equal(actual.origin,base.origin,"unexpected redirect origin "+relative);
 assert(actual.pathname.startsWith(base.pathname),"unexpected redirect path "+relative);
 assert.equal(res.status,200,"public status "+relative);
 const type=(res.headers.get("content-type")||"").toLowerCase();
 assert(type.includes(mime),"public MIME "+relative+": "+type);
 return Buffer.from(await res.arrayBuffer());
}
// Pages deployment may lag a push. Confirm the two release files first, bounded retries.
async function waitForRelease(){
 const names=["index.html","sw.js","missions.html","missions.js","learning-path.js"];
 const local=await Promise.all(names.map(p=>fs.readFile(path.join(root,p))));
 for(let attempt=1;attempt<=6;attempt++){
  try{
   const remote=await Promise.all(names.map(p=>get(p,core[p])));
   assert(remote.every((b,i)=>hash(b)===hash(local[i])),"published shell is not yet the checked-out release");
   return;
  }catch(e){
   console.log("Deployment probe "+attempt+"/6: "+e.message);
   if(attempt===6)throw e;
   await new Promise(resolve=>setTimeout(resolve,12000));
  }
 }
}
async function checkFiles(){
 const expected=JSON.parse(await fs.readFile(path.join(root,"assets/manifest.json"),"utf8"));
 assert.equal(expected.version,1);assert.equal(expected.assets.length,136);assert(expected.assets.includes("assets/tool-phone.webp"));assert(!expected.assets.includes("assets/modern-abacus.webp"));for(const id of ["kama","wash","hibachi","andon","iron","senba","tomi","mill","hoe","basket","thresh","slate","brush","randoseru","kendama","otedama","phone","tv","gramophone","chabudai","icebox","radio","sewing"])assert(expected.assets.includes("assets/modern-"+id+".webp"),"published modern artwork "+id);
 const homepage=await get("./","text/html");
 for(const [relative,mime] of Object.entries(core)){
  const actual=relative==="index.html"?homepage:await get(relative,mime);
  const local=await fs.readFile(path.join(root,relative));
  assert.equal(hash(actual),hash(local),"public file differs from checked-out release: "+relative);
  report.core.push({path:relative,bytes:actual.length,sha256:hash(actual)});
 }
 const banner=JSON.parse(await fs.readFile(path.join(root,"assets/banner-media.json"),"utf8"));
 assert.equal(banner.enabled,true,"production banner enabled");
 const mediaConfig=await get("assets/banner-media.json","json");
 assert.equal(hash(mediaConfig),hash(await fs.readFile(path.join(root,"assets/banner-media.json"))),"published banner config");
 report.banner=[];
 for(const [relative,mime,digest] of [[banner.poster,"image/webp",banner.posterSha256],[banner.video,"video/mp4",banner.videoSha256]]){
  const actual=await get(relative,mime);assert.equal(hash(actual),digest,"published banner asset "+relative);assert.equal(hash(await fs.readFile(path.join(root,relative))),digest,"local banner asset "+relative);report.banner.push({path:relative,bytes:actual.length,sha256:digest});
 }
 const directIndex=await get("index.html","text/html");
 assert.equal(hash(directIndex),hash(homepage),"directory index and direct HTML differ");
 let next=0;
 async function worker(){
  while(next<expected.assets.length){
   const relative=expected.assets[next++];
   assert(/^assets\/[a-z0-9-]+\.webp$/.test(relative),"asset path");
   const data=await get(relative,"image/webp");
   assert.equal(blobHash(data),expected.revisions[relative],"published artwork mismatch: "+relative);
   report.images.push({path:relative,bytes:data.length,revision:blobHash(data)});
  }
 }
 await Promise.all(Array.from({length:4},()=>worker()));
 assert.equal(report.images.length,expected.assets.length);
 console.log("PASS public HTTPS/MIME/core bytes and all "+report.images.length+" artwork revisions");
 return expected;
}
async function click(page,selector){await page.locator(selector).first().click()}
async function wait(page,predicate,arg,timeout=30000){await page.waitForFunction(predicate,arg,{timeout})}
async function saved(page){return page.evaluate(()=>JSON.parse(localStorage.getItem("tsukumogami:v1")||"null"))}
async function screenshot(page,name){
 const width=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,client:document.documentElement.clientWidth}));
 assert(width.scroll<=width.client+2,name+" horizontal overflow");
 await page.screenshot({path:path.join(output,name+".png"),fullPage:true,animations:"disabled"});
}
async function checkBrowser(expected){
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844},locale:"ja-JP",hasTouch:true,reducedMotion:"reduce"});
 const page=await context.newPage(),errors=[];
 page.on("pageerror",e=>errors.push(String(e)));
 try{
  await page.goto(base.href,{waitUntil:"load"});
  assert.equal(page.url(),base.href,"canonical public URL");
  await wait(page,n=>APPROVED_ASSETS.size===n,expected.assets.length);
  await wait(page,()=>{const i=document.querySelector('img[data-art-path="assets/title.webp"]');return i?.complete&&i.naturalWidth>0});
  await wait(page,()=>!!navigator.serviceWorker?.controller&&!!pwaRegistration?.active,undefined,60000);
  const scope=await page.evaluate(()=>pwaRegistration.scope);
  assert.equal(scope,base.href,"worker scope");
  assert.equal(await page.evaluate(()=>window.isSecureContext),true);
  report.browser.scope=scope;
  await wait(page,()=>{const p=document.querySelector(".banner-poster");return p&&!p.hidden&&p.complete&&p.naturalWidth>0});
  assert(await page.locator(".banner-video").isHidden(),"reduced motion hides video");
  await screenshot(page,"public-title");
  await page.emulateMedia({reducedMotion:"no-preference"});
  const video=page.locator(".banner-video");
  if(await video.evaluate(v=>!!v.canPlayType('video/mp4; codecs="avc1.42E01E"'))){
   await wait(page,()=>{const v=document.querySelector(".banner-video");return v&&!v.paused&&v.readyState>=2&&v.currentTime>0});
   await click(page,".banner-control");await wait(page,()=>document.querySelector(".banner-video")?.paused);
   report.browser.bannerPlayback="pass";
  }else{report.browser.bannerPlayback="unsupported H.264; static poster verified"}
  await page.emulateMedia({reducedMotion:"reduce"});
  await click(page,'header button[data-view="map"]');
  assert(await page.locator('button[data-chapter="2"]').isDisabled());
  await click(page,'button[data-room="kama"]');
  for(const i of [0,1]){
   const target=page.locator('button[data-clue="'+i+'"][data-place="marker"]');await target.scrollIntoViewIfNeeded();
   const box=await target.boundingBox();assert(box,"search target geometry");
   await page.mouse.click(box.x+box.width/2,box.y+box.height/2);
  }
  await click(page,'button[data-act="encounter"]');
  const answer=await page.evaluate(()=>({identity:DATA[0].options.indexOf(DATA[0].tool),usage:DATA[0].answer}));
  await click(page,'button[data-answer="'+answer.identity+'"]');
  await click(page,'button[data-answer="'+answer.usage+'"]');
  const record=await saved(page);
  assert.deepEqual(record.collected,["kama"]);
  await screenshot(page,"public-discovery");
  await click(page,'header button[data-view="settings"]');
  await click(page,'button[data-act="pwa-prepare"]');
  await wait(page,n=>!pwaBusy&&document.getElementById("pwa-status")?.textContent.includes("画像 "+n+" / "+n+" 枚を保存しました"),expected.assets.length,180000);
  const status=await page.evaluate(()=>swRequest("STATUS"));
  assert.equal(status.ok,true);assert.equal(status.shellReady,true);assert.equal(status.cached,expected.assets.length);
  report.browser.offlinePrepared=status;
  // This is a fresh isolated browser's simulated network disconnection,
  // not a change to the public server or any learner's data.
  await context.setOffline(true);
  await page.reload();
  await wait(page,n=>APPROVED_ASSETS.size===n,expected.assets.length);
  assert.deepEqual(await saved(page),record,"saved progress after public offline reload");
  await click(page,'header button[data-view="book"]');
  const card=page.locator('button[data-entry="kama"]');await card.scrollIntoViewIfNeeded();
  await wait(page,()=>{const i=document.querySelector('button[data-entry="kama"] img[data-art-path="assets/restored-kama.webp"]');return i?.complete&&i.naturalWidth===512});
  await card.click();
  await click(page,'button[data-portrait-choice="original"]');
  await wait(page,()=>{const i=document.querySelector('[data-portrait-panel="original"] img[data-art-path="assets/yokai-kama.webp"]');return i?.complete&&i.naturalWidth===512});
  await screenshot(page,"public-offline-collection");
  // Match the full application after publication, not only the original exploration pages.
  const checks=[["learn.html?course=grade3-life-tools&tool=wash","#learn-app",1],["missions.html?mode=parts&tool=wash","[data-part]",2],["missions.html?mode=lessonpack&theme=rice",".m-product-sheet",2],["missions.html?mode=atlas","[data-atlas-tool]",24],["missions.html?mode=journeys&journey=school-day","[data-journey-tool]",3],["missions.html?mode=classroom&theme=rice","[data-classroom-stage]",5],["missions.html?mode=offline","#workshop-offline-check",1],["docs/lesson-pack-sample.html",".page",3]];
  report.browser.offlinePages=[];
  for(const [relative,selector,count] of checks){
   const response=await page.goto(new URL(relative,base).href);
   assert(response?.fromServiceWorker(),"public offline page not served by worker: "+relative);
   assert.equal(await page.locator(selector).count(),count,"public offline contents: "+relative);
   await wait(page,()=>[...document.images].filter(im=>im.getAttribute("src")&&!im.hidden).every(im=>im.complete&&im.naturalWidth>0));
   assert.deepEqual(await saved(page),record,"public offline read-only navigation preserves adventure: "+relative);
   if(relative==="missions.html?mode=offline"){await click(page,"#workshop-offline-check");await wait(page,()=>document.getElementById("workshop-offline-status")?.textContent.includes("136枚の絵の準備ができました"))}
   report.browser.offlinePages.push({path:relative,fromServiceWorker:true,items:count});
  }
  assert.deepEqual(errors,[],"public browser JavaScript errors");
  report.browser.offlineRecordPreserved=true;
  report.browser.errors=errors;
  console.log("PASS public browser exploration, scoped PWA and offline collection");
 }finally{await context.close();await browser.close()}
}
// A real public HTTP navigation is checked separately from the strict raw HTTP
// redirect requirement. This exercises the application's recovery guard when
// the hosting layer still returns an HTTP document. No existing learner data
// or browser profile is used, and a client redirect never counts as enforcement.
async function checkPublicHttpRecovery(){
 const httpBase=new URL(base);httpBase.protocol="http:";
 const browser=await chromium.launch({headless:true});
 const context=await browser.newContext({viewport:{width:390,height:844},locale:"ja-JP",serviceWorkers:"block"});
 const page=await context.newPage(),responses=[],errors=[];
 const result={status:"running",responses};
 report.browser.httpRecovery=result;
 page.on("pageerror",e=>errors.push(String(e)));
 page.on("response",res=>{
  const req=res.request();
  if(req.isNavigationRequest()&&req.frame()===page.mainFrame()){
   responses.push({url:res.url(),status:res.status()});
  }
 });
 try{
  // An immediate location.replace may abort the original navigation after the
  // initial document commits. The canonical URL and secure context are still
  // required below; unrelated navigation errors must not be ignored.
  try{await page.goto(httpBase.href,{waitUntil:"commit",timeout:30000})}
  catch(e){if(!String(e).includes("net::ERR_ABORTED"))throw e}
  await page.waitForURL(base.href,{waitUntil:"domcontentloaded",timeout:30000});
  assert.equal(page.url(),base.href,"HTTP browser destination");
  assert.equal(await page.evaluate(()=>window.isSecureContext),true,"HTTP browser secure context");
  await wait(page,()=>{const i=document.querySelector('img[data-art-path="assets/title.webp"]');return i?.complete&&i.naturalWidth>0});
  assert.deepEqual(errors,[],"HTTP entry browser errors");
  result.final=page.url();
  result.httpDocumentObserved=responses.some(r=>r.url===httpBase.href&&r.status===200);
  result.status="pass";
  console.log("PASS public HTTP browser recovery (does not replace server enforcement) "+JSON.stringify(result));
 }catch(error){result.status="fail";result.error=String(error.stack||error);throw error}
 finally{await context.close();await browser.close()}
}

async function main(){
 await fs.mkdir(output,{recursive:true});
 try{
  report.localContract=validateLocalRelease(root);
  const canonicalOk=await checkRoutes();
  assert(canonicalOk,"canonical HTTPS route unavailable; see routes in result.json");
  await waitForRelease();
  const expected=await checkFiles();
  await checkBrowser(expected);
  report.contentAndPwa="pass";
  await checkPublicHttpRecovery();
  // Do not mark an insecure legacy or HTTP entrance as release-ready,
  // even when direct HTTPS access is working.
  assert(report.routes.alias.ok,"legacy GitHub Pages link does not safely reach canonical HTTPS");
  assert(report.routes.http.ok,"HTTP entry does not redirect to canonical HTTPS");
  report.result="pass";
 }catch(error){report.result="fail";report.error=String(error.stack||error);throw error}
 finally{await fs.writeFile(path.join(output,"result.json"),JSON.stringify(report,null,2)+"\n")}
}
main().catch(e=>{console.error(e);process.exitCode=1});
