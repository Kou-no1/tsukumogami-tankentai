"use strict";
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const path = require("node:path");
const http = require("node:http");
const {createHash}=require("node:crypto");
const {chromium} = require("playwright");
const root = path.resolve(__dirname, ".."), prefix="/tsukumogami-tankentai/";
const output=path.join(root,"artifacts","browser-smoke");
const mime={".html":"text/html; charset=utf-8",".js":"application/javascript",".json":"application/json",".webmanifest":"application/manifest+json",".svg":"image/svg+xml",".png":"image/png",".webp":"image/webp"};
const server=http.createServer(async(req,res)=>{
 try{
  const u=new URL(req.url,"http://localhost");
  if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}
  const rel=decodeURIComponent(u.pathname.slice(prefix.length))||"index.html";
  const file=path.resolve(root,rel);
  if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
  const buf=await fs.readFile(file);
  res.writeHead(200,{"content-type":mime[path.extname(file)]||"application/octet-stream","cache-control":"no-cache"}).end(buf);
 }catch{res.writeHead(404).end("not found")}
});
async function click(page,selector){await page.locator(selector).first().click()}
async function readState(page){return page.evaluate(()=>JSON.parse(localStorage.getItem("tsukumogami:v1")||"null"))}
async function fit(page,label){const size=await page.evaluate(()=>({scroll:document.documentElement.scrollWidth,width:document.documentElement.clientWidth}));assert(size.scroll<=size.width+2,label+" horizontal overflow: "+JSON.stringify(size))}
async function shot(page,name){await fit(page,name);await page.screenshot({path:path.join(output,name+".png"),fullPage:true,animations:"disabled"})}
async function waitFor(page,predicate){await page.waitForFunction(predicate,undefined,{timeout:15000})}
async function main(){
 await fs.mkdir(output,{recursive:true});
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 const url="http://127.0.0.1:"+server.address().port+prefix;
 const browser=await chromium.launch({headless:true});
 try{
  for(const viewport of [{width:390,height:844},{width:768,height:1024},{width:1366,height:768}]){
   const tag=String(viewport.width);
   const context=await browser.newContext({viewport,locale:"ja-JP",reducedMotion:"reduce",acceptDownloads:true});
   const page=await context.newPage(), errors=[];
   page.on("pageerror",err=>errors.push(String(err)));
   page.on("dialog",d=>d.accept());
   await page.goto(url);
   await waitFor(page,()=>document.querySelector("#app h1"));
   await shot(page,tag+"-title");
   await click(page,'#app button[data-view="museum"]');
   await shot(page,tag+"-museum");
   await click(page,'header button[data-view="map"]');
   assert(await page.locator('button[data-chapter="2"]').isDisabled());
   await click(page,'button[data-room="kama"]');
   assert(await page.locator('button[data-act="encounter"]').isDisabled());
   await click(page,'button[data-clue="0"][data-place="tray"]');
   await click(page,'button[data-clue="1"][data-place="tray"]');
   await shot(page,tag+"-explore");
   await click(page,'button[data-act="encounter"]');
   const answer=await page.evaluate(()=>({identity:DATA[0].options.indexOf(DATA[0].tool),usage:DATA[0].answer}));
   await click(page,'button[data-answer="'+((answer.identity+1)%3)+'"]');
   await click(page,'button[data-answer="'+answer.identity+'"]');
   await click(page,'button[data-answer="'+answer.usage+'"]');
   assert((await readState(page)).collected.includes("kama"));
   await shot(page,tag+"-discovery");
   await click(page,'header button[data-view="settings"]');
   await waitFor(page,()=>document.querySelector("#app [data-setting=ruby]"));
   assert(await page.locator("#app ruby").count()>0,"ruby is rendered");
   await page.locator('[data-setting="ruby"]').uncheck();
   assert(await page.locator("#app ruby").count()===0,"ruby off");
   await page.locator('[data-setting="ruby"]').check();
   // A synthetic WebP fixture checks the real import pipeline without claiming it is production artwork.
   const base64=await page.evaluate(()=>{const c=document.createElement("canvas");c.width=760;c.height=335;const x=c.getContext("2d");x.fillStyle="#263a40";x.fillRect(0,0,760,335);x.fillStyle="#d8b77d";x.fillRect(130,100,180,180);return c.toDataURL("image/webp",0.85).split(",")[1]});
   const bytes=Buffer.from(base64,"base64"),digest=createHash("sha256").update(bytes).digest("hex");
   const fixture={app:"tsukumogami-tankentai",format:1,manifest:{version:1,assets:["assets/room-senba.webp"],rooms:{senba:{width:760,height:335,hotspots:[[28,52],[83,76]]}}},images:[{path:"assets/room-senba.webp",width:760,height:335,bytes:bytes.length,sha256:digest,base64}]};
   await page.locator("#art-pack-file").setInputFiles({name:"fixture-art.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(fixture))});
   await waitFor(page,()=>localArtUrls.size===1&&APPROVED_ASSETS.has("assets/room-senba.webp")&&!artBusy);
   assert((await readState(page)).collected.includes("kama"),"art import preserves progress");
   const bad=JSON.parse(JSON.stringify(fixture));bad.images[0].sha256="0".repeat(64);
   await page.locator("#art-pack-file").setInputFiles({name:"bad-art.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(bad))});
   await waitFor(page,()=>!artBusy&&artStatus.includes("読み込めません"));
   assert(await page.evaluate(()=>localArtUrls.size===1),"bad pack preserves previous artwork");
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
   await waitFor(page,()=>[...document.querySelectorAll("#app .status")].some(e=>/保存しました|準備完了|一部の画像/.test(e.textContent)));
   await context.setOffline(true);
   await page.reload();
   await waitFor(page,()=>document.querySelector("#app h1"));
   assert((await readState(page)).collected.length===24,"offline progress");
   await waitFor(page,()=>localArtUrls.size===1&&APPROVED_ASSETS.has("assets/room-senba.webp"));
   assert.equal(await page.evaluate(()=>roomMeta(DATA.find(t=>t.id==="senba")).hotspots[0][0]),28,"offline restored room metadata");
   await click(page,'header button[data-view="map"]');
   await click(page,'button[data-chapter="2"]');
   await waitFor(page,()=>{const x=document.querySelector('[data-room="senba"] img[data-art-path="assets/room-senba.webp"]');return !!x&&x.complete&&x.naturalWidth===760&&x.src.startsWith("blob:")});
   await shot(page,tag+"-offline-art");
   await click(page,'header button[data-view="settings"]');
   await click(page,'button[data-act="art-pack-clear"]');
   await waitFor(page,()=>localArtUrls.size===0&&!artBusy);
   assert((await readState(page)).collected.length===24,"clearing art preserves progress");
   await page.reload();
   await waitFor(page,()=>artStatus!=="端末に保存した素材を確認しています。");
   assert.equal(await page.evaluate(()=>localArtUrls.size),0,"clear persists");
   await click(page,'#app button[data-view="museum"]');
   await click(page,'button[data-act="festival-open"]');
   for(const i of [0,1,2,0])await click(page,'button[data-festival-answer="'+i+'"]');
   await click(page,'button[data-act="festival-finish"]');
   assert((await readState(page)).festivalComplete,"offline finale");
   await shot(page,tag+"-festival");
   await click(page,'button[data-act="certificate-open"]');
   await shot(page,tag+"-certificate");
   await page.pdf({path:path.join(output,tag+"-certificate.pdf"),format:"A4",printBackground:true,margin:{top:"10mm",bottom:"10mm",left:"10mm",right:"10mm"}});
   assert.deepEqual(errors,[],tag+" browser JS errors");
   await context.close();
   console.log("PASS "+tag+"px: touch layout, explore, ruby, backup, offline, finale and print");
  }
 }finally{await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
