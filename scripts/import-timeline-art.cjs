"use strict";
const fs=require("node:fs");
const path=require("node:path");
const crypto=require("node:crypto");
const {execFileSync}=require("node:child_process");
const root=path.resolve(__dirname,"..");
const slots=[
 ["二槽式洗濯機","twin-washer","931b34c79b3da5df7e12947062ebce2bfa23f68b"],
 ["石油ランプ","oil-lamp","46710bb3f07a22628e54de9e6d9e84f8eee87413"],
 ["プッシュ式電話","push-phone","5c0f6536b3538cc278ae4d5fcdbd066cb3dd4e2b"],
 ["電気冷蔵庫","electric-fridge","cc28673dfb02ea98fa27eab8806e574859141a1b"],
 ["釣瓶（つるべ）","well-bucket","3032994d36704cb61ebb11c5d51e4471cdc19c82"],
 ["手押しポンプ","hand-pump","c19aa3cb4db29251495de9034978d4dec0c1f7bb"],
 ["水道","water-tap","f645768ac02cff276224e4320028ba81e3555acf"]
];
const hash=(kind,b)=>crypto.createHash(kind).update(b).digest("hex");
const blob=b=>hash("sha1",Buffer.concat([Buffer.from("blob "+b.length+"\0"),b]));
function fail(message){throw Error(message)}
function readJson(file){return JSON.parse(fs.readFileSync(file,"utf8"))}
function run(){
 const args=process.argv.slice(2),apply=args.includes("--apply"),inputs=args.filter(x=>x!=="--apply");
 if(inputs.length!==1)fail("Usage: node scripts/import-timeline-art.cjs <extracted ZIP folder> [--apply]");
 const src=path.resolve(inputs[0]),pack=readJson(path.join(src,"timeline-art-pack.json"));
 if(pack.version!==1||!Array.isArray(pack.assets)||pack.assets.length!==slots.length)fail("Invalid pack");
 const mf=path.join(root,"assets/manifest.json"),wf=path.join(root,"worksheet.html"),manifest=readJson(mf);
 if(manifest.version!==1||!Array.isArray(manifest.assets)||!manifest.revisions||new Set(manifest.assets).size!==manifest.assets.length)fail("Invalid repository manifest");
 const planned=new Set(slots.map(([,id])=>"assets/tool-"+id+".webp"));
 const installed=manifest.assets.filter(p=>planned.has(p)).length;
 if(![0,7].includes(installed)||manifest.assets.length-installed!==129)fail("Unexpected baseline; inspect manifest before applying");
 // Check existing image bytes before any writes, not just the number of paths.
 for(const rel of manifest.assets.filter(p=>!planned.has(p))){
  if(!/^assets\/[a-z0-9-]+\.webp$/.test(rel)||! /^[a-f0-9]{40}$/.test(manifest.revisions[rel]||""))fail("Invalid baseline path or revision "+rel);
  const before=fs.readFileSync(path.join(root,rel));if(blob(before)!==manifest.revisions[rel])fail("Baseline image mismatch "+rel);
 }
 let worksheet=fs.readFileSync(wf,"utf8");const files=[];
 for(const [name,id,expected] of slots){
  const rel="assets/tool-"+id+".webp",entry=pack.assets.find(x=>x.path===rel);
  if(!entry||entry.git_blob_sha!==expected||entry.width!==512||entry.height!==512)fail("Unexpected pack metadata "+rel);
  const bytes=fs.readFileSync(path.join(src,rel));
  if(bytes.subarray(0,4).toString()!=="RIFF"||bytes.subarray(8,12).toString()!=="WEBP"||blob(bytes)!==expected||hash("sha256",bytes)!==entry.sha256)fail("Image bytes mismatch "+rel);
  const dest=path.join(root,rel);
  if(fs.existsSync(dest)&&blob(fs.readFileSync(dest))!==expected)fail("Refusing to overwrite different image "+rel);
  if(manifest.revisions[rel]&&manifest.revisions[rel]!==expected)fail("Existing revision mismatch "+rel);
  const old=JSON.stringify(name)+",null,",next=JSON.stringify(name)+","+JSON.stringify("tool-"+id)+",";
  if(worksheet.split(old).length===2)worksheet=worksheet.replace(old,next);
  else if(worksheet.split(next).length!==2)fail("Timeline slot mismatch "+name);
  manifest.revisions[rel]=expected;files.push({rel,dest,bytes});
 }
 manifest.assets=[...new Set([...manifest.assets,...planned])].sort();
 if(manifest.assets.length!==136)fail("Unexpected asset total");
 const releaseFiles=["index.html","sw.js"].map(rel=>{
  const file=path.join(root,rel),s=fs.readFileSync(file,"utf8");
  if(!/1\.0\.0-rc\.(44|45|46)\b/.test(s))fail("Unexpected candidate version in "+rel);
  return {file,content:s.replace(/1\.0\.0-rc\.(44|45)\b/g,"1.0.0-rc.46")};
 });
 console.log("Validated all seven exact image bytes. 129 existing + 7 = 136 assets.");
 if(!apply){console.log("Dry run; no files changed. After visual review, rerun with --apply on the development branch.");return}
 const branch=execFileSync("git",["branch","--show-current"],{cwd:root,encoding:"utf8"}).trim();
 if(branch!=="feature/v27-visual-worksheets")fail("Apply only on feature/v27-visual-worksheets");
 // Validate everything before writes. Never replace a different existing image.
 for(const f of files)if(!fs.existsSync(f.dest))fs.writeFileSync(f.dest,f.bytes,{flag:"wx"});
 fs.writeFileSync(mf,JSON.stringify(manifest,null,2)+"\n");fs.writeFileSync(wf,worksheet);
 for(const f of releaseFiles)fs.writeFileSync(f.file,f.content);
 console.log("Imported seven images, updated manifest and timeline slots; candidate rc.46. Review git diff and run all CI before any merge. No commit or push performed.");
}
try{run()}catch(e){console.error(e.message);process.exitCode=1}
