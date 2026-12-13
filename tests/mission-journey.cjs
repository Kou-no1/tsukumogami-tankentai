"use strict";
const assert=require("node:assert/strict"),fs=require("node:fs/promises"),path=require("node:path"),http=require("node:http"),playwright=require("playwright");
const {MISSIONS,TOOLS,JOURNEYS,CARD_SET,CARD_TASKS,cardCollection,cardRound,drawCards,CARD_COOP,coopCheck,THEMED_SAMPLES,LESSON_PLANS,ATLAS_MODERN,lessonThemes,atlasTools,atlasPages,CHAMBERS,chamberReady,chamberRoute,finaleRoute,KEY}=require("../missions.js");
const root=path.resolve(__dirname,".."),prefix="/tsukumogami-tankentai/",engine=process.argv[2]||"chromium";
const mime={".html":"text/html; charset=utf-8",".js":"application/javascript",".css":"text/css",".json":"application/json",".webmanifest":"application/manifest+json",".webp":"image/webp",".svg":"image/svg+xml",".png":"image/png"};
const server=http.createServer(async(req,res)=>{try{const u=new URL(req.url,"http://localhost");if(!u.pathname.startsWith(prefix)){res.writeHead(404).end();return}const file=path.resolve(root,decodeURIComponent(u.pathname.slice(prefix.length))||"index.html");if(!file.startsWith(root+path.sep)){res.writeHead(403).end();return}const body=await fs.readFile(file);res.writeHead(200,{"content-type":mime[path.extname(file)]||"application/octet-stream"}).end(body)}catch{if(!res.headersSent)res.writeHead(404);res.end()}});
(async()=>{
 assert.ok(["chromium","webkit","firefox"].includes(engine));await new Promise(r=>server.listen(0,"127.0.0.1",r));const base="http://127.0.0.1:"+server.address().port+prefix;
 const browser=await playwright[engine].launch();try{
 const context=await browser.newContext({viewport:{width:320,height:568},reducedMotion:"reduce",serviceWorkers:"block"}),page=await context.newPage(),errors=[];page.on("pageerror",e=>errors.push(e.message));
 const route=async(file,mission,tool)=>{await page.waitForURL(u=>u.pathname.endsWith("/"+file)&&u.searchParams.get("mission")===mission&&(!tool||u.searchParams.get("tool")===tool));assert.equal(new URL(page.url()).searchParams.get("course"),"grade3-life-tools")};
 const original='{"collected":["kama"],"clues":{"kama":[0,1]}}';
 await page.goto(base+"missions.html?mission=school&course=grade3-life-tools");
 await page.evaluate(raw=>localStorage.setItem("tsukumogami:v1",raw),original);
 await page.locator("#mission-note").fill("形と働きの違いを調べる。");
 assert.equal(await page.locator("#mission-evidence-count").textContent(),"調べた道具 0 / 2");
 await page.locator("#mission-tool-slate").getByRole("link",{name:"着目点を発見する"}).click();await route("missions.html","school","slate");assert.equal(new URL(page.url()).searchParams.get("mode"),"parts");
 await page.locator("[data-part='0']").press("Enter");assert.equal(await page.locator("#part-count").textContent(),"発見 1 / 2");
 await page.locator("#mission-return").click();await route("missions.html","school");await page.waitForFunction(()=>document.activeElement?.id==="mission-tool-slate");
 assert.equal(await page.locator("#mission-evidence-count").textContent(),"調べた道具 1 / 2");assert.equal(await page.locator("#mission-note").inputValue(),"形と働きの違いを調べる。");
 await page.locator("#mission-tool-slate").getByRole("link",{name:"動かして確かめる"}).click();await route("hands-on.html","school","slate");
 await page.locator("#slate-write").click();await page.locator("#slate-erase").click();await page.locator("#mission-return-inline").waitFor({state:"visible"});await page.locator("#mission-return-inline").click();await route("missions.html","school");
 assert.match(await page.locator("[data-evidence='slate']").textContent(),/操作/);
 await page.locator("#mission-tool-abacus").getByRole("link",{name:"観察室・資料へ"}).click();await route("observe.html","school","abacus");
 await page.locator("#choice-0").click();await page.locator("#mission-return-inline").click();await route("missions.html","school");await page.waitForFunction(()=>document.activeElement?.id==="mission-tool-abacus");
 assert.equal(await page.locator("#mission-evidence-count").textContent(),"調べた道具 2 / 2");assert.match(await page.locator("[data-evidence='abacus']").textContent(),/観察/);
 await page.locator("[data-claim='0']").click();await page.locator("#mission-finish").click();assert.match(await page.locator("#mission-finish-status").textContent(),/まとめたよ/);
 await page.getByRole("link",{name:"地域探究ノートへ"}).click();await route("missions.html","school","slate");assert.equal(new URL(page.url()).searchParams.get("mode"),"research");await page.locator("#research-evidence").fill("資料を読んで確認した。");
 await page.locator("#mission-return").click();await route("missions.html","school");assert.match(await page.locator("#mission-finish-status").textContent(),/まとめたよ/);
 await page.getByRole("link",{name:"ミッションをえらび直す"}).click();await page.waitForURL(u=>u.pathname.endsWith("/missions.html")&&!u.searchParams.has("mission"));assert.match(await page.locator("[data-mission='school']").innerText(),/調べた道具 2 \/ 2/);
 for(const m of MISSIONS){await page.goto(base+"missions.html?mission="+m.id);const href=await page.locator("#mission-tool-"+m.tools[0]).getByRole("link",{name:"動かして確かめる"}).getAttribute("href");assert.equal(new URL(href,base).searchParams.get("mission"),m.id);await page.goto(new URL(href,base).href);assert.ok(await page.locator("[data-tl-mission-return]").isVisible());assert.equal(new URL(await page.locator("[data-tl-mission-return]").getAttribute("href"),base).searchParams.get("mission"),m.id)}
 await page.goto(base+"observe.html?tool=wash&mission=__proto__&course=grade3-life-tools");assert.equal(await page.locator("[data-tl-mission-return]").count(),0);assert.equal(await page.locator("#mission-return-inline").count(),0);assert.equal(await page.evaluate(()=>TsukuLearning.missionContext()),null);
 await page.goto(base+"missions.html?mission=school#mission-tool-wash");assert.equal(await page.locator("#mission-tool-wash").count(),0);
 assert.equal(await page.evaluate(()=>localStorage.getItem("tsukumogami:v1")),original);assert.ok(await page.evaluate(KEY=>JSON.parse(sessionStorage.getItem(KEY)).missions.school.finished,KEY));// rc.83–89: new rooms, end-of-story gate, printable sample and raw preservation.
 for(const room of CHAMBERS){assert.equal(chamberReady(room,new Set()),false);assert.equal(chamberReady(room,new Set(room.tools)),true);assert.equal(room.powers.length,2);assert.ok(room.correct>=0&&room.correct<room.options.length)}
 const isolated=await browser.newContext({viewport:{width:320,height:568},reducedMotion:"reduce",serviceWorkers:"block"}),extra=await isolated.newPage();extra.on("pageerror",e=>errors.push(e.message));
 await extra.goto(base+"missions.html?mode=chambers");assert.equal(await extra.locator("[data-chamber][data-unlocked=false]").count(),4);
 // rc.91–92: compact menu, earlier-chapter prerequisites and round trips.
 assert.equal(await extra.locator("#workshop-more").isVisible(),false);await extra.locator("#workshop-nav-toggle").press("Enter");assert.equal(await extra.locator("#workshop-more").isVisible(),true);await extra.locator("#workshop-more a").first().press("Escape");assert.equal(await extra.locator("#workshop-more").isVisible(),false);assert.equal(await extra.evaluate(()=>document.activeElement.id),"workshop-nav-toggle");
 assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.deepEqual(chamberRoute(CHAMBERS[0],new Set()),{missing:2,target:CHAMBERS[0].tools[0],prerequisite:false});
 assert.equal(chamberRoute(CHAMBERS[1],new Set()).prerequisite,true);
 assert.deepEqual(finaleRoute(new Set(TOOLS.map(t=>t.id))),{kind:"festival"});
 await extra.goto(base+"missions.html?mode=chambers&room="+CHAMBERS[1].id+"&course=grade3-life-tools");assert.match(await extra.locator("#chamber-unlock-count").textContent(),/0 \/ 2/);
 const start=new URL(await extra.locator("#chamber-explore-next").getAttribute("href"),base);assert.equal(start.searchParams.get("explore"),TOOLS[0].id);assert.equal(start.searchParams.get("from"),CHAMBERS[1].id);
 await extra.locator("#chamber-explore-next").click();await extra.waitForURL(u=>u.pathname.endsWith("/index.html")&&u.searchParams.get("from")===CHAMBERS[1].id);assert.ok(await extra.locator("[data-adventure-return]").isVisible());await extra.locator("[data-adventure-return]").click();await extra.waitForURL(u=>u.searchParams.get("room")===CHAMBERS[1].id);assert.equal(new URL(extra.url()).searchParams.get("course"),"grade3-life-tools");
 assert.equal(await extra.evaluate(()=>localStorage.getItem("tsukumogami:v1")),null);
 await extra.goto(base+"index.html?explore=kama&from=__proto__");assert.equal(await extra.locator("[data-adventure-return]").count(),0);
 await extra.goto(base+"missions.html?mode=afterstory");assert.match(await extra.locator("#afterstory-next").textContent(),/古民家/);
 const beforeFestival=JSON.stringify({collected:TOOLS.map(t=>t.id),festivalComplete:false,festivalReflections:[1,1,2,99]});
 await extra.evaluate(raw=>localStorage.setItem("tsukumogami:v1",raw),beforeFestival);await extra.reload();assert.match(await extra.locator(".m-chamber-guide").innerText(),/終章の振り返り 2 \/ 4/);await extra.locator("#afterstory-next").click();await extra.waitForURL(u=>u.searchParams.get("festival")==="1");assert.ok(await extra.locator("[data-adventure-return]").isVisible());await extra.locator("[data-adventure-return]").click();await extra.waitForURL(u=>u.searchParams.get("mode")==="afterstory");assert.equal(await extra.locator("[data-afterstory]").count(),0);assert.equal(await extra.evaluate(()=>localStorage.getItem("tsukumogami:v1")),beforeFestival);
 await extra.evaluate(()=>localStorage.removeItem("tsukumogami:v1"));

 await extra.goto(base+"missions.html?mode=chambers&room="+CHAMBERS[0].id);assert.equal(await extra.locator("[data-chamber-choice]").count(),0);assert.equal(await extra.locator(".m-quest-portrait img").count(),0);
 await extra.goto(base+"missions.html?mode=afterstory");assert.equal(await extra.locator("[data-afterstory]").count(),0);
 const rawAll=JSON.stringify({collected:TOOLS.map(t=>t.id),festivalComplete:true,festivalReflections:[1,2,3,4]});
 await extra.evaluate(raw=>localStorage.setItem("tsukumogami:v1",raw),rawAll);
 await extra.goto(base+"missions.html?mode=chambers");assert.equal(await extra.locator("[data-chamber][data-unlocked=true]").count(),4);
 for(const room of CHAMBERS){await extra.goto(base+"missions.html?mode=chambers&room="+room.id);assert.equal(await extra.locator("[data-chamber-choice]").count(),2);await extra.locator("[data-chamber-choice='"+(1-room.first)+"']").click();assert.match(await extra.locator("#chamber-feedback").textContent(),/もう一度/);await extra.locator("[data-chamber-choice='"+room.first+"']").press("Enter");assert.match(await extra.locator("#chamber-stage").textContent(),/^2/);await extra.locator("[data-chamber-choice='"+((room.correct+1)%3)+"']").click();assert.match(await extra.locator("#chamber-feedback").textContent(),/もう一度/);await extra.locator("[data-chamber-choice='"+room.correct+"']").click();assert.match(await extra.locator("#chamber-stage").textContent(),/見つけたよ/);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await extra.reload();assert.match(await extra.locator("#chamber-stage").textContent(),/^1/)}
 await extra.goto(base+"missions.html?mode=afterstory");assert.equal(await extra.locator("[data-afterstory]").count(),4);await extra.goto(base+"missions.html?mode=sample");assert.equal(await extra.locator(".m-print-sheet").count(),3);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.deepEqual(await extra.evaluate(key=>[localStorage.getItem("tsukumogami:v1"),sessionStorage.getItem(key),sessionStorage.getItem("tsukumogami:learning:session:v1"),sessionStorage.getItem("tsukumogami:activities:session:v1")],KEY),[rawAll,null,null,null]);
 // rc.94–95: 24 personal stories and twelve distinct duets; locked text and art stay hidden.
 const partial=JSON.stringify({collected:["kama"],clues:{kama:[0,1]},talked:["kama"]});
 await extra.evaluate(raw=>localStorage.setItem("tsukumogami:v1",raw),partial);
 await extra.goto(base+"index.html");await extra.waitForFunction(()=>typeof YOKAI_DUETS!=="undefined"&&APPROVED_ASSETS.size>0);
 await extra.locator('header [data-view="museum"]').click();
 await extra.locator('.museum-talk-tray [data-talk="kama"]').click();
 const story=extra.locator('[data-character-memory="kama"]');await story.locator("summary").click();assert.ok(await story.locator("h3").isVisible());assert.equal(await story.locator("[data-duet]").count(),0);
 assert.equal(await extra.evaluate(()=>localStorage.getItem("tsukumogami:v1")),partial);
 await extra.locator('#app [data-view="museum"]').last().click();await extra.locator(".duet-entry").click();
 assert.equal(await extra.locator("[data-duet-card]").count(),12);assert.equal(await extra.locator("[data-duet-card][data-unlocked=false]").count(),12);assert.equal(await extra.locator(".duet-card img").count(),0);
 assert.equal(await extra.locator("[data-duet-card] button:disabled").count(),12);assert.ok(!(await extra.locator(".duet-gallery").innerText()).includes("ひばち丸"));
 assert.equal(await extra.evaluate(()=>localStorage.getItem("tsukumogami:v1")),partial);
 await extra.evaluate(raw=>localStorage.setItem("tsukumogami:v1",raw),rawAll);await extra.reload();await extra.waitForFunction(()=>APPROVED_ASSETS.size>0);
 const ids=await extra.evaluate(()=>{const keys=Object.keys(CHARACTER_MEMORIES),pairs=YOKAI_DUETS.flatMap(e=>e.ids);return {keys,pairs,duets:YOKAI_DUETS.map(e=>({id:e.id,ids:e.ids,lines:e.lines})),valid:keys.every(id=>!!friendData(id)&&CHARACTER_MEMORIES[id].length===3&&CHARACTER_MEMORIES[id].every(Boolean))}});
 assert.equal(ids.valid,true);assert.equal(ids.keys.length,24);assert.equal(new Set(ids.pairs).size,24);assert.deepEqual([...ids.keys].sort(),[...ids.pairs].sort());assert.equal(ids.duets.length,12);
 await extra.locator('header [data-view="museum"]').click();await extra.locator(".duet-entry").click();assert.equal(await extra.locator("[data-duet-card][data-unlocked=true]").count(),12);
 for(const d of ids.duets){await extra.locator('[data-duet="'+d.id+'"]').press("Enter");assert.equal(await extra.locator("[data-duet-detail]").getAttribute("data-duet-detail"),d.id);assert.equal(await extra.locator(".duet-dialogue li").count(),4);assert.equal(d.lines.length,4);assert.equal(await extra.locator(".duet-tool-links a").count(),2);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await extra.locator('#app [data-view="duets"]').first().click()}
 assert.equal(await extra.evaluate(()=>localStorage.getItem("tsukumogami:v1")),rawAll);
 // rc.97: independent classroom previews, safe filters and preserved records.
 assert.deepEqual(Object.keys(LESSON_PLANS).sort(),MISSIONS.map(m=>m.id).sort());assert.equal(lessonThemes("rice").length,1);assert.equal(lessonThemes("__proto__").length,6);assert.equal(Object.keys(ATLAS_MODERN).length,23);assert.equal(atlasPages("").length,12);
 assert.deepEqual(["1","2","3","4"].map(g=>atlasTools(g).length),[5,6,6,7]);assert.equal(atlasPages("4").length,4);assert.equal(atlasTools("__proto__").length,24);
 const previewBefore=await extra.evaluate(key=>[localStorage.getItem("tsukumogami:v1"),sessionStorage.getItem(key),sessionStorage.getItem("tsukumogami:learning:session:v1"),sessionStorage.getItem("tsukumogami:activities:session:v1")],KEY);
 await extra.goto(base+"missions.html?mode=lessonpack");assert.equal(await extra.locator(".m-product-sheet").count(),12);assert.match(await extra.locator("#preview-print").textContent(),/12/);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 for(const m of MISSIONS){await extra.goto(base+"missions.html?mode=lessonpack&theme="+m.id);assert.equal(await extra.locator(".m-product-sheet").count(),2);assert.equal(await extra.locator('[data-lesson-page="'+m.id+'-teacher"]').count(),1);assert.equal(await extra.locator('[data-lesson-page="'+m.id+'-child"]').count(),1);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1))}
 await extra.goto(base+"missions.html?mode=lessonpack&theme=__proto__");assert.equal(await extra.locator(".m-product-sheet").count(),12);
 await extra.goto(base+"missions.html?mode=atlas");assert.equal(await extra.locator("[data-atlas-tool]").count(),24);assert.equal(await extra.locator(".m-atlas-images img").count(),47);assert.equal(await extra.locator(".m-atlas-text").count(),1);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 for(const g of ["1","2","3","4"]){await extra.goto(base+"missions.html?mode=atlas&group="+g);assert.equal(await extra.locator("[data-atlas-tool]").count(),atlasTools(g).length);assert.equal(await extra.locator(".m-product-sheet").count(),atlasPages(g).length)}
 await extra.goto(base+"missions.html?mode=atlas&group=__proto__");assert.equal(await extra.locator("[data-atlas-tool]").count(),24);
 assert.deepEqual(await extra.evaluate(key=>[localStorage.getItem("tsukumogami:v1"),sessionStorage.getItem(key),sessionStorage.getItem("tsukumogami:learning:session:v1"),sessionStorage.getItem("tsukumogami:activities:session:v1")],KEY),previewBefore);
 // rc.97–99: each contextual scene needs a tool and a reason; no persistence.
 const snapshot=()=>extra.evaluate(key=>[localStorage.getItem("tsukumogami:v1"),sessionStorage.getItem(key),sessionStorage.getItem("tsukumogami:learning:session:v1"),sessionStorage.getItem("tsukumogami:activities:session:v1")],KEY);
 const before=await snapshot();await extra.goto(base+"missions.html?mode=journeys&course=grade3-life-tools");assert.equal(await extra.locator("[data-journey]").count(),3);
 for(const j of JOURNEYS){assert.equal(j.steps.length,3);assert.ok(new Set(j.steps.map(s=>TOOLS.find(t=>t.id===s.answer).chapter)).size>=2);await extra.goto(base+"missions.html?mode=journeys&journey="+j.id+"&course=grade3-life-tools");
  for(const s of j.steps){assert.equal(await extra.locator("[data-journey-tool]").count(),3);assert.equal(await extra.locator("#journey-next").isVisible(),false);assert.equal(await extra.locator(".m-journey-reasons").isVisible(),false);await extra.locator("[data-journey-tool='"+s.choices.find(id=>id!==s.answer)+"']").click();assert.match(await extra.locator("#journey-feedback").textContent(),/もう一度/);await extra.locator("[data-journey-tool='"+s.answer+"']").press("Enter");assert.ok(await extra.locator(".m-journey-reasons").isVisible());assert.equal(await extra.locator("#journey-next").isVisible(),false);
   await extra.locator("[data-journey-reason='"+((s.correct+1)%3)+"']").click();assert.match(await extra.locator("#journey-feedback").textContent(),/もう一度/);await extra.locator("[data-journey-reason='"+s.correct+"']").click();assert.match(await extra.locator("#journey-feedback").textContent(),/^✓/);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await extra.locator("#journey-next").click()
  }
  assert.match(await extra.locator("#journey-stage").textContent(),/つなげたよ/);assert.equal(await extra.locator(".m-journey-cell[data-stage=done]").count(),3);assert.equal(await extra.locator(".m-journey-task .m-evidence-card").count(),3);await extra.getByRole("button",{name:"もう一度挑戦"}).click();assert.match(await extra.locator("#journey-stage").textContent(),/^場面 1/)
 }
 await extra.goto(base+"missions.html?mode=journeys&journey=__proto__");assert.equal(await extra.locator("[data-journey]").count(),3);
 for(const id of Object.keys(THEMED_SAMPLES)){await extra.goto(base+"missions.html?mode=sample&theme="+id+"&course=grade3-life-tools");assert.equal(await extra.locator(".m-print-sheet").count(),3);assert.equal(await extra.locator("[data-sample-theme='"+id+"']").getAttribute("aria-current"),"page");assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));const toggle=extra.locator("#workshop-nav-toggle");await toggle.click();const href=await extra.locator("[data-workshop-mode='journeys']").getAttribute("href");assert.equal(new URL(href,base).searchParams.get("course"),"grade3-life-tools");await toggle.click();assert.match(await toggle.textContent(),/現在：教材見本/)}
 await extra.goto(base+"missions.html?mode=sample&theme=__proto__");assert.match(await extra.locator(".m-print-sheet").first().innerText(),/衣服の工夫/);
 assert.deepEqual(await snapshot(),before);
 // rc.101: classroom launch is read-only, with safe theme/stage routes and a separate student URL.
 await extra.goto(base+"missions.html?mode=classroom");assert.equal(await extra.locator("[data-classroom-theme]").count(),6);
 for(const m of MISSIONS){await extra.goto(base+"missions.html?mode=classroom&theme="+m.id);assert.equal(await extra.locator("[data-classroom-stage]").count(),5);
  const u=new URL(await extra.locator("#classroom-student-url").inputValue());assert.deepEqual([...u.searchParams.keys()].sort(),["course","mission"]);assert.equal(u.searchParams.get("mission"),m.id);assert.equal(u.searchParams.get("course"),"grade3-life-tools");assert.equal(u.origin,new URL(base).origin);
  const print=new URL(await extra.locator("#classroom-print").getAttribute("href"),base);assert.equal(print.searchParams.get("mode"),"lessonpack");assert.equal(print.searchParams.get("theme"),m.id);
  for(const stage of ["observe","operate","explain","share"]){await extra.locator("[data-classroom-stage='"+stage+"']").click();assert.equal(await extra.locator("[data-classroom-stage='"+stage+"']").getAttribute("aria-current"),"step");assert.equal(await extra.locator("[data-classroom-stage][aria-current]").count(),1);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));if(stage==="explain"){const help=extra.locator("#classroom-focus details");assert.equal(await help.getAttribute("open"),null);await help.locator("summary").click();assert.ok(await help.locator("p").isVisible())}}
 }
 await extra.goto(base+"missions.html?mode=classroom&theme=__proto__");assert.equal(await extra.locator("[data-classroom-theme]").count(),6);await extra.goto(base+"missions.html?mode=classroom&theme=rice&stage=__proto__");assert.equal(await extra.locator("[data-classroom-stage='intro']").getAttribute("aria-current"),"step");
 assert.deepEqual(await snapshot(),before);
 // rc.104–105: read-only album, silhouettes, chapter filters, detail and focus return.
 const albumRaw=JSON.stringify({collected:["kama","wash"],clues:{kama:[0,1]},talked:["kama"],ruby:false});
 await extra.evaluate(raw=>localStorage.setItem("tsukumogami:v1",raw),albumRaw);await extra.goto(base+"index.html");await extra.waitForFunction(()=>APPROVED_ASSETS.size>0);
 const albumBefore=await snapshot();await extra.locator('header [data-view="museum"]').click();await extra.locator("[data-album-link]").click();
 assert.equal(await extra.locator("[data-album-card]").count(),24);assert.equal(await extra.locator("[data-album-card][data-found=true]").count(),2);assert.equal(await extra.locator(".album-unknown img").count(),0);assert.ok(!(await extra.locator(".album-grid").first().innerText()).includes("ひばち丸"));
 await extra.locator("[data-album-chapter='1']").press("Enter");assert.equal(await extra.locator("[data-album-card]").count(),5);await extra.locator("[data-album-filter='found']").click();assert.equal(await extra.locator("[data-album-card]").count(),2);
 await extra.locator("[data-album-open='kama']").press("Enter");assert.equal(await extra.locator("[data-album-memory]").getAttribute("data-album-memory"),"kama");assert.ok(await extra.locator("[data-character-memory='kama']").isVisible());await extra.locator("[data-portrait-choice='original']").click();assert.ok(await extra.locator("[data-portrait-panel='original']").isVisible());await extra.locator("[data-portrait-choice='restored']").click();await extra.locator("[data-album-return='kama']").first().click();assert.equal(await extra.locator("[data-album-filter='found']").getAttribute("aria-pressed"),"true");assert.equal(await extra.evaluate(()=>document.activeElement?.dataset.albumOpen),"kama");
 await extra.locator("[data-album-chapter='4']").click();assert.equal(await extra.locator("[data-album-card]").count(),0);await extra.locator("[data-album-filter='missing']").click();assert.equal(await extra.locator("[data-album-card]").count(),7);assert.equal(await extra.locator(".album-unknown img").count(),0);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(await snapshot(),albumBefore);
 await extra.evaluate(raw=>localStorage.setItem("tsukumogami:v1",raw),rawAll);await extra.goto(base+"index.html");await extra.waitForFunction(()=>APPROVED_ASSETS.size>0);await extra.locator('header [data-view="museum"]').click();await extra.locator("[data-album-link]").click();assert.equal(await extra.locator("[data-album-card][data-found=true]").count(),24);assert.equal(await extra.locator("[data-album-card][data-found=false]").count(),0);
 assert.equal(await extra.evaluate(()=>localStorage.getItem("tsukumogami:v1")),rawAll);
 // rc.108–110: resource chooser and responsive views at six viewport sizes.
 const responsiveBefore=await snapshot();
 await extra.goto(base+"missions.html?mode=teacher&course=grade3-life-tools");
 const catalog=extra.locator(".m-resource-card");assert.equal(await catalog.count(),3);
 for(const [idx,mode] of ["lessonpack","atlas","sample"].entries()){const u=new URL(await catalog.nth(idx).locator("a").getAttribute("href"),base);assert.equal(u.searchParams.get("mode"),mode);assert.equal(u.searchParams.get("course"),"grade3-life-tools")}
 const widths=[[320,568],[375,667],[390,844],[768,1024],[1024,768],[1440,900]];
 for(const [width,height] of widths){
  await extra.setViewportSize({width,height});
  for(const [suffix,selector] of [["missions.html?mode=teacher",".m-resource-guide"],["missions.html?mode=classroom&theme=rice&stage=observe","#classroom-focus"],["missions.html?mode=parts&tool=wash","#part-search-toggle"],["hands-on.html?tool=thresh","#thresh-pedal-touch"]]){
   await extra.goto(base+suffix);await extra.locator(selector).waitFor({state:"visible"});assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),engine+" "+width+"px "+suffix);
   const box=await extra.locator(selector).boundingBox();assert.ok(box&&box.width>0&&box.height>0);
  }
 }
 assert.deepEqual(await snapshot(),responsiveBefore);await extra.setViewportSize({width:320,height:568});
 // rc.112–114: collection lights and album→parts→model→the same recovered memory.
 await extra.evaluate(raw=>localStorage.setItem("tsukumogami:v1",raw),albumRaw);await extra.goto(base+"index.html");await extra.waitForFunction(()=>APPROVED_ASSETS.size>0);await extra.locator('header [data-view="museum"]').click();assert.equal(await extra.locator(".museum-stage").getAttribute("data-museum-memory-light"),"growing");
 await extra.locator("[data-album-link]").click();await extra.locator("[data-album-open='wash']").click();await extra.locator(".album-learning a").first().click();await extra.waitForURL(u=>u.pathname.endsWith("/missions.html")&&u.searchParams.get("album")==="wash");assert.ok(await extra.locator("#workshop-album-return").isVisible());
 await extra.getByRole("link",{name:"道具を動かす",exact:true}).click();await extra.waitForURL(u=>u.pathname.endsWith("/hands-on.html")&&u.searchParams.get("album")==="wash");assert.ok(await extra.locator("[data-tl-album-return]").isVisible());await extra.locator("[data-tl-album-return]").click();await extra.waitForURL(u=>u.pathname.endsWith("/index.html")&&u.searchParams.get("album")==="wash");assert.equal(await extra.locator("[data-album-memory]").getAttribute("data-album-memory"),"wash");assert.equal(await extra.evaluate(()=>localStorage.getItem("tsukumogami:v1")),albumRaw);
 await extra.goto(base+"index.html?album=hibachi");assert.equal(await extra.locator("[data-album-memory]").count(),0);assert.equal(await extra.locator("[data-album-card][data-found=true]").count(),2);assert.equal(await extra.locator(".album-unknown img").count(),0);
 await extra.goto(base+"missions.html?mode=parts&tool=wash&album=__proto__");assert.equal(await extra.locator("#workshop-album-return").count(),0);
 await extra.goto(base+"hands-on.html?tool=wash&album=hibachi");assert.equal(await extra.locator("[data-tl-album-return]").count(),0);
 assert.equal(await extra.evaluate(()=>localStorage.getItem("tsukumogami:v1")),albumRaw);
 // rc.115: a first-time visitor can read instructions without creating progress.
 await extra.evaluate(()=>localStorage.removeItem("tsukumogami:v1"));await extra.goto(base+"index.html");await extra.waitForFunction(()=>APPROVED_ASSETS.size>0);
 const freshBefore=await snapshot(),guide=extra.locator("#first-guide");assert.equal(await guide.getAttribute("open"),null);assert.ok(await extra.locator(".home-guide button.primary").isVisible());
 await guide.locator("summary").press("Enter");assert.equal(await guide.locator(".first-guide-steps li:visible").count(),3);assert.equal(await guide.locator(".first-guide-steps img").count(),0);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));assert.deepEqual(await snapshot(),freshBefore);
 await guide.locator("summary").click();assert.equal(await guide.getAttribute("open"),null);assert.deepEqual(await snapshot(),freshBefore);
 // rc.121: card companion is independent of paid files and read-only for game records.
 assert.equal(CARD_SET.length,27);assert.equal(CARD_TASKS.length,15);assert.equal(new Set(CARD_SET.map(x=>x.number)).size,27);assert.deepEqual(CARD_SET.map(c=>c.number),Array.from({length:27},(_,i)=>(i<24?"M-":"R-")+String(i+1).padStart(2,"0")));
 assert.equal(cardCollection('{"version":2,"collected":["kama"]}').size,0);assert.equal(cardCollection('{"collected":["kama"],"rareOpened":["kasa"],"rareFound":["kasa"]}').size,1);assert.equal(cardRound("quiz","6").items.length,2);assert.equal(cardRound("quiz","999").group,1);
 for(const [kind,pool] of [["quiz",CARD_SET],["team",CARD_TASKS]]){
  const original=pool.slice(),first=cardRound(kind,"shuffle",()=>0),last=cardRound(kind,"shuffle",()=>0.999999);
  assert.equal(first.group,"shuffle");assert.equal(first.total,Math.ceil(pool.length/5));assert.equal(first.items.length,5);assert.equal(new Set(first.items).size,5);
  assert.ok(first.items.every(item=>pool.includes(item)));assert.deepEqual(last.items,pool.slice(0,5));assert.notDeepEqual(first.items,last.items);assert.deepEqual(pool,original);
 }
 await extra.goto(base+"missions.html?mode=cardplay");assert.equal(await extra.locator("[data-card-number]").count(),27);assert.equal(await extra.locator("[data-card-number][data-found=true]").count(),0);assert.equal(await extra.locator("[data-card-number] img").count(),0);assert.match(await extra.locator("#cardplay-count").textContent(),/0 \/ 27/);
 const cardBefore=await snapshot();await extra.locator("[data-cardplay='quiz']").press("Enter");assert.equal(await extra.locator("#cardplay-answer").count(),0);
 for(let j=0;j<5;j++){await extra.locator("#cardplay-reveal").click();assert.ok(await extra.locator("#cardplay-answer").isVisible());await extra.locator("[data-cardplay-judge='"+(j===0?"pass":"yes")+"']").click();assert.equal(await extra.locator("[data-cardplay-judge]").count(),0);await extra.locator("#cardplay-next").click()}
 assert.match(await extra.locator("#cardplay-score").textContent(),/4 \/ 5/);assert.match(await extra.locator("#cardplay-stage").textContent(),/楽しんだ/);assert.match(await extra.locator("#cardplay-review-summary").textContent(),/1 問/);
 await extra.locator("#cardplay-review").click();assert.match(await extra.locator("#cardplay-stage").textContent(),/1 \/ 1.*復習/);assert.match(await extra.locator("#cardplay-score").textContent(),/0 \/ 1/);assert.equal(await extra.locator("#cardplay-answer").count(),0);assert.equal(await extra.locator(".m-cardplay-prompt").textContent(),CARD_SET[0].clue);
 await extra.locator("#cardplay-reveal").click();await extra.locator("[data-cardplay-judge='pass']").click();await extra.locator("#cardplay-next").click();assert.match(await extra.locator("#cardplay-review-summary").textContent(),/1 問/);
 await extra.locator("#cardplay-review").click();await extra.locator("#cardplay-reveal").click();await extra.locator("[data-cardplay-judge='yes']").click();await extra.locator("#cardplay-next").click();assert.match(await extra.locator("#cardplay-score").textContent(),/1 \/ 1/);assert.equal(await extra.locator("#cardplay-review").count(),0);assert.match(await extra.locator("#cardplay-review-summary").textContent(),/すべて/);
 await extra.getByRole("button",{name:"同じセットをもう一度"}).click();assert.match(await extra.locator("#cardplay-score").textContent(),/0 \/ 5/);assert.equal(await extra.locator("#cardplay-answer").count(),0);
 await extra.locator("[data-cardplay='team']").click();await extra.locator("#cardplay-reveal").click();assert.match(await extra.locator("#cardplay-answer").textContent(),/ほかの道具/);await extra.locator("[data-cardplay-judge='yes']").click();await extra.locator("#cardplay-next").click();assert.equal(await extra.locator("#cardplay-answer").count(),0);
 // rc.123: shuffled rounds keep a stable five-item selection, then replay or redraw without persistence.
 await extra.goto(base+"missions.html?mode=cardplay&play=quiz");await extra.locator("[data-cardplay-set='shuffle']").press("Enter");
 assert.equal(await extra.locator("[data-cardplay-set='shuffle']").getAttribute("aria-current"),"page");
 assert.match(await extra.locator("#cardplay-stage").textContent(),/1 \/ 5/);
 const shuffledPrompts=[];
 for(let j=0;j<5;j++){
  shuffledPrompts.push(await extra.locator(".m-cardplay-prompt").textContent());assert.equal(await extra.locator("#cardplay-answer").count(),0);
  await extra.locator("#cardplay-reveal").click();await extra.locator("[data-cardplay-judge='"+(j===0?"pass":"yes")+"']").click();await extra.locator("#cardplay-next").click();
 }
 assert.equal(new Set(shuffledPrompts).size,5);assert.ok(shuffledPrompts.every(q=>CARD_SET.some(c=>c.clue===q)));
 await extra.locator("#cardplay-review").click();assert.equal(await extra.locator(".m-cardplay-prompt").textContent(),shuffledPrompts[0]);await extra.locator("#cardplay-reveal").click();await extra.locator("[data-cardplay-judge='yes']").click();await extra.locator("#cardplay-next").click();
 await extra.getByRole("button",{name:"同じセットをもう一度"}).click();assert.match(await extra.locator("#cardplay-score").textContent(),/0 \/ 5/);
 for(const prompt of shuffledPrompts){assert.equal(await extra.locator(".m-cardplay-prompt").textContent(),prompt);await extra.locator("#cardplay-reveal").click();await extra.locator("[data-cardplay-judge='yes']").click();await extra.locator("#cardplay-next").click()}
 await extra.locator("#cardplay-reshuffle").click();assert.match(await extra.locator("#cardplay-stage").textContent(),/1 \/ 5/);assert.equal(await extra.locator("#cardplay-answer").count(),0);
 await extra.goto(base+"missions.html?mode=cardplay&play=team&round=shuffle");assert.match(await extra.locator("#cardplay-stage").textContent(),/1 \/ 5/);const teamPrompt=await extra.locator(".m-cardplay-prompt").textContent();assert.ok(CARD_TASKS.some(c=>c.title===teamPrompt));
 await extra.goto(base+"missions.html?mode=cardplay&play=quiz&round=6");assert.match(await extra.locator("#cardplay-stage").textContent(),/1 \/ 2/);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));await extra.goto(base+"missions.html?mode=cardplay&play=__proto__&round=__proto__");assert.equal(await extra.locator("[data-card-number]").count(),27);assert.deepEqual(await snapshot(),cardBefore);
 // rc.124: two-player duel, exactly five answers per player, no permanent scores.
 const duelSample=drawCards(CARD_SET,10,()=>0.42);assert.equal(duelSample.length,10);assert.equal(new Set(duelSample).size,10);assert.ok(duelSample.every(c=>CARD_SET.includes(c)));
 await extra.goto(base+"missions.html?mode=cardplay");await extra.locator("[data-cardplay='duel']").press("Enter");
 assert.match(await extra.locator("#cardduel-stage").textContent(),/どちらから/);assert.equal(await extra.locator(".m-cardplay-prompt").count(),0);
 for(const [first,expected] of [[1,"Bさんが今回の勝ち"],[0,"引き分け"],[0,"Aさんが今回の勝ち"]]){
  await extra.locator("[data-cardduel-start='"+first+"']").click();
  const prompts=[];
  for(let j=0;j<10;j++){
   const player=(first+j)%2;assert.match(await extra.locator("#cardduel-stage").textContent(),new RegExp((j+1)+" / 10.*"+(player===0?"Aさん":"Bさん")+"の番"));
   assert.equal(await extra.locator("[data-cardduel-player='"+player+"']").getAttribute("data-active"),"true");
   assert.equal(await extra.locator("#cardduel-answer").count(),0);prompts.push(await extra.locator(".m-cardplay-prompt").textContent());
   await extra.locator("#cardduel-reveal").click();assert.ok(await extra.locator("#cardduel-answer").isVisible());
   await extra.locator("[data-cardduel-judge='"+(expected==="引き分け"||player===first?"yes":"pass")+"']").click();assert.equal(await extra.locator("[data-cardduel-judge]").count(),0);
   await extra.locator("#cardduel-next").click();
  }
  assert.equal(new Set(prompts).size,10);assert.ok(prompts.every(q=>CARD_SET.some(c=>c.clue===q)));
  assert.ok((await extra.locator("#cardduel-result").textContent()).includes(expected));
  for(let player=0;player<2;player++){
   const score=extra.locator("[data-cardduel-player='"+player+"']");assert.match(await score.textContent(),/答え合わせ 5 \/ 5 問/);
   assert.equal(await score.locator("span").textContent(),(expected==="引き分け"||player===first?"5":"0")+" / 5 点");
  }
  assert.equal(await extra.locator("#cardduel-answer").count(),0);assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await extra.locator("#cardduel-again").click();assert.equal(await extra.locator("[data-cardduel-player]").count(),0);
 }
 assert.deepEqual(await snapshot(),cardBefore);
 await extra.goto(base+"missions.html?mode=cardplay&play=duel&round=__proto__");assert.match(await extra.locator("#cardduel-stage").textContent(),/どちらから/);
 await extra.goto(base+"missions.html?mode=cardplay");
 // rc.125: cooperative tool allocation, alternative rice tool, wrong answers, retry and completion.
 assert.equal(CARD_COOP.length,6);assert.equal(new Set(CARD_COOP.map(m=>m.id)).size,6);
 for(const m of CARD_COOP){
  assert.ok(m.pool.every(id=>CARD_SET.some(c=>c.id===id&&!c.rare)));assert.equal(new Set(m.pool).size,m.pool.length);
  assert.ok(m.jobs.every(j=>j.ids.every(id=>m.pool.includes(id))));
  const solved=m.jobs.map(j=>j.ids[0]);assert.deepEqual(coopCheck(m,solved),{ready:true,correct:m.jobs.map(()=>true)});
  assert.equal(coopCheck(m,m.jobs.map(()=>solved[0])).ready,false);
  assert.equal(coopCheck(m,solved.slice(1)).ready,false);
 }
 assert.deepEqual(coopCheck(CARD_COOP[1],["thresh","tomi","kama"]),{ready:true,correct:[true,true,true]});
 await extra.locator("[data-cardplay='coop']").press("Enter");assert.match(await extra.locator("#cardcoop-stage").textContent(),/6つ/);
 await extra.locator("#cardcoop-start").click();
 for(let i=0;i<CARD_COOP.length;i++){
  const m=CARD_COOP[i];assert.ok((await extra.locator("#cardcoop-stage").textContent()).includes(m.title));
  assert.equal(await extra.locator("[data-cardcoop-choice]").count(),m.pool.length);
  assert.ok(await extra.locator("#cardcoop-check").isDisabled());assert.equal(await extra.locator("#cardcoop-result").count(),0);
  const hint=extra.locator("#cardcoop-hint");await hint.press("Enter");assert.equal(await extra.locator("#cardcoop-hint-text").textContent(),m.jobs[0].hint);await hint.click();assert.equal(await extra.locator("#cardcoop-hint-text").count(),0);
  for(let j=0;j<m.jobs.length;j++){
   await extra.locator("[data-cardcoop-role='"+j+"']").click();
   if(j>0)assert.ok(await extra.locator("[data-cardcoop-choice='"+(i===0?"slate":i===1?"thresh":m.jobs[0].ids[0])+"']").isDisabled());
   const id=i===0&&j===0?"slate":i===1&&j===0?"thresh":m.jobs[j].ids[0];
   const choice=extra.locator("[data-cardcoop-choice='"+id+"']");
   await choice.press("Enter");assert.equal(await choice.getAttribute("aria-pressed"),"true");
   if(j===0){await choice.click();assert.equal(await choice.getAttribute("aria-pressed"),"false");await choice.click()}
  }
  assert.ok(await extra.locator("#cardcoop-check").isEnabled());await extra.locator("#cardcoop-check").click();
  if(i===0){
   assert.equal(await extra.locator("#cardcoop-result").count(),0);assert.match(await extra.locator("#cardcoop-status").textContent(),/もう一度/);
   await extra.locator("[data-cardcoop-role='0']").click();await extra.locator("[data-cardcoop-choice='wash']").click();await extra.locator("#cardcoop-check").click();
  }
  assert.match(await extra.locator("#cardcoop-result").textContent(),/みんなで解決/);assert.equal(await extra.locator("[data-cardcoop-choice]").count(),0);
  assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await extra.locator("#cardcoop-next").click();
 }
 assert.match(await extra.locator("#cardcoop-stage").textContent(),/6つの協力ミッションを達成/);
 await extra.locator("#cardcoop-again").click();assert.equal(await extra.locator("[data-cardcoop-choice]").count(),0);
 assert.deepEqual(await snapshot(),cardBefore);
 await extra.goto(base+"missions.html?mode=cardplay");
 // rc.126: projected teacher-led lesson, explicit reveal, navigation and records unchanged.
 await extra.locator("[data-cardplay='classroom']").press("Enter");
 await extra.waitForURL(u=>u.searchParams.get("mode")==="cardplay"&&u.searchParams.get("play")==="classroom");
 await extra.locator("#cardclass-stage").waitFor({state:"visible"});
 assert.equal(await extra.locator("[data-cardclass-scene]").count(),6);
 assert.equal(await extra.locator("#cardclass-answer").count(),0);
 assert.equal(await extra.locator("#cardclass-candidates").count(),0);
 assert.ok(await extra.locator("#cardclass-prev").isDisabled());
 await extra.locator("#cardclass-project").press("Enter");assert.ok(await extra.locator("body").evaluate(b=>b.classList.contains("m-cardclass-project")));
 assert.equal(await extra.locator("#cardclass-project").getAttribute("aria-pressed"),"true");
 assert.ok(!(await extra.locator(".m-cardplay-nav").isVisible()));
 assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await extra.locator("#cardclass-project").click();assert.ok(await extra.locator(".m-cardplay-nav").isVisible());
 for(let i=0;i<CARD_COOP.length;i++){
  const m=CARD_COOP[i];await extra.locator("[data-cardclass-scene='"+m.id+"']").click();
  assert.ok((await extra.locator("#cardclass-stage").textContent()).includes(m.title));
  assert.equal(await extra.locator("[data-cardclass-phase='think']").getAttribute("aria-current"),"step");
  assert.equal(await extra.locator("[data-cardclass-job]").count(),m.jobs.length);
  assert.equal(await extra.locator("#cardclass-answer").count(),0);
  assert.equal(await extra.locator("#cardclass-candidates").count(),0);
  await extra.locator("#cardclass-cards").press("Enter");assert.equal(await extra.locator("[data-cardclass-candidate]").count(),m.pool.length);
  assert.deepEqual(await extra.locator("[data-cardclass-candidate]").evaluateAll(es=>es.map(e=>e.dataset.cardclassCandidate)),m.pool);
  assert.equal(await extra.locator("#cardclass-answer").count(),0);
  await extra.locator("#cardclass-cards").click();assert.equal(await extra.locator("#cardclass-candidates").count(),0);
  await extra.locator("#cardclass-advance").click();assert.equal(await extra.locator("[data-cardclass-phase='share']").getAttribute("aria-current"),"step");
  assert.equal(await extra.locator("#cardclass-answer").count(),0);
  await extra.locator("#cardclass-advance").click();assert.equal(await extra.locator("[data-cardclass-phase='answer']").getAttribute("aria-current"),"step");
  assert.equal(await extra.locator("[data-cardclass-answer-job]").count(),m.jobs.length);
  for(let j=0;j<m.jobs.length;j++)for(const id of m.jobs[j].ids)assert.ok((await extra.locator("[data-cardclass-answer-job='"+j+"']").textContent()).includes(CARD_SET.find(c=>c.id===id).tool));
  assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await extra.locator("#cardclass-rethink").click();assert.equal(await extra.locator("#cardclass-answer").count(),0);assert.equal(await extra.locator("[data-cardclass-phase='think']").getAttribute("aria-current"),"step");
 }
 assert.ok(await extra.locator("#cardclass-next").isDisabled());await extra.locator("#cardclass-prev").click();
 assert.equal(await extra.locator("[data-cardclass-scene='meal']").getAttribute("aria-pressed"),"true");await extra.locator("#cardclass-next").click();
 assert.equal(await extra.locator("[data-cardclass-scene='sound']").getAttribute("aria-pressed"),"true");
 await extra.goto(base+"missions.html?mode=classroom");await extra.getByRole("link",{name:"妖怪カードで授業をする"}).click();await extra.waitForURL(u=>u.searchParams.get("play")==="classroom");await extra.locator("#cardclass-stage").waitFor({state:"visible"});assert.equal(await extra.locator("[data-cardclass-scene]").count(),6);
 await extra.goto(base+"missions.html?mode=teacher");await extra.getByRole("link",{name:"妖怪カードで授業をする"}).click();await extra.waitForURL(u=>u.searchParams.get("play")==="classroom");await extra.locator("#cardclass-stage").waitFor({state:"visible"});assert.equal(await extra.locator("[data-cardclass-scene]").count(),6);
 assert.deepEqual(await snapshot(),cardBefore);
 await extra.goto(base+"missions.html?mode=cardplay");
 // rc.127: card guide is adult-facing and links to free activities, not purchase routes.
 assert.equal(await extra.getByRole("link",{name:"紙の妖怪カード活用ガイド"}).count(),0);
 await extra.goto(base+"missions.html?mode=teacher");await extra.getByRole("link",{name:"紙の妖怪カード活用ガイド"}).click();
 await extra.waitForURL(u=>u.searchParams.get("mode")==="cardguide");await extra.locator("#cardguide-status").waitFor({state:"visible"});
 assert.match(await extra.locator("#cardguide-status").textContent(),/販売準備段階/);
 assert.equal(await extra.locator(".m-cardguide-fact").count(),3);
 // rc.129: the candidate's back is optional and printed separately, not duplex.
 const printGuide=await extra.locator(".m-cardguide-steps").textContent();
 assert.ok(printGuide.includes("実際のサイズ（100%）")&&printGuide.includes("2〜4ページ")&&printGuide.includes("5ページを3部")&&printGuide.includes("貼り合わせる"));
 assert.match(await extra.locator("#missions-app").textContent(),/自動両面印刷用ではありません/);
 assert.equal(await extra.locator("[data-cardguide-activity]").count(),6);
 // rc.130: adult FAQ and activity names match the candidate's revised instructions.
 assert.equal(await extra.locator("#cardguide-faq details").count(),5);
 await extra.locator("#cardguide-faq summary").first().press("Enter");
 assert.match(await extra.locator("#cardguide-faq details").first().innerText(),/無料/);
 assert.ok(await extra.locator("#cardguide-faq details").first().evaluate(d=>d.open));
 assert.match(await extra.locator("[data-cardguide-activity='quiz']").innerText(),/全27問・おまかせ5問・復習/);
 assert.match(await extra.locator("[data-cardguide-activity='team']").innerText(),/15題/);
 assert.match(await extra.locator("[data-cardguide-activity='coop']").innerText(),/6場面17/);
 assert.equal(await extra.locator("#missions-app a[download]").count(),0);
 // rc.132: no sales link even if arbitrary URL parameters request it.
 assert.equal(await extra.locator("#cardguide-sale").count(),0);
 await extra.goto(base+"missions.html?mode=cardguide&sale=approved&price=780&articleUrl=https%3A%2F%2Fnote.com%2Ftest_creator%2Fn%2Fn0123456789ab");
 await extra.locator("#cardguide-status").waitFor({state:"visible"});
 assert.match(await extra.locator("#cardguide-status").innerText(),/販売準備段階/);
 assert.equal(await extra.locator("#cardguide-sale-link").count(),0);
 assert.ok(await extra.locator("#missions-app a").evaluateAll(es=>es.every(a=>new URL(a.href).origin===location.origin)));
 assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 for(const [id,selector] of [["collection","#cardplay-count"],["quiz","#cardplay-stage"],["duel","#cardduel-stage"],["team","#cardplay-stage"],["coop","#cardcoop-start"],["classroom","#cardclass-stage"]]){
  await extra.goto(base+"missions.html?mode=cardguide");await extra.locator("[data-cardguide-activity='"+id+"']").click();
  await extra.waitForURL(u=>u.searchParams.get("mode")==="cardplay"&&u.searchParams.get("play")===id);
  await extra.locator(selector).waitFor({state:"visible"});
  if(id==="quiz")assert.equal(new URL(extra.url()).searchParams.get("round"),"shuffle");
 }
 // The page can be revisited from the browser history after projection without a stranded hidden menu.
 await extra.locator("#cardclass-project").click();await extra.goBack();await extra.locator("#cardguide-status").waitFor({state:"visible"});
 await extra.goForward();await extra.locator("#cardclass-stage").waitFor({state:"visible"});
 assert.equal(await extra.locator("#cardclass-project").getAttribute("aria-pressed"),"false");
 assert.ok(await extra.locator(".m-cardplay-nav").isVisible());
 await extra.goto(base+"missions.html?mode=classroom");await extra.getByRole("link",{name:"紙の妖怪カード活用ガイド"}).click();
 await extra.waitForURL(u=>u.searchParams.get("mode")==="cardguide");await extra.locator("#cardguide-status").waitFor({state:"visible"});
 assert.deepEqual(await snapshot(),cardBefore);
 await extra.goto(base+"missions.html?mode=cardplay");
 const fullCardRaw=JSON.stringify({collected:TOOLS.map(t=>t.id),rareOpened:["kasa","tsurube","bell"],rareFound:["kasa","tsurube","bell"]});
 await extra.evaluate(raw=>localStorage.setItem("tsukumogami:v1",raw),fullCardRaw);await extra.reload();assert.equal(await extra.locator("[data-card-number][data-found=true]").count(),27);assert.match(await extra.locator("#cardplay-count").textContent(),/27 \/ 27/);assert.equal(await extra.evaluate(()=>localStorage.getItem("tsukumogami:v1")),fullCardRaw);
 // rc.128: read errors are not zero discoveries; keep every original byte.
 for(const [raw,label] of [["{","読み取れません"],['{"version":2,"collected":["kama"]}',"読み取れない"],["x".repeat(262145),"大きすぎる"]]){
  await extra.evaluate(raw=>localStorage.setItem("tsukumogami:v1",raw),raw);await extra.reload();
  await extra.locator("#cardplay-record-warning").waitFor({state:"visible"});
  assert.match(await extra.locator("#cardplay-count").textContent(),/発見数を確認できません/);
  assert.ok((await extra.locator("#cardplay-record-warning").textContent()).includes(label));
  assert.equal(await extra.locator("[data-card-number]").count(),0);
  assert.equal(await extra.evaluate(()=>localStorage.getItem("tsukumogami:v1")),raw);
  await extra.locator("#cardplay-record-retry").click();await extra.locator("#cardplay-record-warning").waitFor({state:"visible"});
  assert.equal(await extra.evaluate(()=>localStorage.getItem("tsukumogami:v1")),raw);
 }
 await extra.evaluate(raw=>localStorage.setItem("tsukumogami:v1",raw),fullCardRaw);await extra.reload();await extra.locator("[data-card-number]").first().waitFor({state:"visible"});
 assert.equal(await extra.locator("[data-card-number][data-found=true]").count(),27);
 // Full-width matrix: six activities and the adult guide, with an already populated record.
 await extra.evaluate(()=>{localStorage.setItem("card-quality:sentinel","local");sessionStorage.setItem("card-quality:sentinel","session")});
 const allStorage=()=>extra.evaluate(()=>[localStorage,sessionStorage].map(s=>Object.keys(s).sort().map(k=>[k,s.getItem(k)])));
 const stable=await allStorage();
 for(const [query,selector] of [["?mode=cardplay&play=collection","#cardplay-count"],["?mode=cardplay&play=quiz&round=shuffle","#cardplay-stage"],["?mode=cardplay&play=team","#cardplay-stage"],["?mode=cardplay&play=duel","#cardduel-stage"],["?mode=cardplay&play=coop","#cardcoop-start"],["?mode=cardplay&play=classroom","#cardclass-stage"],["?mode=cardguide","#cardguide-status"]]){
  await extra.goto(base+"missions.html"+query);await extra.locator(selector).waitFor({state:"visible"});
  if(query.includes("play=coop"))await extra.locator("#cardcoop-start").click();
  if(query.includes("play=duel"))await extra.locator("[data-cardduel-start='0']").click();
  if(query.includes("play=classroom"))await extra.locator("#cardclass-cards").click();
  for(const [width,height] of [[320,568],[375,667],[390,844],[768,1024],[1024,768],[1440,900]]){
   await extra.setViewportSize({width,height});
   assert.ok(await extra.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),query+" overflow at "+width);
   assert.ok(await extra.locator("[data-cardplay], [data-cardguide-activity]").evaluateAll(es=>es.every(e=>e.getBoundingClientRect().height>=44)),query+" touch target at "+width);
  }
  assert.deepEqual(await allStorage(),stable,query+" changed stored data");
 }
 await extra.setViewportSize({width:320,height:568});
 // Simulate a blocked localStorage read for the adventure key, not an empty save.
 await extra.addInitScript(()=>{const original=Storage.prototype.getItem;Storage.prototype.getItem=function(k){if(this===localStorage&&k==="tsukumogami:v1")throw new DOMException("test blocked","SecurityError");return original.call(this,k)}});
 await extra.goto(base+"missions.html?mode=cardplay");await extra.locator("#cardplay-record-warning").waitFor({state:"visible"});
 assert.match(await extra.locator("#cardplay-record-warning").textContent(),/アクセスできません/);
 assert.equal(await extra.locator("[data-card-number]").count(),0);
 await extra.locator("[data-cardplay='quiz']").click();await extra.waitForURL(u=>u.searchParams.get("play")==="quiz");await extra.locator("#cardplay-stage").waitFor({state:"visible"});
 await isolated.close();
 assert.deepEqual(errors,[]);
 await context.close();console.log(engine+": mission→parts→operation→observation→research→same mission; route validation, focus and save preservation passed");
 }finally{await browser.close();await new Promise(r=>server.close(r))}
})().catch(e=>{console.error(e);process.exitCode=1;server.close()});