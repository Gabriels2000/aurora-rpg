// Real SwiftShader A/B: identical explicit high preset, same scene and
// legitimate repeated cast (not an artificial debug effect). Three 3-second
// windows per configuration. Keep every failure, even baseline failure.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,writeFile} from "node:fs/promises";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {earnedPracticeReceipt} from "./test-practice-challenge-actions.mjs";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {emptyNarrativeProgress,applyPracticeAction,narrativeFacts} from "./src/narrative-engine.js";
import {PRACTICE_STATIONS} from "./src/practice-progress.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4212",exe=process.env.AURORA_CHROMIUM_PATH;
const out=process.env.AURORA_LIGHT_EVIDENCE||"/tmp/aurora-lights-evidence";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling","--disable-renderer-backgrounding","--disable-backgrounding-occluded-windows"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress:emptyLessonProgress(),narrativeProgress:emptyNarrativeProgress()};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});assert(grant.changed);base.academicAccess=grant.progress;
for(const lesson of LESSONS.filter(l=>l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=15))for(const stage of lesson.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(base.lessonProgress,lesson.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok&&r.changed);base.lessonProgress=r.progress;}
for(const station of PRACTICE_STATIONS){const result=applyPracticeAction(base.narrativeProgress,narrativeFacts(base,wallet),{type:"cast",room:"academic-floor-4",actor:station.id,spell:station.spell,challengeReceipt:earnedPracticeReceipt(station.spell)});assert(result.changed);base.narrativeProgress=result.progress;}
const report={protocol:{durationMs:3000,minimumFps:3.5,minimumRAF:12,visibility:"visible",viewport:{width:1280,height:720},deviceScaleFactor:1,requestedPreset:"high",renderer:"SwiftShader"},windows:[],captures:[],release:[]};
const save=()=>writeFile(out+"/comparison.json",JSON.stringify(report,null,2));
const median=a=>{const list=a.slice().filter(x=>Number.isFinite(x)&&x>0).sort((a,b)=>a-b),i=list.length>>1;return list.length?list.length%2?list[i]:(list[i-1]+list[i])/2:0;};
const percentile=(a,p)=>{const list=a.slice().filter(x=>Number.isFinite(x)&&x>0).sort((a,b)=>a-b);return list[Math.max(0,Math.ceil(list.length*p)-1)]??null;};
async function open(station,cap){
 const ctx=await browser.newContext({viewport:report.protocol.viewport,deviceScaleFactor:1});const p=await ctx.newPage(),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
 await p.addInitScript(({story,x,z,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"academic-floor-4",x,z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story:base,x:station.approachX,z:station.z,wallet});
 await p.goto(url+"/"+(cap===5?"?auroraMagicLights=5":""),{waitUntil:"domcontentloaded"});
 await p.waitForFunction(id=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-floor-4"&&a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&!d.paused&&!document.getElementById("sceneTransition").classList.contains("is-active")&&d.getNearbyActor()===id},station.id,{timeout:90000});
 if(!(await p.locator("#technicalHud").evaluate(e=>e.open)))await p.locator("#technicalHudToggle").click();
 await p.locator("#quality").selectOption("high");await p.locator("#technicalHudToggle").click();await p.bringToFront();
 const frame=await p.evaluate(()=>window.__auroraDebug.frameCount);await p.waitForFunction(f=>window.__auroraDebug.frameCount>=f+12,frame,{timeout:90000});
 const start=await p.evaluate(()=>({policy:window.__auroraDebug.getMagicLightExperiment(),telemetry:window.__auroraDebug.telemetry(),visibility:document.visibilityState}));
 assert.equal(start.telemetry.qualityPreset,"high");assert.equal(start.telemetry.renderPolicy.requested,"high");assert.equal(start.policy.cap,cap);assert.equal(start.policy.ambient,3);assert.equal(start.telemetry.activeLights,3);assert(start.policy.pool.every(l=>l.present&&!l.enabled&&!l.shadowEnabled));
 return {ctx,p,errors,external,start};
}
async function measuredWindow(p){
 // Arm measurement at real click capture, before gameplay handler. Timer
 // starts once at that input, independent of Playwright click retry latency.
 await p.evaluate(()=>{
  window.__magicLightWindow=null;
  document.getElementById("touchInteract").addEventListener("click",()=>{
   const d=window.__auroraDebug,scene=d.scene,e=scene.getEngine(),start={at:performance.now(),frame:d.frameCount,total:d.frameTimeSampleTotal,visibility:document.visibilityState};
   const frames=[],rafDeltas=[];let raf=0,lastRaf=0,lastDraw=e._drawCalls.current,frameProbe=null,running=true,litShader=null,visibilityChanged=false;
   const visibility=()=>{if(document.visibilityState!=="visible")visibilityChanged=true;};document.addEventListener("visibilitychange",visibility);
   function tick(now){if(!running)return;raf++;if(lastRaf)rafDeltas.push(now-lastRaf);lastRaf=now;requestAnimationFrame(tick);}
   requestAnimationFrame(tick);
   frameProbe=scene.onAfterRenderObservable.add(()=>{
    const draws=e._drawCalls.current-lastDraw;lastDraw=e._drawCalls.current;
    const all=scene.lights.filter(l=>l.isEnabled()),fx=d.getCastPresentation(),policy=d.getMagicLightExperiment();
    const sample={at:performance.now()-start.at,draws,lights:all.length,ambient:policy.ambient,pool:policy.pool.filter(l=>l.enabled&&l.present&&l.intensity>0&&!l.shadowEnabled).length,
      phase:fx?.phase??"idle",trail:fx?.practice?.trailVisible===true,wand:fx?.practice?.wandVisible===true};
    if(sample.lights===5&&!litShader){
     const active=scene.getActiveMeshes();
     for(let i=0;i<active.length&&!litShader;i++){
      const mesh=active.data[i],sources=mesh.lightSources?.filter(l=>l.isEnabled())??[];
      if(sources.length<5||mesh.material?.maxSimultaneousLights<5)continue;
      for(const sub of mesh.subMeshes??[]){
       const defines=sub.effect?.defines??sub._drawWrapper?.effect?.defines??"";
       if(/#define LIGHT4(?:\s|$)/.test(defines)){litShader={mesh:mesh.name,material:mesh.material?.name,max:mesh.material?.maxSimultaneousLights,sourceCount:sources.length,light4:true};break;}
      }
     }
    }
    frames.push(sample);
   });
   setTimeout(()=>{
    running=false;scene.onAfterRenderObservable.remove(frameProbe);document.removeEventListener("visibilitychange",visibility);
    const end={at:performance.now(),frame:d.frameCount,total:d.frameTimeSampleTotal,visibility:document.visibilityState,samples:d.frameTimeSamples};
    window.__magicLightWindow={start,end,raf,rafDeltas,frames,litShader,visibilityChanged};
   },3000);
  },{once:true,capture:true});
 });
 await p.locator("#touchInteract").click();
 await p.waitForFunction(()=>window.__magicLightWindow!==null,null,{timeout:90000});
 return p.evaluate(()=>window.__magicLightWindow);
}
async function captureCast(p,station,cap){
 await p.evaluate(()=>{
  const d=window.__auroraDebug,scene=d.scene,e=scene.getEngine();window.__magicLightFrame=null;
  const obs=scene.onAfterRenderObservable.add(()=>{
   const phase=d.getCastPresentation();
   if(phase?.phase==="response"&&phase.practice?.trailVisible){scene.onAfterRenderObservable.remove(obs);
    const canvas=e.getRenderingCanvas();window.__magicLightFrame={data:canvas.toDataURL("image/png"),phase:phase.phase,lights:scene.lights.filter(l=>l.isEnabled()).length,renderWidth:e.getRenderWidth(),renderHeight:e.getRenderHeight(),build:document.querySelector("#buildCommit")?.textContent};}
  });
 });
 await p.locator("#touchInteract").click();await p.waitForFunction(()=>window.__magicLightFrame!==null,null,{timeout:30000});
 const frame=await p.evaluate(()=>window.__magicLightFrame);const name=station.spell+"-cap"+cap+"-actual-frame.png";await writeFile(out+"/"+name,Buffer.from(frame.data.split(",")[1],"base64"));delete frame.data;report.captures.push({...frame,name,cap});
 await p.waitForFunction(()=>!window.__auroraDebug.getCastPresentation()?.active,null,{timeout:30000});await p.locator("#dialogClose").click();
}
try{
 // Alternate A/B order per spell to avoid granting a warm-cache advantage
 // exclusively to either cap. Do not discard failed windows.
 for(const [index,station] of PRACTICE_STATIONS.filter(s=>["ventus","motus","aqua"].includes(s.spell)).entries())for(const cap of index%2?[5,3]:[3,5]){
  let opened=null;
  try{
   opened=await open(station,cap);const {p,start,errors,external}=opened;
   const raw=await measuredWindow(p),telemetry=await p.evaluate(()=>window.__auroraDebug.telemetry()),delta=raw.end.total-raw.start.total,times=raw.end.samples.slice(-Math.min(delta,raw.end.samples.length));
   const fps=(raw.end.frame-raw.start.frame)/((raw.end.at-raw.start.at)/1000);
   const maxLights=Math.max(0,...raw.frames.map(f=>f.lights)),maxDraws=Math.max(0,...raw.frames.map(f=>f.draws));
   const reached=cap===5?maxLights===5&&raw.frames.some(f=>f.ambient===3&&f.pool===2):maxLights===3&&raw.frames.every(f=>f.pool===0);
   const gate={fps:fps>=3.5,raf:raw.raf>=12,frameTime:median(times)>0&&telemetry.activeTriangles>0,visible:raw.start.visibility==="visible"&&raw.end.visibility==="visible"&&!raw.visibilityChanged,draws:maxDraws>0&&maxDraws<=150,memory:telemetry.estimatedSceneResourceMiB<=105,lightCount:reached,visibleFx:raw.frames.some(f=>f.trail&&f.wand),fifthShader:cap===3||raw.litShader?.light4===true,console:errors.length===0&&external.length===0};
   const w={spell:station.spell,cap,start,raw,telemetry,fps:+fps.toFixed(3),frameTimeMedianMs:median(times),p95:percentile(times,.95),p99:percentile(times,.99),peakMs:Math.max(0,...times),rafMedianMs:median(raw.rafDeltas),maxLights,maxDraws,gate,errors:[...errors],external:[...external]};
   report.windows.push(w);await save();console.log("MAGIC_LIGHT_WINDOW",JSON.stringify({spell:w.spell,cap,fps:w.fps,raf:raw.raf,maxLights,maxDraws,mem:telemetry.estimatedSceneResourceMiB,shader:raw.litShader,gate}));
   // Always verify final cleanup, even if performance failed.
   await p.waitForFunction(()=>!window.__auroraDebug.getCastPresentation()?.active,null,{timeout:30000});
   const released=await p.evaluate(()=>window.__auroraDebug.getMagicLightExperiment());report.release.push({spell:station.spell,cap,end:released,ok:released.ambient===3&&released.pool.every(l=>!l.enabled&&l.intensity===0)});
   await p.locator("#dialogClose").click();
   if(index===0){try{await captureCast(p,station,cap);}catch(e){report.captures.push({spell:station.spell,cap,error:String(e)});}}
   if(index===0&&cap===5){
    // A change to ordinary graphics while a cast is active releases both
    // dynamic lights and restores original material capacity immediately.
    await p.locator("#touchInteract").click();await p.waitForFunction(()=>window.__auroraDebug.getMagicLightExperiment().pool.every(l=>l.enabled),null,{timeout:30000});
    await p.locator("#dialogClose").click();
    await p.locator("#technicalHudToggle").click();await p.locator("#quality").selectOption("balanced");
    const dropped=await p.evaluate(()=>({policy:window.__auroraDebug.getMagicLightExperiment(),lights:window.__auroraDebug.telemetry().activeLights}));
    report.release.push({spell:station.spell,cap,changedProfile:dropped,ok:dropped.lights===3&&dropped.policy.cap===3&&dropped.policy.pool.every(l=>!l.enabled&&l.intensity===0)});
   }
   await save();
  }catch(e){report.windows.push({spell:station.spell,cap,error:String(e),errors:opened?.errors??[],external:opened?.external??[]});await save();console.log("MAGIC_LIGHT_WINDOW_ERROR",station.spell,cap,String(e));}
  finally{await opened?.ctx.close();}
 }
 report.approvable=report.windows.length===6&&report.windows.every(w=>w.gate&&Object.values(w.gate).every(Boolean))&&report.release.every(r=>r.ok);await save();
 console.log("MAGIC_LIGHT_EXPERIMENT_RESULT",JSON.stringify({windows:report.windows.length,approvable:report.approvable,release:report.release.map(r=>({spell:r.spell,cap:r.cap,ok:r.ok})),captureCount:report.captures.length}));
 // Explicit failing exit while preserving every window in JSON.
 if(!report.approvable)process.exitCode=1;
}finally{await browser.close();}
