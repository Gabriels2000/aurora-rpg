import {revealSemesterGrade} from "./test-paged-ui-helpers.mjs";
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
import {defenseContinuationLayout,DEFENSE_IDENTIFY,DEFENSE_STANCE,DEFENSE_PROTECTION,DEFENSE_LUMEN,DEFENSE_CLARUS,DEFENSE_AIM,DEFENSE_BARRIER,DEFENSE_INTENSITY,DEFENSE_DISSIPATIO,DEFENSE_DEFLECT,DEFENSE_OBJECT,DEFENSE_RECOVER,DEFENSE_CIRCUIT,defenseLaterSpec} from "./src/defense-continuation.js";
import {teachingCheckpoint,walkToTeacher} from "./teaching-test-helpers.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {DEFENSE_S1_SPEC,DEFENSE_S1_CASES,defenseExamActors,defenseExamTeacherAction,defenseExamPracticeAction} from "./src/year1-defense-exam.js";
import {DEFENSE_S2_SPEC,DEFENSE_S2_CASES,defenseFinalGrade} from "./src/year1-defense-final.js";
import {narrativeFacts,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {premiumCapture} from "./premium-capture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction,drawGesture} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-defense-final";
await mkdir(out,{recursive:true});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,{...base,prepared:true},{sectorId,actorId});assert(r.changed);access=r.progress;}
let progress=emptyLessonProgress();
for(const lessonId of [...LESSONS.filter(l=>l.subjectId==="magia").slice(0,14).map(l=>l.id),...DEFENSE_S1_SPEC.scope,...DEFENSE_S2_SPEC.scope])for(const stage of LESSONS.find(l=>l.id===lessonId).stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="sequence"?stage.order:[stage.correct]){const r=fixtureAction(progress,lessonId,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok);progress=r.progress;}
let seed={...base,academicAccess:access,lessonProgress:progress,narrativeProgress:emptyNarrativeProgress()};
while(seed.actionDay<212){const period=seed.actionBlockIndex,r=calendarAction(seed,wallet,{type:period===11?"rest":"next-period",expectedDay:seed.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);seed={...seed,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const plan=academicPlan(DEFENSE_SECTOR,academicStateFromSave(seed,wallet)),layout=defenseContinuationLayout(defensePracticeLayout(plan),(x,z)=>academicBlocked(plan.id,x,z,plan));assert(layout);
const f=narrativeFacts(seed,wallet),teacher={kind:"teacher",id:"school-citizen-faculty-theron-voss",personId:"faculty-theron-voss",label:"Theron Voss",roomId:"sala_de_defesa",teaching:true,subject:"Defesa Contra as Artes Místicas"};
const teacherAction=(r,type,e={})=>defenseExamTeacherAction(r,f,{actor:teacher,confirmed:true,room:DEFENSE_SECTOR,type,...e});
let first=teacherAction(undefined,"start").record;
for(const q of DEFENSE_S1_SPEC.questions){const r=teacherAction(first,"answer",{question:q.id,answer:q.correct});assert(r.ok);first=r.record;}
for(const c of DEFENSE_S1_CASES)for(const task of c.items){const r=defenseExamPracticeAction(first,f,{actorId:task.actorId,room:DEFENSE_SECTOR,position:defenseExamActors(layout).find(a=>a.id===task.actorId),layout,isBlocked:(x,z)=>academicBlocked(plan.id,x,z,plan),settled:true,supervised:true,type:task.pattern?"gesture":"interact",points:task.pattern?traceSample(task.pattern):null});assert(r.ok,r.message);first=r.record;}
first=teacherAction(first,"submit").record;seed.narrativeProgress.semesterDefenseExam=first;
const cp=teachingCheckpoint(seed,wallet,LESSONS.find(l=>l.id===DEFENSE_S2_SPEC.scope.at(-1))),story=cp.story;
assert(validatePortableJourney({format:"Aurora.1",records:[cp.position,story,wallet,null,null]}));
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[],external=[],moves=[],captures=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
await page.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",position],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet],["aurora-rpg-vitals-v1",{version:1,hp:100,maxHp:100}]])localStorage.setItem(k,JSON.stringify(v));},{story,wallet,position:cp.position});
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
async function trace(pattern,wrong=false){
 const modal=page.locator("#defensePracticeDialog[open]");await modal.waitFor({state:"visible"});const svg=modal.locator(".gesture-board");
 await drawGesture(page,svg,wrong?traceSample(pattern).reverse():traceSample(pattern));const submit=modal.locator(".gesture-controls button[data-lesson-action]");assert(await submit.isEnabled());await submit.tap();
}
const actors=defenseExamActors(layout);
const record=async()=>(await saved()).narrativeProgress.semesterDefenseFinal;
const examButton=type=>page.locator('[data-semester-defense-final-action="'+type+'"]');
async function meet(){await waitMovementReady(page);await page.waitForFunction(()=>window.__auroraDebug.getPopulationStatus()?.active.some(a=>a.kind==="teacher"&&a.name==="Theron Voss"),null,{timeout:30000});const move=await walkToTeacher(page,cp.site);console.log("REAL_EXAM_TEACHER_APPROACH",move);await interact();assert.match(await page.locator("#dialogText").innerText(),/Theron Voss/);}
async function step(a,task,photo=false){
 await reach(a);await waitMovementReady(page);const before=await record();assert.equal((await read()).actor,a.id);
 if(photo){await page.setViewportSize({width:1920,height:1080});await waitMovementReady(page);await premiumCapture(page,"exam-"+before.steps.join("-")+"-before");}
 await interact();
 const opened=await page.waitForFunction(()=>window.__auroraDebug.dialogOpen||!!document.querySelector("#defensePracticeDialog[open]"),null,{timeout:3500}).then(()=>true).catch(()=>false);
 if(!opened){assert.deepEqual(await record(),before);assert.equal((await read()).actor,a.id);console.log("MOBILE_ACTION_TAP_NO_DIALOG_DIAGNOSTIC",a.id);await waitMovementReady(page);await interact();}
 if(task?.pattern){
  if(task.kind==="protect"&&before.steps[0]===0){
   await trace(task.pattern,true);
   await page.waitForFunction(n=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.semesterDefenseFinal.errors[0]===n,before.errors[0]+1,{timeout:15000});assert.deepEqual((await record()).steps,before.steps);
   if(photo)await premiumCapture(page,"exam-wrong-gesture");
  }
  await trace(task.pattern);
 }
 await page.locator("#dialogClose").waitFor({state:"visible",timeout:15000});
 if(task&&["protect","deflect","interrupt","move","dispel","restore","stabilize"].includes(task.kind)){
  const active=await page.waitForFunction(()=>window.__auroraDebug.getDefensePracticeStatus().laterAnimating,null,{timeout:6000}).then(()=>true).catch(()=>false);
  if(active&&photo)await premiumCapture(page,"exam-"+before.steps.join("-")+"-during");
  await page.waitForFunction(()=>!window.__auroraDebug.getDefensePracticeStatus().laterAnimating,null,{timeout:15000});
  if(photo)await premiumCapture(page,"exam-"+before.steps.join("-")+"-after");
 }
 const after=await record(),state=await snap(),tele=await page.evaluate(()=>window.__auroraDebug.telemetry());
 captures.push({actor:a.id,record:after,state,tele});
 assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);
 await close();if(photo)await page.setViewportSize({width:844,height:390});await waitMovementReady(page);
 return after;
}
try{
 console.log("ENGINE_CHECKPOINT_ALL_28_DEFENSE_LESSONS_AND_S1_NOT_BROWSER_COMPLETION",story.actionDay,story.actionBlockIndex);
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await meet();await page.locator("[data-defense-exam-semester=\"1\"]").tap();assert(await page.locator("[data-semester-defense-exam-action=recover]").isVisible());await page.locator("[data-defense-exam-semester=\"2\"]").tap();await examButton("start").tap();
 for(const [i,q] of DEFENSE_S2_SPEC.questions.entries()){
  const chosen=i===1?q.options.find(o=>o.id!==q.correct):q.options.find(o=>o.id===q.correct);
  await examButton("answer").filter({hasText:chosen.label}).tap();
 }
 await close();
 for(const [i,c] of DEFENSE_S2_CASES.entries())for(const [j,task] of c.items.entries()){
  if(i===0&&j===1){const r=await step(actors.find(a=>a.id==="defense-exam-plate-ward"),null);assert.equal(r.errors[0],2);assert.equal(r.steps[0],1);}
  const r=await step(actors.find(a=>a.id===task.actorId),task,["deflect","protect","interrupt","move","dispel","restore","stabilize"].includes(task.kind));assert.equal(r.steps[i],j+1);
  if(i===1&&j===1){assert.equal((await snap()).apparatus.laterState.demo,"dispelled");await page.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await snap()).apparatus.laterState.demo,"dispelled");}
 }
 await center();await meet();await examButton("submit").tap();const first=await saved(),grade=defenseFinalGrade(first.narrativeProgress.semesterDefenseFinal,{...narrativeFacts(first,wallet),defenseS1:first.narrativeProgress.semesterDefenseExam});assert.deepEqual(grade,{theory:30,practice:56,total:86,attempt:1});assert.match(await page.locator("#semesterMagicExam").innerText(),/86\/100/);
 await examButton("recover").tap();const recovery=await saved();assert.equal(recovery.narrativeProgress.semesterDefenseFinal.attempt,2);assert.deepEqual(defenseFinalGrade(recovery.narrativeProgress.semesterDefenseFinal,{...narrativeFacts(recovery,wallet),defenseS1:recovery.narrativeProgress.semesterDefenseExam}),grade);assert.deepEqual(recovery.lessonProgress,story.lessonProgress);assert.deepEqual(recovery.narrativeProgress.semesterDefenseExam,story.narrativeProgress.semesterDefenseExam);assert.equal((await snap()).hp.hp,100);
 await close();await page.locator("#compass").tap();assert((await revealSemesterGrade(page,"Defesa Contra as Artes Místicas · 2º semestre")).includes("Defesa Contra as Artes Místicas · 2º semestre"));await page.locator("#bookClose").tap();await page.locator("#journeyButton").tap();const [d]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await d.path(),"utf8"));assert(validatePortableJourney(data));assert.deepEqual(data.records[1].narrativeProgress.semesterDefenseFinal,recovery.narrativeProgress.semesterDefenseFinal);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("DEFENSE_S2_REAL_TEACHER_10_WORLD_ACTIONS_86_RECOVERY_EXPORT_PASS",JSON.stringify({grade,moves:moves.length}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,captures,errors,external},null,2));await context.close();await browser.close();}
