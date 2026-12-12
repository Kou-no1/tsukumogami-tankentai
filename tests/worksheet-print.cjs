"use strict";
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const path=require("node:path");
const http=require("node:http");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,".."),output=path.join(root,"artifacts","worksheet-print");
const mime={".css":"text/css",".html":"text/html; charset=utf-8",".webp":"image/webp",".js":"application/javascript",".json":"application/json"};
const server=http.createServer(async(req,res)=>{
 try{const u=new URL(req.url,"http://localhost"),file=path.resolve(root,decodeURIComponent(u.pathname).replace(/^\/+/,""));if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}
 const bytes=await fs.readFile(file);res.writeHead(200,{"content-type":mime[path.extname(file)]||"application/octet-stream"}).end(bytes);
 }catch{res.writeHead(404).end()}
});
async function main(){
 await fs.mkdir(output,{recursive:true});await new Promise(r=>server.listen(0,"127.0.0.1",r));
 const browser=await chromium.launch();const page=await browser.newPage({viewport:{width:794,height:1123},locale:"ja-JP",serviceWorkers:"block"});const errors=[],rows=[];
 page.on("pageerror",e=>errors.push(String(e)));
 const click=selector=>page.locator(selector).click();
 async function capture(id,teacher=false,mono=false){
  await click(teacher?"#teacher":"#student");
  const isMono=await page.locator("#monoPrint").getAttribute("aria-pressed")==="true";
  if(isMono!==mono)await click("#monoPrint");
  const imgCount=await page.locator("#sheet img").evaluateAll(async imgs=>{await Promise.all(imgs.map(i=>i.decode()));if(imgs.some(i=>!i.naturalWidth))throw Error("image decode");return imgs.length});
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator("#sheet .missing").count(),0,id+" missing image");
  const sizes=await page.evaluate(()=>({width:document.documentElement.clientWidth,scroll:document.documentElement.scrollWidth}));
  assert(sizes.scroll<=sizes.width+2,id+" screen overflow");
  const name=id+"-"+(teacher?"teacher":"student")+"-"+(mono?"mono":"color");
  const file=path.join(output,name+".pdf");
  const bytes=await page.pdf({path:file,preferCSSPageSize:true,printBackground:!mono});
  const pages=(bytes.toString("latin1").match(/\/Type\s*\/Page\b/g)||[]).length;
  rows.push({id,teacher,mono,images:imgCount,pages,file:name+".pdf"});
  assert.equal(pages,1,name+" must fit one A4 page");
 }
 async function pair(id){await capture(id);await capture(id,true)}
 try{
  await page.goto("http://127.0.0.1:"+server.address().port+"/worksheet.html");await page.locator("#sheet h2").waitFor();
  for(let c=1;c<=4;c++){await click('#chapters button[data-chapter="'+c+'"]');const ids=await page.locator("#topics button").evaluateAll(bs=>bs.map(b=>b.dataset.id));for(const id of ids){await click('#topics button[data-id="'+id+'"]');await pair("compare-"+id)}}
  await click("#timelineMode");for(let i=0;i<6;i++){await click('#timelineTopics button[data-index="'+i+'"]');await pair("timeline-"+i)}
  await click("#lifeMapMode");for(let i=0;i<4;i++){await click('#lifeMapTopics button[data-index="'+i+'"]');await pair("map-"+i)}
  await click("#cardMode");for(let i=1;i<=4;i++){await click('#cardTopics button[data-chapter="'+i+'"]');await pair("cards-"+i)}
  await click("#museumMode");await pair("museum");
  assert.equal(rows.length,78,"39 templates x student/teacher");
  await click("#compareMode");await click('#chapters button[data-chapter="1"]');await click('#topics button[data-id="wash"]');await capture("compare-wash",false,true);await capture("compare-wash",true,true);
  await click("#timelineMode");await click('#timelineTopics button[data-index="5"]');await capture("timeline-5",false,true);await capture("timeline-5",true,true);
  await click("#lifeMapMode");await click('#lifeMapTopics button[data-index="2"]');await capture("map-2",false,true);await capture("map-2",true,true);
  await click("#cardMode");await click('#cardTopics button[data-chapter="4"]');await capture("cards-4",false,true);await capture("cards-4",true,true);
  await click("#museumMode");await capture("museum",false,true);await capture("museum",true,true);
  assert.equal(rows.length,88);
  assert.deepEqual(errors,[]);
  console.log("PASS: 78 color PDF pages and 10 monochrome samples");
 }finally{await fs.writeFile(path.join(output,"report.json"),JSON.stringify({rows,errors},null,2));await browser.close()}
}
main().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>server.close());
