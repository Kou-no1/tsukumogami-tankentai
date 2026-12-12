"use strict";
// Add a fixed credit to the supplied web video. The source is never rewritten.
// Requires ffmpeg/ffprobe, Playwright Chromium, Noto Sans CJK JP and Noto Color Emoji.
// Optional: TSUKU_CHROMIUM_PATH=/path/to/chromium node scripts/credit-banner.cjs
// An existing destination is an error; choose a new path as the first argument.
const assert=require("node:assert/strict");
const fs=require("node:fs/promises");
const path=require("node:path");
const os=require("node:os");
const {spawnSync}=require("node:child_process");
const {createHash}=require("node:crypto");
const {chromium}=require("playwright");
const root=path.resolve(__dirname,".."),source=path.join(root,"assets/tsukumogami-banner-web.mp4");
const output=process.argv[2]?path.resolve(process.argv[2]):path.join(root,"assets/tsukumogami-banner-credited.mp4");
const credit="🌱まなびたね/manabitane.jp";
function run(command,args){const result=spawnSync(command,args,{encoding:"utf8",maxBuffer:8*1024*1024});if(result.error)throw result.error;if(result.status!==0)throw Error(command+" failed: "+result.stderr);return result.stdout}
function probe(file){return JSON.parse(run("ffprobe",["-v","error","-show_format","-show_streams","-of","json",file]))}
function sha256(bytes){return createHash("sha256").update(bytes).digest("hex")}
function mp4Boxes(bytes){const boxes=[];for(let offset=0;offset+8<=bytes.length;){let size=bytes.readUInt32BE(offset);const type=bytes.toString("ascii",offset+4,offset+8);if(size===1){assert(offset+16<=bytes.length);size=Number(bytes.readBigUInt64BE(offset+8))}if(size===0)size=bytes.length-offset;assert(size>=8&&offset+size<=bytes.length,"valid MP4 box");boxes.push({type,offset,size});offset+=size}return boxes}
async function main(){
 assert.notEqual(output,source,"output must differ from the supplied video");
 await fs.access(output).then(()=>{throw Error("Refusing to overwrite existing output: "+output)},error=>{if(error.code!=="ENOENT")throw error});
 const original=await fs.readFile(source),before=sha256(original),input=probe(source),video=input.streams.find(s=>s.codec_type==="video");
 assert(video&&video.width===1280&&video.height===720,"source must be 1280 × 720");
 assert.equal(video.avg_frame_rate,"30/1");assert.equal(Number(input.format.duration),12);
 const temporary=await fs.mkdtemp(path.join(os.tmpdir(),"tsuku-banner-credit-")),overlay=path.join(temporary,"credit-overlay.png");
 const browser=await chromium.launch({headless:true,...(process.env.TSUKU_CHROMIUM_PATH?{executablePath:process.env.TSUKU_CHROMIUM_PATH}:{})});
 let geometry;
 try{
  const page=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1});
  await page.setContent('<!doctype html><html lang="ja"><meta charset="utf-8"><style>html,body{margin:0;width:1280px;height:720px;background:transparent}#credit{position:absolute;right:3%;bottom:3%;white-space:nowrap;font:600 40px/1.35 "Noto Sans CJK JP",sans-serif;color:white;opacity:.6;text-shadow:0 2px 4px #000b}.emoji{font-family:"Noto Color Emoji";font-weight:400}</style><div id="credit"><span class="emoji">🌱</span>まなびたね/manabitane.jp</div></html>');
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.locator("#credit").textContent(),credit);
  geometry=await page.locator("#credit").evaluate(el=>{const r=el.getBoundingClientRect(),style=getComputedStyle(el);return {x:r.x,y:r.y,width:r.width,height:r.height,right:1280-r.right,bottom:720-r.bottom,opacity:style.opacity,fontSize:style.fontSize}});
  assert(geometry.x>=0&&geometry.y>=0);assert(Math.abs(geometry.right-38.4)<.1&&Math.abs(geometry.bottom-21.6)<.1);assert.equal(geometry.opacity,"0.6");
  await page.screenshot({path:overlay,omitBackground:true});
 }finally{await browser.close()}
 run("ffmpeg",["-hide_banner","-loglevel","error","-n","-i",source,"-i",overlay,"-filter_complex","[0:v][1:v]overlay=0:0:format=auto:eof_action=repeat:repeatlast=1,format=yuv420p[v]","-map","[v]","-an","-c:v","libx264","-preset","medium","-crf","25","-profile:v","high","-level","3.1","-r","30","-frames:v","360","-map_metadata","-1","-movflags","+faststart",output]);
 const encoded=await fs.readFile(output),result=probe(output),stream=result.streams.find(s=>s.codec_type==="video"),boxes=mp4Boxes(encoded);
 assert.equal(sha256(await fs.readFile(source)),before,"source video must remain identical");
 assert.equal(stream.codec_name,"h264");assert.equal(stream.width,1280);assert.equal(stream.height,720);assert.equal(stream.pix_fmt,"yuv420p");assert.equal(stream.avg_frame_rate,"30/1");assert.equal(Number(stream.nb_frames),360);assert.equal(Number(result.format.duration),12);assert(!result.streams.some(s=>s.codec_type==="audio"));
 assert(boxes.find(b=>b.type==="moov")?.offset<boxes.find(b=>b.type==="mdat")?.offset,"faststart metadata precedes video data");
 const frames=[];
 for(const [label,time] of [["start","0"],["middle","6"],["end","11.5"]]){const file=path.join(temporary,"credited-"+label+".png");run("ffmpeg",["-hide_banner","-loglevel","error","-n","-ss",time,"-i",output,"-frames:v","1",file]);frames.push(file)}
 console.log(JSON.stringify({source,sourceSha256:before,output,sha256:sha256(encoded),bytes:encoded.length,credit,geometry,video:{codec:stream.codec_name,width:stream.width,height:stream.height,fps:stream.avg_frame_rate,frames:stream.nb_frames,seconds:result.format.duration,audio:false,faststart:true},overlay,frames},null,2));
}
main().catch(error=>{console.error(error.message);process.exitCode=1});
