// Actual runtime UV movement, same camera/position across paired native shots.
// No procedural preview or direct camera/texture mutation.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {grantAcademicAccess,normalizeAcademicAccess} from "./src/academic-access.js";
import {waitMovementReady} from "./movement-ready.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-water-evidence",sha=process.env.CANDIDATE_SHA;
assert(sha,"Exact candidate SHA required");await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],temporusBonded:true,actionDay:2,actionBlockIndex:2,arrivalDayClosed:true,academicAccess:null},wallet={version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]};
const facts={...story,prepared:true,cutsceneCompleted:true};story.academicAccess=grantAcademicAccess(normalizeAcademicAccess(undefined,facts),facts,{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).progress;
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]}),errors=[],external=[],samples=[],shots=[];
async function read(p){return p.evaluate(()=>{const d=window.__auroraDebug,s=d.scene,tex=(kind)=>{const t=s.textures.find(t=>t.name==="Aurora • água animada "+kind);return t?{u:t.uOffset,v:t.vOffset,matrix:Array.from(t.getTextureMatrix().m),name:t.name}:null;},w=s.meshes.filter(m=>m.material?.diffuseTexture?.name?.startsWith("Aurora • água animada")).map(m=>({name:m.name,indices:m.getTotalIndices(),collisions:m.checkCollisions,pickable:m.isPickable}));return {at:performance.now(),frame:d.frameCount,frameTotal:d.frameTimeSampleTotal,frameTimes:d.frameTimeSamples,position:d.player.position.asArray(),camera:d.getCameraModeStatus(),probe:d.getGardenProbe(d.player.position.x,d.player.position.z),canal:tex("canal"),lake:tex("lake"),waterMeshes:w,telemetry:d.telemetry()};});}
try{for(const [label,x,z,kind] of [["canal",5.4,4.5,"canal"],["fonte",-2.25,-22.6,"canal"],["lago",0,-51.05,"lake"]]){
 const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1}),p=await ctx.newPage();
 try{p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&!r.url().startsWith("data:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});
 await p.addInitScript(({x,z,story,wallet})=>{localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"garden",x,z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{x,z,story,wallet});
 await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="garden"&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&d.frameCount>5&&!d.paused&&!d.dialogOpen;},null,{timeout:90000});await waitMovementReady(p);assert((await p.locator("#buildCommit").innerText()).includes(sha));
 const before=await read(p);assert(!before.probe.blocked&&Math.hypot(before.position[0]-x,before.position[2]-z)<.15);assert(before[kind]);assert(before.waterMeshes.every(m=>!m.collisions&&!m.pickable));
 await p.evaluate(()=>{window.__waterRAF={count:0,valid:true,active:true};function tick(){const q=window.__waterRAF;if(!q.active)return;q.count++;q.valid&&=document.visibilityState==="visible";requestAnimationFrame(tick);}requestAnimationFrame(tick);});
 await p.waitForTimeout(3000);const after=await read(p),raf=await p.evaluate(()=>{window.__waterRAF.active=false;return window.__waterRAF;});
 const changed=Math.abs(after[kind].v-before[kind].v)>1e-4&&JSON.stringify(after[kind].matrix)!==JSON.stringify(before[kind].matrix);const fps=(after.frame-before.frame)/((after.at-before.at)/1000),t=after.telemetry;
 const result={label,kind,changed,before,after,fps,raf};samples.push(result);console.log("WATER_RUNTIME",JSON.stringify({label,changed,fps,raf:raf.count,mib:t.estimatedSceneResourceMiB,draws:t.drawCalls,lights:t.activeLights}));assert(changed);assert(fps>=3.5&&raf.count>=12&&raf.valid&&t.drawCalls<=150&&t.estimatedSceneResourceMiB<=105&&t.activeLights<=3);
 if(kind==="lake")assert.deepEqual(after.canal.matrix,before.canal.matrix,"distant canal must not animate at the lake");
 await p.setViewportSize({width:1920,height:1080});await premiumCapture(p,label+"-phase-1");await p.waitForTimeout(1200);await premiumCapture(p,label+"-phase-2");
 for(const phase of [1,2]){const file=out+"/"+label+"-phase-"+phase+".png",data=await readFile(file),meta=JSON.parse(await readFile(file.replace(".png",".json"),"utf8"));assert.deepEqual([data.readUInt32BE(16),data.readUInt32BE(20),meta.render.width,meta.render.height],[1920,1080,1920,1080]);shots.push({label,phase,file});}
 }finally{await ctx.close();}
}assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("WATER_REAL_UV_MOTION_GATES_AND_NATIVE_EVIDENCE_PASS",shots.length);
}finally{await writeFile(out+"/water-metrics.json",JSON.stringify({samples,errors,external,shots},null,2));await browser.close();}
