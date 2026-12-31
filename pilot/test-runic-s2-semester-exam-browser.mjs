import {runicFinalCheckpoint} from "./test-runic-final-fixture.mjs";
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {RUNIC_WORKSHOP_IDS,RUNIC_WORKSHOP,runicWorkshopView} from "./src/runic-workshop.js";
import {runicWorkshopFixture as f,runicTraceSample} from "./test-runic-workshop-fixture.mjs";
import {teachingCheckpoint,walkToTeacher} from "./teaching-test-helpers.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {RUNIC_S2_SPEC,RUNIC_S2_CASES,runicS2ExamView,runicS2ExamGrade} from "./src/year1-runic-exam-s2.js";
import {narrativeFacts,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {premiumCapture} from "./premium-capture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction,drawGesture} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4193",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-runic-s2-workshop";
await mkdir(out,{recursive:true});const number=29;
let progress=emptyLessonProgress();
for(const l of LESSONS.filter(l=>l.subjectId==="caligrafia_runica"&&Number(l.id.split("_").at(-1))<number))
 for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(progress,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);progress=r.progress;}
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]},seed={...base,academicAccess:f.access,lessonProgress:progress,narrativeProgress:emptyNarrativeProgress()};
let checkpoint=runicFinalCheckpoint(progress,f).story;while(checkpoint.actionDay<212){const period=checkpoint.actionBlockIndex,r=calendarAction(checkpoint,wallet,{type:period===11?"rest":"next-period",expectedDay:checkpoint.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);checkpoint={...checkpoint,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const cp=teachingCheckpoint(checkpoint,wallet,LESSONS.find(l=>l.id===RUNIC_S2_SPEC.scope.at(-1))),story=cp.story;
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[],external=[],moves=[],captures=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
await page.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",position],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet]])localStorage.setItem(k,JSON.stringify(v));},{story,wallet,position:cp.position});
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const snap=()=>page.evaluate(()=>({apparatus:window.__auroraDebug.getRunicWorkshopStatus(),position:window.__auroraDebug.player.position.asArray()}));
async function ready(){await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room==="academic-floor-7"&&d.frameCount>5;},undefined,{timeout:90000});await waitMovementReady(page);}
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
 const modal=page.locator("#defensePracticeDialog[open]");await modal.waitFor({state:"visible"});await drawGesture(page,modal.locator(".gesture-board"),wrong?runicTraceSample(pattern).reverse():runicTraceSample(pattern));const submit=modal.locator(".gesture-controls button[data-lesson-action]");assert(await submit.isEnabled());await submit.tap();
}
const examButton=type=>page.locator('[data-semester-runic-s2-exam-action="'+type+'"]');
const record=async()=>(await saved()).narrativeProgress.semesterRunicExamS2;
async function meet(){await waitMovementReady(page);await page.waitForFunction(()=>window.__auroraDebug.getPopulationStatus()?.active.some(a=>a.kind==="teacher"&&a.name==="Elias Runehart"),null,{timeout:30000});const move=await walkToTeacher(page,cp.site);console.log("REAL_EXAM_TEACHER_APPROACH",move);await interact();assert.match(await page.locator("#dialogText").innerText(),/Elias Runehart/);}
try{
 console.log("STRUCTURAL_CHECKPOINT_PRIOR_28_RUNIC_LESSONS_S1_EXAM_CALENDAR_NOT_BROWSER_COMPLETION",story.actionDay,story.actionBlockIndex);
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await meet();await examButton("start").tap();
 for(const [i,q] of RUNIC_S2_SPEC.questions.entries()){const chosen=i===0?q.options.find(o=>o.id!==q.correct):q.options.find(o=>o.id===q.correct);await examButton("answer").filter({hasText:chosen.label}).tap();}
 await close();await reach(f.actor);
 for(const [i,c] of RUNIC_S2_CASES.entries()){
  await page.setViewportSize({width:1920,height:1080});await waitMovementReady(page);await premiumCapture(page,"exam-case-"+i+"-before");await page.setViewportSize({width:844,height:390});await waitMovementReady(page);
  for(const [j,_] of c.actions.entries()){
   const before=await record(),current=await saved(),v=runicS2ExamView(before,{...narrativeFacts(current,wallet),semesterRunicExam:current.narrativeProgress.semesterRunicExam});
   await waitMovementReady(page);assert.equal((await read()).actor,f.actor.id);await interact();
   const opened=await page.waitForFunction(()=>window.__auroraDebug.dialogOpen||!!document.querySelector("#defensePracticeDialog[open]"),null,{timeout:3500}).then(()=>true).catch(()=>false);
   if(!opened){assert.deepEqual(await record(),before);assert.equal((await read()).actor,f.actor.id);console.log("MOBILE_ACTION_TAP_NO_DIALOG_DIAGNOSTIC",i,j);await waitMovementReady(page);await interact();}
   if(v.pattern){
    if(i===0&&j===0){await trace(v.pattern,true);await page.waitForFunction(()=>document.querySelector("#defensePracticeDialog[open] .defense-feedback")?.textContent.includes("Precisão:"),null,{timeout:15000});assert.deepEqual((await record()).steps,before.steps);}
    await trace(v.pattern);
   }else{
    if(i===2){await page.locator('[data-runic-s2-exam-answer="'+c.options.find(o=>o.id!==c.correct).id+'"]').tap();assert.equal((await record()).errors[2],1);}
    await page.locator('[data-runic-s2-exam-answer="'+c.correct+'"]').tap();
   }
   await page.locator("#dialogClose").waitFor({state:"visible",timeout:15000});assert.equal((await record()).steps[i],j+1);
   if(j===c.spec.patterns.length-1){const state=await snap();assert.equal(state.apparatus.step,state.apparatus.total);await page.setViewportSize({width:1920,height:1080});await premiumCapture(page,"exam-case-"+i+"-verified");await page.setViewportSize({width:844,height:390});captures.push({case:i,state,tele:await page.evaluate(()=>window.__auroraDebug.telemetry())});}
   await close();await waitMovementReady(page);
   if(i===1&&j===1){const old=await snap();await page.reload({waitUntil:"domcontentloaded"});await ready();await page.waitForFunction(()=>window.__auroraDebug.getRunicWorkshopStatus()?.step===2,null,{timeout:15000});assert.deepEqual((await snap()).apparatus,old.apparatus);}
  }
 }
 await center();await meet();await examButton("submit").tap();const first=await saved(),grade=runicS2ExamGrade(first.narrativeProgress.semesterRunicExamS2,{...narrativeFacts(first,wallet),semesterRunicExam:first.narrativeProgress.semesterRunicExam});assert.deepEqual(grade,{theory:30,practice:56,total:86,attempt:1});assert.match(await page.locator("#semesterMagicExam").innerText(),/86\/100/);
 await examButton("recover").tap();const recovery=await saved();assert.equal(recovery.narrativeProgress.semesterRunicExamS2.attempt,2);assert.deepEqual(runicS2ExamGrade(recovery.narrativeProgress.semesterRunicExamS2,{...narrativeFacts(recovery,wallet),semesterRunicExam:recovery.narrativeProgress.semesterRunicExam}),grade);assert.deepEqual(recovery.lessonProgress,story.lessonProgress);
 await close();await page.locator("#journeyButton").tap();const [d]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await d.path(),"utf8"));assert(validatePortableJourney(data));assert.deepEqual(data.records[1].narrativeProgress.semesterRunicExamS2,recovery.narrativeProgress.semesterRunicExamS2);assert.deepEqual(data.records[1].narrativeProgress.semesterRunicExam,story.narrativeProgress.semesterRunicExam);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);for(const {tele} of captures)assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);
 console.log("RUNIC_S2_REAL_TEACHER_26_PHYSICAL_ACTIONS_86_RECOVERY_EXPORT_PASS",JSON.stringify({grade,moves:moves.length}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,captures,errors,external},null,2));await context.close();await browser.close();}
