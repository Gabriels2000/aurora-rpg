// One prior canonical checkpoint (first thirteen lessons and six old supervised
// applications). Every Custodia Minor lesson, gesture, route and challenge is actual
// player input. No debug movement/progress writes after the initial load.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {GESTURE_PATTERNS} from "./src/lesson-gesture.js";
import {tapLessonAction,drawGesture} from "./lesson-test-actions.mjs";
import {emptyAcademicAccess,grantAcademicAccess} from "./src/academic-access.js";
import {emptyNarrativeProgress,applyPracticeAction,narrativeFacts} from "./src/narrative-engine.js";
import {PRACTICE_STATIONS} from "./src/practice-progress.js";
import {earnedPracticeReceipt,playPracticeChallenge,aimPracticeByInput,chargePracticeByInput} from "./test-practice-challenge-actions.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4216",exe=process.env.AURORA_CHROMIUM_PATH,out=process.env.AURORA_CUSTODIA_EVIDENCE||"/tmp/aurora-custodia_minor-evidence";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const b=await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling","--disable-renderer-backgrounding"]});
const context=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true}),p=await context.newPage(),cdp=await context.newCDPSession(p);
const errors=[],external=[],moves=[],gestures=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress:emptyLessonProgress(),narrativeProgress:emptyNarrativeProgress()};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});assert(grant.changed);base.academicAccess=grant.progress;
for(const lesson of LESSONS.filter(l=>l.subjectId==="magia"&&Number(l.id.split("_").at(-1))<14))for(const stage of lesson.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=applyLessonAction(base.lessonProgress,lesson.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok&&r.changed);base.lessonProgress=r.progress;}
for(const station of PRACTICE_STATIONS.filter(s=>["ventus","motus","aqua","flamma_minor","aeris_levitas","sphaera"].includes(s.spell))){const a=applyPracticeAction(base.narrativeProgress,narrativeFacts(base,wallet),{type:"cast",actor:station.id,room:"academic-floor-4",spell:station.spell,challengeReceipt:earnedPracticeReceipt(station.spell)});assert(a.changed);base.narrativeProgress=a.progress;}
const oldSpells=["lumen","clarus","ventus","motus","aqua","flamma_minor","aeris_levitas","sphaera"],oldPractice=["ventus","motus","aqua","flamma_minor","aeris_levitas","sphaera"],s=PRACTICE_STATIONS.find(s=>s.spell==="custodia_minor");
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const state=()=>p.evaluate(()=>window.__auroraDebug.getQuickSpells().learned);
const near=id=>p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:20000});
const ready=async()=>{await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-floor-4"&&a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d.getSectorStatus().loaded},null,{timeout:90000});await waitMovementReady(p);};
const stage=n=>p.waitForFunction(n=>document.querySelector("#lessonBody [data-stage]")?.dataset.stage===String(n),n,{timeout:15000});
async function walk(x,z,tolerance=.26){
 await waitMovementReady(p);const r=await p.locator("#touch").boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,pts)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:pts});
 let prior=await read(),start=prior,best=Infinity,stalled=0;
 const begun=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-begun<140000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<=tolerance){moves.push({start,end:q,target:[x,z]});return;}
   if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>80)throw Error("stall "+JSON.stringify({q,x,z}));
   const forward=(dx*q.fx+dz*q.fz)/dist,right=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.91,Math.max(.26,dist*.95+.18));
   await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);await p.waitForFunction(k=>window.__auroraDebug.frameCount>k,q.frame,{timeout:15000,polling:30});
   const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.2&&Math.abs(next.y)<.1);prior=next;
  }throw Error("route timeout");
 }finally{await send("touchEnd",[]);}
}
let metrics={};
try{
 await p.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"academic-floor-4",x:-12.15,z:-8.6}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story:base,wallet});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();await near("academic-info-sala_de_magia_i");assert.deepEqual(await state(),oldSpells);
 // Locked ninth hotkey cannot produce a cast before the lesson.
 await p.keyboard.press("9");assert((await p.locator("#dialogText").innerText()).includes("Custodia Minor ainda não foi dominado"));assert(!(await p.evaluate(()=>window.__auroraDebug.getCastPresentation()?.active)));await p.locator("#dialogClose").tap();
 // Enter the real classroom actor: the next canonical lesson is Flamma 11.
 await p.locator("#touchInteract").tap();if(await p.locator("#dialogClose").isVisible()){assert((await p.locator("#dialogText").innerText()).includes("Orientação de Magia I"));await p.locator("#dialogClose").tap();await waitMovementReady(p);await p.locator("#touchInteract").tap();}await p.locator("#lessonDialog[open]").waitFor({state:"visible"});assert((await p.locator("#lessonBody").innerText()).includes("Custodia Minor"));assert((await p.locator("#lessonBody").innerText()).includes("Celestine Arvand"));
 const lesson=LESSONS.find(l=>l.id==="y1_magia_14");let badTrace=false;
 for(const [n,st] of lesson.stages.entries()){
  await stage(n);
  for(const id of st.type==="dialogue"?["continue"]:st.order){
   const card=p.locator("#lessonDialog .gesture-card");
   if(await card.count()&&await card.getAttribute("data-action")===id){
    const key=await card.getAttribute("data-gesture"),pattern=GESTURE_PATTERNS[key];assert(pattern);
    if(!badTrace){const before=await save();await drawGesture(p,card.locator(".gesture-board"),[[.20,.20],[.30,.30],[.40,.40],[.50,.50],[.60,.60],[.70,.70],[.80,.80]]);await card.locator("button[data-lesson-action]").tap();await card.waitFor({state:"visible"});await p.waitForFunction(({id,count})=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.records[id].mistakes>count,{id:lesson.id,count:before.lessonProgress.records[lesson.id].mistakes},{timeout:15000});badTrace=true;}
    await p.screenshot({path:out+"/gesto-"+n+".png"});gestures.push(key);
   }
   await tapLessonAction(p,id);
  }
 }
 assert.equal(gestures.length,3);assert.equal((await save()).lessonProgress.records[lesson.id].stage,8);assert.deepEqual(await state(),oldSpells);
 await p.locator("#lessonDialog header button").tap();await waitMovementReady(p);
 // Physical route, through actual classroom door and central corridor.
 for(const [x,z] of [[-2.7,-8.6],[0,-8.6],[0,-21.8],[-10.8,-21.8],[-10.8,-27.212]])await walk(x,z);
 await near(s.id);const before=await p.evaluate(id=>window.__auroraDebug.getPracticeStatus().find(o=>o.id===id),s.id);
 await p.locator("#touchInteract").tap();await p.waitForTimeout(150);const entry=await p.evaluate(()=>({actor:window.__auroraDebug.getNearbyActor(),paused:window.__auroraDebug.paused,dialogOpen:window.__auroraDebug.dialogOpen,text:document.querySelector("#dialogText")?.textContent,activeDialogs:[...document.querySelectorAll("dialog[open]")].map(x=>x.id),interact:document.querySelector("#touchInteract")?.textContent,quick:window.__auroraDebug.getQuickSpells(),story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.spellPractice,status:document.getElementById("status")?.textContent}));console.log("CUSTODIA_ENTRY_DIAGNOSTIC",JSON.stringify(entry));if(!entry.activeDialogs.includes("practiceChallenge"))await p.screenshot({path:out+"/entry-blocked.png"});await p.locator("#practiceChallenge[open]").waitFor({state:"visible"});await p.locator("#practiceAlign").tap();assert((await p.locator("#practiceChallengeFeedback").innerText()).includes("desalinhado"));
 await p.locator("#practiceChallengeClose").tap();await p.locator("#practiceChallenge").waitFor({state:"hidden"});assert.deepEqual((await save()).narrativeProgress.spellPractice.completed,oldPractice);
 await p.setViewportSize({width:1920,height:1080});await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="near"&&!window.__auroraDebug.getCameraModeStatus().transition,null,{timeout:20000});
 await premiumCapture(p,"custodia_minor-before-1920");await p.locator("#touchInteract").tap();await aimPracticeByInput(p,s.spell);await chargePracticeByInput(p,s.spell,{short:true});assert((await p.locator("#practiceChallengeFeedback").innerText()).includes("sem proteção contínua"));await p.screenshot({path:out+"/custodia-cobertura-1920.png"});assert.deepEqual((await save()).narrativeProgress.spellPractice.completed,oldPractice);await p.locator("#practiceChallengeClose").tap();await p.locator("#practiceChallenge").waitFor({state:"hidden"});await waitMovementReady(p);await p.locator("#touchInteract").tap();await p.screenshot({path:out+"/custodia_minor-controle-1920.png"});await playPracticeChallenge(p,s.spell);
 await p.waitForFunction(()=>{const d=window.__auroraDebug,f=d.getCastPresentation(),s=d.getPracticeStatus().find(o=>o.id==="practice-custodia_minor");return f?.variant==="custodia_minor"&&f.phase==="response"&&f.practice?.trailVisible&&s?.shieldVisible},null,{timeout:20000});await premiumCapture(p,"custodia_minor-impact-1920");
 await p.waitForFunction(id=>window.__auroraDebug.getPracticeStatus().some(o=>o.id===id&&o.done&&o.casts===1),s.id,{timeout:20000});
 const after=await p.evaluate(id=>window.__auroraDebug.getPracticeStatus().find(o=>o.id===id),s.id);
 assert(!after.shieldVisible&&after.deflected);assert(!before.shieldVisible&&!before.deflected);
 assert.deepEqual((await save()).narrativeProgress.spellPractice.completed,[...oldPractice,s.spell]);assert.deepEqual(await state(),[...oldSpells,s.spell]);
 await p.locator("#dialogClose").tap();await premiumCapture(p,"custodia_minor-response-1920");const perf=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(perf.drawCalls<=150&&perf.activeLights<=3&&perf.estimatedSceneResourceMiB<=105);
 await p.reload({waitUntil:"domcontentloaded"});await ready();await near(s.id);assert.deepEqual(await state(),[...oldSpells,s.spell]);assert.deepEqual((await save()).narrativeProgress.spellPractice.completed,[...oldPractice,s.spell]);
 // Read-only review must be available only after proof and not mutate course.
 await p.locator("#compass").tap();await p.locator('[data-grim-tab="spells"]').tap();const review=p.locator('[data-magic-review="custodia_minor"]');await review.waitFor({state:"visible"});const prior=JSON.stringify((await save()).narrativeProgress);await review.tap();
 await p.waitForFunction(()=>{const r=window.__auroraDebug.getMagicReviewStatus();return r.active&&r.review?.stage?.response?.custodiaShield>0},null,{timeout:20000});await premiumCapture(p,"custodia_minor-review-1920");if(await p.locator("#lote8MagicReviewSkip").isVisible())await p.locator("#lote8MagicReviewSkip").tap();await waitMovementReady(p);assert.equal(JSON.stringify((await save()).narrativeProgress),prior);
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(exported.records[1].narrativeProgress.spellPractice.completed,[...oldPractice,s.spell]);assert.equal(exported.records[1].lessonProgress.records[lesson.id].stage,8);await writeFile(out+"/custodia_minor-export.json",JSON.stringify(exported));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);metrics={before,after,perf,gestures,moves,errors,external};console.log("CUSTODIA_ACTUAL_CLASSROOM_THREE_TOUCH_GESTURES_WALK_TO_SEVENTH_TARGET_CHALLENGE_EFFECT_SELECTOR_RELOAD_EXPORT_REVIEW_PASS",JSON.stringify({gestures,movements:moves.length,deflected:after.deflected,draws:perf.drawCalls,mem:perf.estimatedSceneResourceMiB,lights:perf.activeLights}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({...metrics,moves,gestures,errors,external},null,2));await b.close();}
