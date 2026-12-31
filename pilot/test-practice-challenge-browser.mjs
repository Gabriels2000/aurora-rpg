import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {mkdir,writeFile} from "node:fs/promises";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction} from "./test-lesson-gesture-actions.mjs";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {emptyNarrativeProgress} from "./src/narrative-engine.js";
import {PRACTICE_STATIONS} from "./src/practice-progress.js";
import {practiceChallengeProfile} from "./src/practice-challenge.js";
import {aimPracticeByInput,chargePracticeByInput,movePracticeByInput} from "./test-practice-challenge-actions.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4207",exe=process.env.AURORA_CHROMIUM_PATH;
const useWebKit=process.env.AURORA_LESSON_ENGINE==="webkit";
const browser=useWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-rendering"]});
const errors=[],external=[],metrics=[],out=process.env.AURORA_CHALLENGE_ARTIFACTS;
if(out)await mkdir(out,{recursive:true});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress:emptyLessonProgress(),narrativeProgress:emptyNarrativeProgress()};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});assert(grant.changed);base.academicAccess=grant.progress;
for(const lesson of LESSONS.filter(l=>l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<=15))for(const stage of lesson.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(base.lessonProgress,lesson.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok&&r.changed);base.lessonProgress=r.progress;}
const read=p=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.spellPractice);
const status=(p,id)=>p.evaluate(id=>window.__auroraDebug.getPracticeStatus().find(s=>s.id===id),id);
async function open(station){
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});const p=await ctx.newPage();
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
 await p.addInitScript(({story,x,z,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"academic-floor-4",x,z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story:base,x:station.approachX,z:station.z,wallet});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,station);return {ctx,p};
}
async function ready(p,station){await p.waitForFunction(id=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-floor-4"&&a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&!d.paused&&!document.getElementById("sceneTransition").classList.contains("is-active")&&d.getNearbyActor()===id},station.id,{timeout:90000});}
try{
 for(const station of PRACTICE_STATIONS.filter(s=>!["aeris_levitas","sphaera","custodia_minor","refectio_minor"].includes(s.spell))){
  const {ctx,p}=await open(station);
  try{
   const before=await status(p,station.id);
   await p.locator("#touchInteract").tap();await p.locator("#practiceChallenge[open]").waitFor({state:"visible"});assert.equal(await read(p),undefined);
   await p.locator("#practiceAlign").tap();assert((await p.locator("#practiceChallengeFeedback").innerText()).includes("desalinhado"));
   assert.equal(await read(p),undefined);assert.deepEqual(await status(p,station.id),before);
   if(out)await p.screenshot({path:out+"/"+station.spell+"-mira.png"});
   await p.setViewportSize({width:320,height:568});assert(await p.evaluate(()=>{const d=document.querySelector("#practiceChallenge");return d.scrollWidth<=d.clientWidth+2}));await p.setViewportSize({width:390,height:844});
   await p.locator("#practiceChallengeClose").tap();await p.locator("#practiceChallenge").waitFor({state:"hidden"});
   assert.equal(await read(p),undefined);assert.deepEqual(await status(p,station.id),before);
   await p.locator("#touchInteract").tap();await p.locator("#practiceChallenge[open]").waitFor({state:"visible"});
   await aimPracticeByInput(p,station.spell);
   const profile=practiceChallengeProfile(station.spell);
   if(profile.mode==="translation"){await movePracticeByInput(p,{short:true});assert((await p.locator("#practiceChallengeFeedback").innerText()).includes("percurso contínuo"));}
   else {await chargePracticeByInput(p,station.spell,{short:true});assert((await p.locator("#practiceChallengeFeedback").innerText()).includes("insuficiente"));}
   assert.equal(await read(p),undefined);
   await p.setViewportSize({width:844,height:390});
   assert(await p.evaluate(()=>{const d=document.querySelector("#practiceChallenge"),h=document.querySelector("#practiceChargePanel[hidden]")?document.querySelector("#practiceMotionCommit").getBoundingClientRect():document.querySelector("#practiceHold").getBoundingClientRect();return d.scrollWidth<=d.clientWidth+2&&h.width>44&&h.height>=44}));
   if(out){
    await p.screenshot({path:out+"/"+station.spell+"-controle-paisagem.png"});
    await p.setViewportSize({width:1920,height:1080});
    await p.screenshot({path:out+"/"+station.spell+"-controle-1920.png"});
    await p.setViewportSize({width:844,height:390});
   }
   if(profile.mode==="translation")await movePracticeByInput(p);
   else for(let pulse=0;pulse<profile.pulses;pulse++){await chargePracticeByInput(p,station.spell);if(pulse<profile.pulses-1)assert.equal(await read(p),undefined);}
   await p.waitForFunction(()=>document.getElementById("dialogText").textContent.includes("Aplicação ambiental registrada"),null,{timeout:30000});
   assert.deepEqual((await read(p)).completed,[station.spell]);
   await p.waitForFunction(id=>window.__auroraDebug.getPracticeStatus().some(s=>s.id===id&&s.done&&s.casts===1),station.id,{timeout:20000});
   const after=await status(p,station.id);assert(after.done&&after.casts===1);
   assert(station.spell==="ventus"?after.rotation>before.rotation:station.spell==="motus"?after.x!==before.x:station.spell==="flamma_minor"?after.indicatorLevel>before.indicatorLevel:after.waterLevel>before.waterLevel,JSON.stringify({before,after}));
   const perf=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(perf.drawCalls<=150&&perf.activeLights<=3&&perf.estimatedSceneResourceMiB<=105);
   if(out){
    await p.screenshot({path:out+"/"+station.spell+"-resultado-paisagem.png"});
    await p.setViewportSize({width:1920,height:1080});await p.screenshot({path:out+"/"+station.spell+"-resultado-1920.png"});await p.setViewportSize({width:844,height:390});
   }
   await p.locator("#dialogClose").tap();
   await p.reload({waitUntil:"domcontentloaded"});await ready(p,station);assert.deepEqual((await read(p)).completed,[station.spell]);
   await p.locator("#touchInteract").tap();await p.waitForFunction(()=>document.getElementById("dialogText").textContent.includes("Prática repetida"),null,{timeout:30000});assert(!(await p.locator("#practiceChallenge").isVisible()));
   metrics.push({spell:station.spell,before,after,drawCalls:perf.drawCalls,activeLights:perf.activeLights,estimatedSceneResourceMiB:perf.estimatedSceneResourceMiB});
   console.log("REAL_STATION_CHALLENGE_TOUCH_RETRY_CANCEL_EFFECT_RELOAD_LEGACY_PASS",JSON.stringify(metrics.at(-1)));
  }finally{await ctx.close();}
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);if(out)await writeFile(out+"/metrics.json",JSON.stringify({metrics,errors,external},null,2));
 console.log("FOUR_SUPERVISED_PHYSICAL_SPELL_CHALLENGES_PASS",useWebKit?"WebKit":"Chromium touch");
}finally{await browser.close();}
