import {verifiedPotionS1Story} from "./test-potion-semester-exam.mjs";
// Real browser examination from validated structural checkpoint: the
// preceding fourteen lessons and calendar are replayed in the engine only.
// All actions under examination use real teacher interaction and controls.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {POTION_SECTOR,POTION_ACTORS} from "./src/potion-lab.js";
import {POTION_S2_SPEC,POTION_S2_CASES,potionS2ExamView,potionS2ExamGrade,potionS2ExamFacts} from "./src/year1-potion-s2-exam.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {teachingCheckpoint,walkToTeacher} from "./teaching-test-helpers.mjs";
import {narrativeFacts,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4193",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-potion-s2-exam-shots";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const errors=[],external=[],samples=[],moves=[];
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),page=await ctx.newPage();
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});page.on("dialog",d=>d.accept());
let lessons=structuredClone(verifiedPotionS1Story.lessonProgress);
for(const id of POTION_S2_SPEC.scope){const lesson=LESSONS.find(x=>x.id===id);for(const s of lesson.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const t=fixtureAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(t.ok,t.message);lessons=t.progress;}}
const wallet={version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]};let story={...verifiedPotionS1Story,lessonProgress:lessons,actionDay:212,actionBlockIndex:0,actionMinute:0,calendarProgress:{version:1,originDay:2,rests:210,period:0,archivedNight:false}};
const cp=teachingCheckpoint(story,wallet,LESSONS.find(x=>x.id===POTION_S2_SPEC.scope.at(-1)));story=cp.story;
assert(validatePortableJourney({format:"Aurora.1",records:[cp.position,story,wallet,null,null]}));
console.log("STRUCTURAL_CHECKPOINT_28_PRIOR_LESSONS_CALENDAR_REPLAY_NOT_BROWSER_COMPLETION",story.actionDay,story.actionBlockIndex);
await page.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet,position:cp.position});
async function ready(){await page.waitForFunction(room=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a?.fatal&&d?.room===room&&d.frameCount>5&&d.getPotionLabStatus();},POTION_SECTOR,{timeout:90000});await waitMovementReady(page);}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,y:p.y,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount,room:d.room,actor:d.getNearbyActor(),lab:d.getPotionLabStatus(),stored:JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))?.narrativeProgress?.semesterPotionS2Exam??null,quick:d.getQuickSpells(),telemetry:d.telemetry()};});
const gauge=async(label,photo=false)=>{const s=await read(),t=s.telemetry;assert(t.activeLights<=3&&t.estimatedSceneResourceMiB<=105&&t.drawCalls<=150,JSON.stringify(t));samples.push({label,...s});if(photo)await premiumCapture(page,label);return s;};
async function touchWalk(x,z,{tolerance=.17,limit=90000}={}){
 await waitMovementReady(page);let prior=await read();const start=prior,cdp=await ctx.newCDPSession(page),r=await page.locator("#touch").boundingBox();assert(r&&r.width>0);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});let frames=0,stalled=0,best=Infinity;const began=Date.now();
 await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-began<limit){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<=tolerance){await send("touchMove",[{x:cx,y:cy,id:1}]);moves.push({from:[start.x,start.z],to:[q.x,q.z],target:[x,z],frames});return q;}
 if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>45)throw Error("touch route stalled "+JSON.stringify({target:[x,z],q,dist}));
 const forward=(dx*q.fx+dz*q.fz)/dist,right=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.91,Math.max(.24,dist*.7+.24));
 await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);await page.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});
 const after=await read();assert(Math.hypot(after.x-prior.x,after.z-prior.z)<1.1);prior=after;frames++;
 }throw Error("touch timeout "+JSON.stringify({x,z,position:await read()}));}finally{await send("touchEnd",[]);await cdp.detach();}
}
async function approach(id){
 const q=await read(),a=q.lab.actors.find(a=>a.id===id);assert(a,id);
 if(Math.hypot(q.x-a.x,q.z-a.z)<=.25){await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:20000});return;}
 // Existing clear central aisle links these actual bench anchors.
 await touchWalk(-12.15,q.z);await touchWalk(-12.15,a.z);await touchWalk(a.x,a.z);
 await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:20000});
}
async function meet(){await waitMovementReady(page);const q=await read();if(q.lab?.examId&&Math.abs(q.z+8.6)>1.1){await touchWalk(-12.15,q.z);await touchWalk(-12.15,-8.6);}await page.waitForFunction(()=>window.__auroraDebug.getPopulationStatus()?.active.some(a=>a.kind==="teacher"&&a.name==="Dorian Ashcombe"),null,{timeout:30000});const move=await walkToTeacher(page,cp.site);console.log("REAL_EXAM_TEACHER_APPROACH",move);await page.locator("#touchInteract").tap();assert.match(await page.locator("#dialogText").innerText(),/Dorian Ashcombe/);}
const examButton=type=>page.locator('[data-semester-potion-s2-exam-action="'+type+'"]');
async function practice(id,photo=false){
 await approach(id);const before=await read();
 if(photo){await page.setViewportSize({width:1920,height:1080});await waitMovementReady(page);await gauge("exam-case-"+before.stored.steps.join("-")+"-before",true);}
 // Release the joystick and allow the real action prompt to stabilize.
 await waitMovementReady(page);
 const stable=await read();assert.equal(stable.actor,id);
 await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id&&!window.__auroraDebug.dialogOpen&&getComputedStyle(document.getElementById("touchInteract")).display!=="none",id,{timeout:15000});
 const button=page.locator("#touchInteract");
 await button.tap();
 const opened=await page.waitForFunction(()=>window.__auroraDebug.dialogOpen||!!document.querySelector("#defensePracticeDialog[open]"),null,{timeout:3500}).then(()=>true).catch(()=>false);
 if(!opened){
   const missed=await read();
   console.log("MOBILE_ACTION_TAP_NO_DIALOG_DIAGNOSTIC",JSON.stringify({id,actor:missed.actor,steps:missed.stored,frame:missed.frame,button:await button.getAttribute("aria-label")}));
   assert.deepEqual(missed.stored,before.stored,"Never replay an already committed action");
   assert.equal(missed.actor,id);
   await waitMovementReady(page);await button.tap();
 }
 await page.locator("#dialogText").waitFor({state:"visible"});assert((await page.locator("#dialogText").innerText()).length>5);
 const after=await gauge("exam-step-"+before.stored.steps.join("-")+"-after",photo);

 await page.locator("#dialogClose").tap();if(photo){await page.setViewportSize({width:844,height:390});await waitMovementReady(page);}
 return after;
}
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await meet();await examButton("start").tap();
 for(const [i,q] of POTION_S2_SPEC.questions.entries()){
  const chosen=i===0?q.options.find(o=>o.id!==q.correct):q.options.find(o=>o.id===q.correct);
  await examButton("answer").filter({hasText:chosen.label}).tap();
 }
 await page.locator("#dialogClose").tap();
 for(const [i,c] of POTION_S2_CASES.entries()){
  for(const [step,id] of c.actions.entries()){
   if(i===0&&step===1){const r=await practice(POTION_ACTORS.b);assert.equal(r.stored.errors[0],1);assert.equal(r.stored.steps[0],1);}
   const after=await practice(id,step===4||i===1&&step===3||i===2&&step===6);assert.equal(after.stored.steps[i],step+1);
   if(i===0&&step===1){assert.equal(after.lab.s2.pattern,"seguranca_divergente");await page.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).lab.s2.pattern,"seguranca_divergente");}
   if(i===1&&step===3){assert.equal(after.lab.s2.pattern,"excesso");assert.equal(after.lab.s2.marks,2);}
   if(i===2&&step===4)assert.deepEqual(after.lab.s2.placed,["b","a"]);
  }
  await meet();const q=c.explanation,chosen=i===1?q.options.find(o=>o.id!==q.correct):q.options.find(o=>o.id===q.correct);await examButton("explain").filter({hasText:chosen.label}).tap();
  assert.equal((await saved()).narrativeProgress.semesterPotionS2Exam.explanations.length,i+1);
  await page.locator("#dialogClose").tap();
 }
 await meet();await examButton("submit").tap();const first=await saved(),facts=narrativeFacts(first,wallet),grade=potionS2ExamGrade(first.narrativeProgress.semesterPotionS2Exam,potionS2ExamFacts(facts,first.narrativeProgress.semesterPotionExam));
 assert.deepEqual(grade,{theory:30,practice:53,total:83,attempt:1});assert.match(await page.locator("#semesterMagicExam").innerText(),/83\/100/);
 await examButton("recover").tap();const recovery=await saved();assert.equal(recovery.narrativeProgress.semesterPotionS2Exam.attempt,2);assert.deepEqual(potionS2ExamGrade(recovery.narrativeProgress.semesterPotionS2Exam,potionS2ExamFacts(narrativeFacts(recovery,wallet),recovery.narrativeProgress.semesterPotionExam)),grade);
 await page.locator("#dialogClose").tap();await page.locator("#journeyButton").tap();const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const backup=JSON.parse(await readFile(await download.path(),"utf8"));assert(validatePortableJourney(backup));assert.deepEqual(backup.records[1].narrativeProgress.semesterPotionS2Exam,recovery.narrativeProgress.semesterPotionS2Exam);assert.deepEqual(backup.records[1].lessonProgress,lessons);assert.deepEqual(backup.records[1].narrativeProgress.semesterPotionExam,story.narrativeProgress.semesterPotionExam);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("POTION_S2_REAL_TEACHER_34_WORLD_ACTIONS_EXPLANATIONS_83_RECOVERY_EXPORT_PASS",JSON.stringify({grade,moves:moves.length,checkpoint:true}));
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,moves,errors,external},null,2));await browser.close();}
