"use strict";
// Verify a committed release candidate against the already-tested app.
// Does not deploy, mutate files, or publish paid content. Run with full git history.
const assert=require("node:assert/strict"), fs=require("node:fs"), path=require("node:path");
const {execFileSync}=require("node:child_process"), {createHash}=require("node:crypto");
const root=path.resolve(__dirname,".."), freeze=require("../docs/release-freeze-rc131.json");
const git=(...args)=>execFileSync("git",["-C",root,...args],{encoding:"utf8",maxBuffer:8*1024*1024}).trim();
const args=process.argv.slice(2), options={};
while(args.length){
 const k=args.shift();
 assert(["--head","--pdf","--note"].includes(k)&&args.length&&!Object.hasOwn(options,k),"usage: node tests/check-frozen-rc131.cjs [--head REF] [--pdf FILE] [--note FILE]");
 options[k]=args.shift();
}
assert.equal(freeze.schema,1);
const head=git("rev-parse","--verify","--end-of-options",(options["--head"]||"HEAD")+"^{commit}");
assert.match(head,/^[a-f0-9]{40}$/);
assert.equal(git("rev-parse","--verify",freeze.frozenCommit+"^{commit}"),freeze.frozenCommit);
git("merge-base","--is-ancestor",freeze.frozenCommit,head);
const changed=git("diff","--name-only","-z",freeze.frozenCommit,head).split("\0").filter(Boolean);
assert.ok(changed.every(p=>freeze.allowedChanges.includes(p)),"non-freeze changes: "+changed.filter(p=>!freeze.allowedChanges.includes(p)).join(", "));
assert.equal(Object.keys(freeze.core).length,17);
for(const [p,sha] of Object.entries({...freeze.core,"sw.js":freeze.worker,"assets/banner-media.json":freeze.bannerManifest})){
 assert.equal(git("rev-parse",head+":"+p),sha,"frozen blob mismatch: "+p);
}
const privateChecks={};
for(const [flag,key] of [["--pdf","pdf"],["--note","note"]]){
 if(!options[flag]){privateChecks[key]="not supplied";continue}
 const expected=freeze.privateProduct[key], data=fs.readFileSync(path.resolve(options[flag]));
 assert.equal(data.length,expected.bytes,key+" size");
 assert.equal(createHash("sha256").update(data).digest("hex"),expected.sha256,key+" SHA-256");
 privateChecks[key]="match";
}
console.log(JSON.stringify({phase:freeze.phase,runtime:freeze.runtime,head,frozenCommit:freeze.frozenCommit,changed,core:17,privateChecks,publication:"not authorized by this check",sales:"not authorized by this check"},null,2));
