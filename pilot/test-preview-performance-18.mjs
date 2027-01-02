// Controlled equivalent 3s raw-frame/RAF windows; keep every passing/failing
// sample. Automated SwiftShader is NOT physical mobile performance.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {writeFile,mkdir} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-perf18";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const p=await browser.newPage({viewport:{width:1280,height:720},deviceScaleFactor:1}),samples=[],errors=[],external=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
await p.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:-7.55}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
const ready=async room=>{await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&!d.paused&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},room,{timeout:90000});await waitMovementReady(p);};
const percentile=(a,q)=>{if(!a.length)return null;const sorted=[...a].sort((a,b)=>a-b);return sorted[Math.max(0,Math.ceil(q*sorted.length)-1)];};
async function windowProbe(phase,pass,i){
 await p.bringToFront();
 const start=await p.evaluate(()=>{const d=window.__auroraDebug,probe={count:0,last:0,deltas:[],visibility:[],active:true};window.__perf18Probe=probe;const tick=now=>{if(!probe.active)return;probe.count++;if(probe.last)probe.deltas.push(now-probe.last);probe.last=now;probe.visibility.push(document.visibilityState);requestAnimationFrame(tick);};requestAnimationFrame(tick);return {at:performance.now(),frame:d.frameCount,total:d.frameTimeSampleTotal,visibility:document.visibilityState};});
 await p.waitForTimeout(3000);
 const end=await p.evaluate(()=>{const d=window.__auroraDebug,probe=window.__perf18Probe;probe.active=false;return {at:performance.now(),frame:d.frameCount,total:d.frameTimeSampleTotal,samples:d.frameTimeSamples,probe,visibility:document.visibilityState,telemetry:d.telemetry()};});
 const frames=end.samples.slice(-Math.min(end.total-start.total,end.samples.length)).filter(n=>Number.isFinite(n)&&n>0);
 const fps=(end.frame-start.frame)/((end.at-start.at)/1000),vis=start.visibility==="visible"&&end.visibility==="visible"&&end.probe.visibility.every(s=>s==="visible");
 const sample={phase,pass,window:i,durationMs:end.at-start.at,fps,raf:end.probe.count,vis,frameTimes:frames,rafDeltas:end.probe.deltas,p50:percentile(frames,.5),p95:percentile(frames,.95),p99:percentile(frames,.99),peak:frames.length?Math.max(...frames):null,telemetry:end.telemetry,passed:fps>=3.5&&end.probe.count>=12&&vis&&frames.length>0&&end.telemetry.drawCalls<=150&&end.telemetry.estimatedSceneResourceMiB<=105&&end.telemetry.activeLights<=3};
 samples.push(sample);await writeFile(out+"/performance-18-raw.json",JSON.stringify({samples,errors,external},null,2));console.log("WINDOW",JSON.stringify({phase,pass,i,fps,raf:sample.raf,vis,passed:sample.passed,p95:sample.p95,peak:sample.peak,draws:end.telemetry.drawCalls}));
}
async function phase(name,pass){for(let i=1;i<=2;i++)await windowProbe(name,pass,i);}
async function portal(actor,dest,key){
 if(await p.evaluate(()=>window.__auroraDebug.getNearbyActor())!==actor){await p.keyboard.down(key);try{await p.waitForFunction(a=>window.__auroraDebug.getNearbyActor()===a,actor,{timeout:40000});}finally{await p.keyboard.up(key);}}
 await p.locator("#renderCanvas").focus();await p.keyboard.press("e");await ready(dest);
}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready("court");
 for(let pass=1;pass<=3;pass++){await phase("patio",pass);await portal("portal","hall","w");await phase("interior",pass);await portal("exit","court","s");await phase("retorno_patio",pass);}
 assert.equal(samples.length,18);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert(samples.every(s=>s.passed),"Some windows failed; all raw samples retained");console.log("PERFORMANCE_18_OF_18_FPS_RAF_VISIBLE_RESOURCE_GATES_PASS");
}finally{await writeFile(out+"/performance-18-raw.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
