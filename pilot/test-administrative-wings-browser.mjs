import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM?{executablePath:process.env.AURORA_CHROMIUM}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[];
function observe(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});}
async function ready(page){await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraAssetStatus?.().metadataLoaded,undefined,{timeout:90000,polling:100});}
import {mkdir,readFile} from "node:fs/promises";
import {premiumCapture} from "./premium-capture.mjs";
import {blocked} from "./src/reception.js";
import {waitMovementReady} from "./movement-ready.mjs";
const out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-admin-native";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";

try{
for(const side of [1,-1]){
const tag=side===1?"gabinete":"atendimento";
const page=await browser.newPage({viewport:{width:1920,height:1080}});observe(page);
 await page.addInitScript(side=>{localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:side*19.7,z:-17.7}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},side);
await ready(page);
await page.waitForFunction(()=>window.__auroraDebug?.room==='hall'&&window.__auroraDebug.frameCount>8,null,{timeout:90000});
async function capture(label){
 await premiumCapture(page,tag+"-"+label);
 const meta=JSON.parse(await readFile(out+"/"+tag+"-"+label+".json","utf8"));
 assert.deepEqual([meta.render.width,meta.render.height],[1920,1080]);assert.equal(meta.projection.distorted,false);
 const t=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(t.drawCalls<=150&&t.activeLights<=3&&t.estimatedSceneResourceMiB<=105);
}
async function walkPoint(target){
 await waitMovementReady(page);
 let best=Infinity,stalled=0;
 for(let i=0;i<500;i++){
  const q=await page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount};});
  const dx=target.x-q.x,dz=target.z-q.z,n=Math.hypot(dx,dz);if(n<.14)return;
  if(n<best-.015){best=n;stalled=0;}else if(++stalled>50)throw Error("Office route obstructed "+JSON.stringify({target,q}));
  const f=(dx*q.fx+dz*q.fz)/n,r=(dx*q.fz-dz*q.fx)/n,keys=[];
  if(Math.abs(f)>.4)keys.push(f>0?"ArrowUp":"ArrowDown");if(Math.abs(r)>.4)keys.push(r>0?"ArrowRight":"ArrowLeft");
  for(const k of keys)await page.keyboard.down(k);
  try{await page.waitForFunction(({frame,steps})=>window.__auroraDebug.frameCount>=frame+steps,{frame:q.frame,steps:n<.8?1:2},{timeout:15000});}finally{for(const k of keys)await page.keyboard.up(k);}
 }
 throw Error("Office physical walk timed out");
}
assert.equal(await page.evaluate(()=>window.__auroraDebug.player.position.x),side*19.7);
await capture("classic");
await page.keyboard.press('c');
await page.waitForFunction(()=>{const s=window.__auroraDebug.getCameraModeStatus();return s.mode==='near'&&!s.transition},null,{timeout:60000});
await capture("near");
// Near-camera W is camera-relative and can face the opposite side of a
// mirrored office. Walk to the actual same northward coordinate by real
// camera-relative key presses; preserve the physical z displacement gate.
const nearDest={x:side*19.7,z:-18.35};
assert(!blocked(nearDest.x,nearDest.z));
const nearStart=await page.evaluate(()=>{const p=window.__auroraDebug.player.position;return{x:p.x,z:p.z};});
// The standard teacher grid is spaced 0.5m and cannot reach a 0.18m
// circle around this off-grid point. This short leg is a direct corridor;
// sample its entire segment at 5cm resolution before the physical walk.
const nearLength=Math.hypot(nearDest.x-nearStart.x,nearDest.z-nearStart.z);
const nearSamples=Math.max(1,Math.ceil(nearLength/.05));
for(let i=0;i<=nearSamples;i++){
 const t=i/nearSamples;
 assert(!blocked(nearStart.x+(nearDest.x-nearStart.x)*t,nearStart.z+(nearDest.z-nearStart.z)*t),"Admin near-camera physical path blocked");
}
await walkPoint(nearDest);
assert(await page.evaluate(()=>window.__auroraDebug.player.position.z < -18.0));
await page.keyboard.press('c');
await page.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==='classic',null,{timeout:60000});
await waitMovementReady(page);
const start=await page.evaluate(()=>{const p=window.__auroraDebug.player.position;return {x:p.x,z:p.z};});
const dest={x:side*38.2,z:-17.05};
 // z=-19 is the real clear east/west corridor across BOTH wings. The old
 // long smoothed diagonal cut through adjacent chairs when digital input
 // approximated it. Check each short segment and actually walk it.
 const route=[{x:side*19.7,z:-19}];
 for(let x=20.45;x<38.2;x+=.75)route.push({x:side*x,z:-19});
 route.push({x:side*38.2,z:-19},dest);
 let prev=start;
 for(const point of route){
  const n=Math.max(1,Math.ceil(Math.hypot(point.x-prev.x,point.z-prev.z)/.05));
  for(let i=0;i<=n;i++){const t=i/n;assert(!blocked(prev.x+(point.x-prev.x)*t,prev.z+(point.z-prev.z)*t),"Admin corridor blocked");}
  await walkPoint(point);prev=point;
 }
const result=await page.evaluate(()=>{const d=window.__auroraDebug;return d.player.position.asArray();});
assert(result[0]*side>37.8&&Math.abs(result[2]+17.05)<.55,"Office outer annex not reached");
await capture("annex-classic");
await page.keyboard.press("c");await page.waitForFunction(()=>{const s=window.__auroraDebug.getCameraModeStatus();return s.mode==="near"&&!s.transition;},null,{timeout:60000});
await capture("annex-near");await page.close();
}
assert.deepEqual(errors,[]);
}finally{await browser.close()}
