// Real game, valid Year 1 saves, public quality/camera controls and input.
// Native resolution evidence is intentionally distinct from the Auto FPS gate.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/",out=process.env.OUTDOOR_DETAIL_CAPTURES||"outdoor-life-evidence";
await mkdir(out,{recursive:true});
process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[],samples=[],shots=[];
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],temporusBonded:true,actionDay:1,actionBlockIndex:8},wallet={version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]};
const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1,hasTouch:false,isMobile:false});
const page=await context.newPage();
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
page.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});
await page.addInitScript(({story,wallet})=>{const seed=new URL(location.href).searchParams.get("outdoorDetailSeed"),[x,z]=seed?seed.split(",").map(Number):[0,-36.7];localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"garden",x,z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet});
const options=page.locator("#technicalHud");
async function openOptions(){if(!await options.evaluate(e=>e.open))await page.locator("#technicalHudToggle").click();}
async function closeOptions(){if(await options.evaluate(e=>e.open))await page.locator("#technicalHudToggle").click();}
async function quality(value){await openOptions();await page.locator("#quality").selectOption(value);await closeOptions();}
async function ready(){await page.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room==="garden"&&d.frameCount>5&&!d.paused&&!d.dialogOpen&&d.getOutdoorDetailStatus()?.instances>0&&!document.querySelector("#sceneTransition")?.classList.contains("is-active");},undefined,{timeout:90000,polling:100});}
async function relocate(x,z){const target=new URL(url);target.searchParams.set("outdoorDetailSeed",x+","+z);await page.goto(target.href,{waitUntil:"domcontentloaded"});await ready();const p=await page.evaluate(()=>window.__auroraDebug.player.position.asArray());assert(Math.hypot(p[0]-x,p[2]-z)<.15,"valid fixture not restored");}
async function snapshot(label){
 const sample=await page.evaluate(()=>{const d=window.__auroraDebug,s=d.scene,p=d.player.position;
 const animated=s.meshes.filter(m=>m.name.startsWith("Jardins • vida ")&&m.isEnabled()).map(m=>({name:m.name,count:m.thinInstanceCount,triangles:m.getTotalIndices()/3*m.thinInstanceCount,visible:s.getActiveMeshes().data.slice(0,s.getActiveMeshes().length).includes(m),matrix:m.thinInstanceGetWorldMatrices()[0]?.asArray(),pickable:m.isPickable,collision:m.checkCollisions}));
 return {room:d.room,position:[p.x,p.y,p.z],blocked:d.getGardenProbe(p.x,p.z).blocked,detail:d.getOutdoorDetailStatus(),reserve:d.getBotanicalReserveStatus(),animated,mode:d.getCameraModeStatus(),telemetry:d.telemetry(),visibility:document.visibilityState,sha:document.querySelector("#buildCommit")?.textContent};
 });
 samples.push({label,...sample});
 assert.equal(sample.room,"garden");assert.equal(sample.blocked,false);assert.equal(sample.visibility,"visible");
 assert(sample.detail.instances>0&&sample.detail.instances<=120&&sample.detail.groups<=4&&sample.detail.triangles<=5200);
 assert(sample.animated.every(m=>!m.pickable&&!m.collision));assert.equal(sample.animated.reduce((n,m)=>n+m.count,0),sample.detail.instances);assert.equal(sample.animated.reduce((n,m)=>n+m.triangles,0),sample.detail.triangles);
 assert(sample.telemetry.activeLights<=3&&sample.telemetry.estimatedSceneResourceMiB<=105&&(sample.telemetry.drawCalls==null||sample.telemetry.drawCalls<=150));
 assert(sample.reserve.triangles<=12000&&sample.reserve.groups<=4);
 console.log("OUTDOOR_DETAIL_SAMPLE",label,JSON.stringify({position:sample.position,detail:sample.detail,render:[sample.telemetry.renderWidth,sample.telemetry.renderHeight],draws:sample.telemetry.drawCalls,lights:sample.telemetry.activeLights,visible:sample.animated.filter(m=>m.visible).map(m=>m.name)}));
 return sample;
}
async function motion(label,kinds){
 const old=await snapshot(label+"-motion-before");const f=old.detail.animationUpdates;
 await page.waitForFunction(f=>window.__auroraDebug.getOutdoorDetailStatus().animationUpdates>=f+2,f,{timeout:45000,polling:100});
 const next=await snapshot(label+"-motion-after");
 for(const kind of kinds){const a=old.animated.find(m=>m.name.endsWith(" "+kind)),b=next.animated.find(m=>m.name.endsWith(" "+kind));assert(a?.matrix&&b?.matrix&&a.visible&&b.visible,kind+" not submitted to active scene");assert(a.matrix.some((v,i)=>Math.abs(v-b.matrix[i])>.002),kind+" matrix did not animate");}
}
async function capture(name){
 const evidence=await snapshot(name+"-auto-before-native");
 await premiumCapture(page,name);
 const file=out+"/"+name+".png",data=await readFile(file),meta=JSON.parse(await readFile(out+"/"+name+".json","utf8"));
 assert.equal(data.readUInt32BE(16),1920);assert.equal(data.readUInt32BE(20),1080);
 assert.deepEqual([meta.render.width,meta.render.height],[1920,1080]);assert.equal(meta.projection.distorted,false);
 // The previous 0.25→0.15 failure came from reading adaptive policy
 // after resumed frames. Demand exact restoration before resuming instead.
 assert(meta.restoration?.restored&&Math.abs(meta.restoration.actual-meta.restoration.expected)<.000001,"native evidence must restore exact gameplay hardware scale before resuming");
 const after=await snapshot(name+"-auto-after-native");
 assert.equal(after.telemetry.renderPolicy.requested,evidence.telemetry.renderPolicy.requested,"native evidence must not change the requested quality profile");
 assert(after.telemetry.effectiveDpr>0&&after.telemetry.effectiveDpr<=1.5,"invalid post-capture adaptive DPR");
 shots.push({file,screen:[1920,1080],internal:[meta.render.width,meta.render.height],native:true,mode:evidence.mode.mode,renderer:evidence.telemetry.rendererName,sha:meta.build,projection:meta.projection});
}
async function cameraNear(){await openOptions();const control=page.locator("#cameraNearMode");await control.waitFor({state:"visible"});assert(await control.isEnabled(),"third person unavailable");await control.click();await page.waitForFunction(()=>{const s=window.__auroraDebug.getCameraModeStatus();return s.mode==="near"&&!s.transition;},undefined,{timeout:90000,polling:150});}
async function walk(){
 await closeOptions();await page.locator("canvas").first().focus();const initial=await page.evaluate(()=>window.__auroraDebug.player.position.asArray());
 await page.keyboard.down("w");
 try{await page.waitForFunction(origin=>{const p=window.__auroraDebug.player.position;return Math.hypot(p.x-origin[0],p.z-origin[2])>.65;},initial,{timeout:45000,polling:100});}finally{await page.keyboard.up("w");}
 const moved=await snapshot("reserve-actual-walk");assert(Math.hypot(moved.position[0]-initial[0],moved.position[2]-initial[2])>.5);
}
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await quality("auto");await motion("reserve-auto",["bird","flora"]);await walk();
 await capture("01-reserve-classic");await cameraNear();await capture("02-reserve-third-person");
 await relocate(0,-51.05);await quality("auto");await motion("lake-auto",["bird"]);await capture("03-lake");
 await relocate(0,-14.5);await quality("auto");await motion("greenhouse-annex-auto",["hanging"]);await capture("04-greenhouse-annex");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("OUTDOOR_DETAIL_REAL_WEBGL_WALK_MOTION_BUDGET_NATIVE_CAPTURE_PASS",JSON.stringify(shots));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({samples,shots,errors,external},null,2));await context.close();await browser.close();}
