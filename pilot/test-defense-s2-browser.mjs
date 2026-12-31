import {calendarAction} from "./src/lote8-calendar.js";
import {narrativeFacts,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {defenseExamActors,DEFENSE_S1_SPEC,DEFENSE_S1_CASES,defenseExamTeacherAction,defenseExamPracticeAction,defenseS2Ready} from "./src/year1-defense-exam.js";
import {playPracticeChallenge} from "./test-practice-challenge-actions.mjs";
// Real browser route for Defense07/08 after engine-produced Defense01–06 and Magic01–10.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {defensePracticeLayout,DEFENSE_LESSON_ID,DEFENSE_SECTOR} from "./src/defense-practice.js";
import {defenseContinuationLayout,DEFENSE_IDENTIFY,DEFENSE_STANCE,DEFENSE_PROTECTION,DEFENSE_LUMEN,DEFENSE_CLARUS,DEFENSE_AIM,DEFENSE_BARRIER,DEFENSE_INTENSITY,DEFENSE_DISSIPATIO,DEFENSE_DEFLECT,DEFENSE_OBJECT,DEFENSE_RECOVER,DEFENSE_CIRCUIT,DEFENSE_S2_IDS,defenseLaterSpec} from "./src/defense-continuation.js";
import {openPresentLesson,teachingCheckpoint} from "./teaching-test-helpers.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction,drawGesture} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-defense-15-20";
await mkdir(out,{recursive:true});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,{...base,prepared:true},{sectorId,actorId});assert(r.changed);access=r.progress;}
const lessons=DEFENSE_S2_IDS,focus=Number(process.env.AURORA_DEFENSE_LESSON_NUMBER||15)-15,lesson=lessons[focus];assert(lesson);
let progress=emptyLessonProgress();for(const lessonId of [...LESSONS.filter(l=>l.subjectId==="magia").map(l=>l.id).slice(0,14),DEFENSE_LESSON_ID,DEFENSE_IDENTIFY,DEFENSE_STANCE,DEFENSE_PROTECTION,DEFENSE_LUMEN,DEFENSE_CLARUS,DEFENSE_AIM,DEFENSE_BARRIER,DEFENSE_INTENSITY,DEFENSE_DISSIPATIO,DEFENSE_DEFLECT,DEFENSE_OBJECT,DEFENSE_RECOVER,DEFENSE_CIRCUIT,...lessons.slice(0,focus)])for(const stage of LESSONS.find(l=>l.id===lessonId).stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="sequence"?stage.order:[stage.correct]){const r=fixtureAction(progress,lessonId,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok);progress=r.progress;}
const original=structuredClone(progress.defensePractice),priorContinuation=structuredClone(progress.defenseContinuation),seed={...base,academicAccess:access,lessonProgress:progress,narrativeProgress:emptyNarrativeProgress()};
let story=seed;
while(story.actionDay<114){const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const plan=academicPlan(DEFENSE_SECTOR,academicStateFromSave(story,wallet)),layout=defenseContinuationLayout(defensePracticeLayout(plan),(x,z)=>academicBlocked(plan.id,x,z,plan));assert(layout);
const facts=narrativeFacts(story,wallet),teacher={kind:"teacher",id:"school-citizen-faculty-theron-voss",personId:"faculty-theron-voss",label:"Theron Voss",roomId:"sala_de_defesa",teaching:true,subject:"Defesa Contra as Artes Místicas"};
const teacherAction=(record,type,extra={})=>defenseExamTeacherAction(record,facts,{confirmed:true,room:DEFENSE_SECTOR,actor:teacher,type,...extra});
let exam=teacherAction(undefined,"start").record;
for(const q of DEFENSE_S1_SPEC.questions){const r=teacherAction(exam,"answer",{question:q.id,answer:q.correct});assert(r.ok);exam=r.record;}
for(const c of DEFENSE_S1_CASES)for(const task of c.items){const r=defenseExamPracticeAction(exam,facts,{actorId:task.actorId,room:DEFENSE_SECTOR,position:defenseExamActors(layout).find(a=>a.id===task.actorId),layout,isBlocked:(x,z)=>academicBlocked(plan.id,x,z,plan),settled:true,supervised:true,type:task.pattern?"gesture":"interact",points:task.pattern?traceSample(task.pattern):null});assert(r.ok,r.message);exam=r.record;}
const submitted=teacherAction(exam,"submit");assert(submitted.ok);story={...story,narrativeProgress:{...story.narrativeProgress,semesterDefenseExam:submitted.record}};assert(defenseS2Ready(submitted.record,facts));
const checkpoint=teachingCheckpoint(story,wallet,LESSONS.find(l=>l.id===lesson));story=checkpoint.story;const expectedAccess=story.academicAccess;
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[],external=[],moves=[],captures=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
await page.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",{version:1,room:"academic-floor-3",x:-12.15,z:-8.6}],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet],["aurora-rpg-vitals-v1",{version:1,hp:100,maxHp:100}]])localStorage.setItem(k,JSON.stringify(v));},{story,wallet});
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const snap=()=>page.evaluate(()=>({apparatus:window.__auroraDebug.getDefensePracticeStatus(),hp:window.__auroraPlayerVitals.get(),position:window.__auroraDebug.player.position.asArray()}));
async function ready(){await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room==="academic-floor-3"&&d.getDefensePracticeStatus();},undefined,{timeout:90000});await waitMovementReady(page);}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return{x:d.player.position.x,z:d.player.position.z,fx:f.x,fz:f.z,frame:d.frameCount,yaw:d.player.rotation.y,actor:d.getNearbyActor()};});
async function walk(x,z,tol=.23){
 await waitMovementReady(page);const cdp=await context.newCDPSession(page),box=await page.locator("#touch").boundingBox();assert(box);const cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38,send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 await send("touchStart",[{x:cx,y:cy,id:1}]);let prior=await read(),start=prior,best=Infinity,stalled=0;
 try{for(let i=0;i<310;i++){const q=await read(),dx=x-q.x,dz=z-q.z,n=Math.hypot(dx,dz);if(n<=tol){moves.push({start,to:q,target:[x,z]});return;}if(n<best-.02){best=n;stalled=0;}else if(++stalled>90)throw Error("Route stalled "+JSON.stringify({q,x,z}));const f=(dx*q.fx+dz*q.fz)/n,side=(dx*q.fz-dz*q.fx)/n,amp=Math.min(.95,Math.max(.35,n*.9+.2));await send("touchMove",[{x:cx+side*R*amp,y:cy-f*R*amp,id:1}]);await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:30});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<=.28*Math.max(1,next.frame-prior.frame)+.08);prior=next;}throw Error("Route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}
}
async function center(){const q=await read();if(Math.abs(q.z+8.6)>.25)await walk(q.x,-8.6);if(Math.abs(q.x+12.15)>.25)await walk(-12.15,-8.6);}
async function reach(actor){await center();if(Math.abs(actor.x+12.15)>.25)await walk(actor.x,-8.6);await walk(actor.x,actor.z);await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor.id,{timeout:30000});}
const interact=()=>page.locator("#touchInteract").tap(),close=()=>page.locator("#dialogClose").tap(),tap=id=>tapLessonAction(page,id);
async function openNext(id){await openPresentLesson(page,id);}
async function theory(id){await openNext(id);for(let i=0;i<3;i++)await tap("continue");const l=LESSONS.find(x=>x.id===id);
 await tap(l.stages[3].correct);assert.equal((await saved()).lessonProgress.records[id].stage,3);await page.locator("[data-lesson-action='defense-continuation-go-world']").tap();await waitMovementReady(page);}
async function finish(id){await openNext(id);const l=LESSONS.find(x=>x.id===id);for(let i=3;i<8;i++)await tap(l.stages[i].type==="dialogue"?"continue":l.stages[i].correct);assert.equal((await saved()).lessonProgress.records[id].stage,8);
 await page.locator("#lessonDialog header button").tap();if(await page.locator("#todayClose").isVisible())await page.locator("#todayClose").tap();await waitMovementReady(page);}
async function trace(pattern,wrong=false){
 const modal=page.locator("#defensePracticeDialog[open]");await modal.waitFor({state:"visible"});const svg=modal.locator(".gesture-board");
 await drawGesture(page,svg,wrong?traceSample(pattern).reverse():traceSample(pattern));const submit=modal.locator(".gesture-controls button[data-lesson-action]");assert(await submit.isEnabled());await submit.tap();
}
try{
 console.log("STRUCTURAL_CHECKPOINT_PRIOR_DEFENSE_WITH_EXAM_"+(focus+14)+"_NOT_BROWSER_COMPLETION");
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await theory(lesson);assert.deepEqual((await saved()).academicAccess,expectedAccess);
 const spec=defenseLaterSpec(lesson);
 for(const [i,task] of spec.items.entries()){
  const a=layout.actors.find(x=>x.id===task.id);await reach(a);await waitMovementReady(page);assert.equal((await read()).actor,a.id);
  const count=async()=>((await saved()).lessonProgress.defenseContinuation[spec.key]??0);
  const before=await snap();await page.setViewportSize({width:1920,height:1080});await waitMovementReady(page);
  if(task.pattern||["interrupt","restore","stabilize","move","dispel"].includes(task.kind))await premiumCapture(page,lesson+"-step"+(i+1)+"-before");
  // Resizing for native evidence is not an interaction; wait for the actual
  // same prompt to settle and a real frame after the analog is released.
  await waitMovementReady(page);
  await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,a.id,{timeout:15000});
  await page.waitForTimeout(100);
  await page.locator("#touchInteract").tap();
  if(!task.pattern&&!task.answer){
   const committedOrFeedback=await page.waitForFunction(({key,n})=>((JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defenseContinuation[key]??0)===n)||getComputedStyle(document.querySelector("#dialogText")).display!=="none"&&document.querySelector("#dialogText").getBoundingClientRect().height>0,{key:spec.key,n:i+1},{timeout:5000}).then(()=>true).catch(()=>false);
   if(!committedOrFeedback){
    const state=await read();assert.equal(state.actor,a.id);assert.equal(await count(),i,"Do not replay a committed action");
    console.log("RETRY_UNCOMMITTED_TOUCH",JSON.stringify({task:a.id,state}));
    await waitMovementReady(page);await page.locator("#touchInteract").tap();
   }
  }
  if(task.pattern){
   const modal=page.locator("#defensePracticeDialog[open]");await modal.waitFor({state:"visible"});
   await trace(task.pattern,true);
   await page.waitForFunction(()=>document.querySelector("#defensePracticeDialog[open] .defense-feedback")?.textContent.includes("Precisão:"),null,{timeout:15000});
   assert.equal(await count(),i);
   await trace(task.pattern);
  }else if(task.answer){
   const wrong=page.locator("[data-defense-classify]:not([data-defense-classify=\""+task.answer+"\"])").first();await wrong.tap();assert.equal(await count(),i);
   await page.locator("[data-defense-classify=\""+task.answer+"\"]").tap();
  }
  await page.waitForFunction(({key,n})=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defenseContinuation[key]===n,{key:spec.key,n:i+1},{timeout:20000});
  if(task.pattern||["interrupt","restore","stabilize","move","dispel"].includes(task.kind)){
   const active=await page.waitForFunction(()=>window.__auroraDebug.getDefensePracticeStatus().laterAnimating,null,{timeout:6000}).then(()=>true).catch(()=>false);
   if(active)await premiumCapture(page,lesson+"-step"+(i+1)+"-during");
   await page.waitForFunction(()=>!window.__auroraDebug.getDefensePracticeStatus().laterAnimating,null,{timeout:15000});
   await premiumCapture(page,lesson+"-step"+(i+1)+"-after");
  }
  const state=await snap();if(task.kind==="deflect")assert.equal(state.apparatus.laterState[task.fixture],"deflected");
  if(task.kind==="protect")assert.equal(state.apparatus.laterState[task.fixture],"protected");
  if(task.kind==="interrupt")assert.equal(state.apparatus.laterState[task.fixture],"interrupted");
  if(["dissipate","restore","stabilize","move","dispel"].includes(task.kind))assert.equal(state.apparatus.laterState[task.fixture],{dissipate:"dissipated",restore:"restored",stabilize:"stable",move:"moved",dispel:"dispelled"}[task.kind]);
  captures.push({name:a.id,...state,tele:await page.evaluate(()=>window.__auroraDebug.telemetry())});
  await page.locator("#dialogClose").waitFor({state:"visible"});await close();await page.setViewportSize({width:844,height:390});await waitMovementReady(page);
  if(i===1){await page.reload({waitUntil:"domcontentloaded"});await ready();assert.equal(await count(),2);assert.deepEqual((await snap()).apparatus.laterState,state.apparatus.laterState);}
 }
 await finish(lesson);const final=await saved();assert.equal(final.lessonProgress.records[lesson].stage,8);assert.equal((await snap()).hp.hp,100);assert.deepEqual(final.academicAccess,expectedAccess);
 await page.locator("#journeyButton").tap();const [d]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await d.path(),"utf8"));assert(validatePortableJourney(data));assert.equal(data.records[1].lessonProgress.defenseContinuation[spec.key],3);
 for(const {tele} of captures)assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("DEFENSE_S2_REAL_TEACHER_TOUCH_GESTURE_MODEL_RELOAD_EXPORT_PASS",JSON.stringify({lesson,moves:moves.length,record:final.lessonProgress.defenseContinuation}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,captures,errors,external},null,2));await context.close();await browser.close();}
