import {TRANSFIG_S1_SPEC} from "./src/year1-transfiguration-exam.js";
import {completeTransfigurationS1Fixture} from "./test-transfiguration-s1-fixture.mjs";
import {GESTURE_PATTERNS} from "./src/lesson-gesture.js";
// Real browser examination from validated structural checkpoint: the
// preceding fourteen lessons and calendar are replayed in the engine only.
// All actions under examination use real teacher interaction and controls.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {TRANSFIG_SECTOR,TRANSFIG_ACTORS,TRANSFIG_PRECISION_PATTERN} from "./src/transfiguration-practice.js";
import {TRANSFIG_S2_SPEC,TRANSFIG_S2_CASES,transfigurationS2ExamView,transfigurationS2ExamGrade} from "./src/year1-transfiguration-s2-exam.js";
import {drawGesture} from "./lesson-test-actions.mjs";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {transfigurationAcademicAccess} from "./test-transfiguration-lab-fixture.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {teachingCheckpoint,walkToTeacher} from "./teaching-test-helpers.mjs";
import {narrativeFacts,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {findGuidePath,clearGuideSegment} from "./src/mission-guidance.js";
import {validatePortableJourney} from "./src/journey.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4193",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-transfig-s2-exam-shots";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const errors=[],external=[],samples=[],moves=[];
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),page=await ctx.newPage();
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});page.on("dialog",d=>d.accept());
let lessons=emptyLessonProgress();
for(const id of [...TRANSFIG_S1_SPEC.scope,...TRANSFIG_S2_SPEC.scope]){const lesson=LESSONS.find(x=>x.id===id);for(const s of lesson.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const t=fixtureAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(t.ok,t.message);lessons=t.progress;}}
const wallet={version:1,cutsceneCompleted:true,studentCoins:0,inventory:[]};let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:transfigurationAcademicAccess(),lessonProgress:lessons,narrativeProgress:emptyNarrativeProgress()};
for(let i=0;story.actionDay<212;i++){assert(i<3000);const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
story.narrativeProgress.semesterTransfigurationExam=completeTransfigurationS1Fixture(story,wallet);
const cp=teachingCheckpoint(story,wallet,LESSONS.find(x=>x.id===TRANSFIG_S2_SPEC.scope.at(-1)));story=cp.story;
assert(validatePortableJourney({format:"Aurora.1",records:[cp.position,story,wallet,null,null]}));
console.log("STRUCTURAL_CHECKPOINT_28_PRIOR_LESSONS_S1_EXAM_CALENDAR_REPLAY_NOT_BROWSER_COMPLETION",story.actionDay,story.actionBlockIndex);
await page.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet,position:cp.position});
async function ready(){await page.waitForFunction(room=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a?.fatal&&d?.room===room&&d.frameCount>5&&d.getTransfigurationLabStatus();},TRANSFIG_SECTOR,{timeout:90000});await waitMovementReady(page);}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,y:p.y,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount,room:d.room,actor:d.getNearbyActor(),lab:d.getTransfigurationLabStatus(),stored:JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))?.narrativeProgress?.semesterTransfigurationS2Exam??null,quick:d.getQuickSpells(),telemetry:d.telemetry()};});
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
 // The newer tables make the old north/south straight line cross a solid
 // bench (reproduced at 7.53,-6.48). Route around it using the exact
 // academic floor collision map, then follow the route with real touch.
 const plan=academicPlan(TRANSFIG_SECTOR,{...story,prepared:true,cutsceneCompleted:true,year:1,permissions:story.academicAccess.permanent});
 const blocked=(x,z)=>academicBlocked(TRANSFIG_SECTOR,x,z,plan);
 const path=findGuidePath(q,a,plan.bounds,blocked,{step:.22,radius:Math.min(.24,a.radius*.5),maxNodes:30000,budgetMs:4000});
 assert(path?.length,"No collision-safe physical route "+JSON.stringify({from:[q.x,q.z],target:a.id}));
 let at=q,pending=path.slice(1);
 while(pending.length){let i=pending.length-1;while(i>0&&!clearGuideSegment(at,pending[i],blocked))i--;const dest=pending[i];await touchWalk(dest.x,dest.z,{tolerance:.09});at=await read();pending.splice(0,i+1);}
 assert(Math.hypot(at.x-a.x,at.z-a.z)<a.radius-.06,"Actual touch walk must finish inside the original interaction radius.");
 await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:20000});
}
async function meet(){await waitMovementReady(page);await page.waitForFunction(()=>window.__auroraDebug.getPopulationStatus()?.active.some(a=>a.kind==="teacher"&&a.name==="Eveline Thorne"),null,{timeout:30000});const move=await walkToTeacher(page,cp.site);console.log("REAL_EXAM_TEACHER_APPROACH",move);await page.locator("#touchInteract").tap();assert.match(await page.locator("#dialogText").innerText(),/Eveline Thorne/);}
const examButton=type=>page.locator('[data-semester-transfiguration-s2-exam-action="'+type+'"]');
async function practice(id,op,photo=false,wrongGesture=false){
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
 if(op?.gesture){
  const modal=page.locator("#defensePracticeDialog[open]");await modal.waitFor({state:"visible"});
  const pattern=GESTURE_PATTERNS[op.gesture];assert(pattern);
  if(wrongGesture){
   await drawGesture(page,modal.locator(".gesture-board"),traceSample(pattern).reverse());await modal.locator(".gesture-controls button[data-lesson-action]").tap();
   await page.waitForFunction(n=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.semesterTransfigurationS2Exam.errors[2]===n,before.stored.errors[2]+1,{timeout:15000});
   assert.equal((await read()).stored.steps[2],before.stored.steps[2]);if(photo)await gauge("exam-wrong-gesture",true);
  }
  await drawGesture(page,modal.locator(".gesture-board"),traceSample(pattern));await modal.locator(".gesture-controls button[data-lesson-action]").tap();
  await modal.waitFor({state:"hidden",timeout:15000});
 }
 await page.locator("#dialogText").waitFor({state:"visible"});assert((await page.locator("#dialogText").innerText()).length>5);
 if(op&&["apply","restore"].includes(op.action)){
  const mid=await page.waitForFunction(()=>{const s=window.__auroraDebug.getTransfigurationLabStatus();return s?.active&&s.blend>.025&&s.blend<.975;},null,{timeout:10000,polling:50}).then(()=>true).catch(()=>false);
  if(mid)await gauge("exam-case-"+before.stored.steps.join("-")+"-during",photo);
  await page.waitForFunction(()=>!window.__auroraDebug.getTransfigurationLabStatus()?.active,null,{timeout:15000});
 }
 const after=await gauge("exam-step-"+before.stored.steps.join("-")+"-after",photo);
 if(op){if(op.target==="paper")assert.equal(after.lab.paperState,op.to);else if(op.target==="token")assert.equal(after.lab.tokenState,op.to);else assert.equal(after.lab.shapes[op.target],op.to);}
 await page.locator("#dialogClose").tap();if(photo){await page.setViewportSize({width:844,height:390});await waitMovementReady(page);}
 return after;
}
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await meet();await examButton("start").tap();
 for(const [i,q] of TRANSFIG_S2_SPEC.questions.entries()){
  const chosen=i===1?q.options.find(o=>o.id!==q.correct):q.options.find(o=>o.id===q.correct);
  await examButton("answer").filter({hasText:chosen.label}).tap();
 }
 await page.locator("#dialogClose").tap();
 for(const [i,c] of TRANSFIG_S2_CASES.entries()){
  for(const [step,id] of c.actions.entries()){
   if(i===0&&step===1){const r=await practice(TRANSFIG_ACTORS.a,null);assert.equal(r.stored.errors[0],1);assert.equal(r.stored.steps[0],1);}
   const op=c.operations[step+1],after=await practice(id,op,i===2&&[4,7,10,12].includes(step),i===2&&step===4);
   assert.equal(after.stored.steps[i],step+1);
   if(i===0&&step===0){const g=after.lab.tokenGeometry;assert(g.width>g.depth*1.7);}
   if(i===0&&step===4){const g=after.lab.tokenGeometry;assert(Math.abs(g.width-g.depth)<.001);}
   if(i===1&&step===5)assert.equal(after.lab.tokenState,"large-hex");
   if(i===2&&step===10){assert.deepEqual(after.lab.shapes,{a:"circle",b:"triangle"});assert.equal(after.lab.paperState,"folded");await page.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await read()).lab.shapes,{a:"circle",b:"triangle"});assert.equal((await read()).lab.paperState,"folded");}
  }
 }
 await meet();await examButton("submit").tap();const first=await saved(),facts=narrativeFacts(first,wallet),grade=transfigurationS2ExamGrade(first.narrativeProgress.semesterTransfigurationS2Exam,facts,first.narrativeProgress.semesterTransfigurationExam);
 assert.deepEqual(grade,{theory:30,practice:56,total:86,attempt:1});assert.match(await page.locator("#semesterMagicExam").innerText(),/86\/100/);
 await examButton("recover").tap();const recovery=await saved();assert.equal(recovery.narrativeProgress.semesterTransfigurationS2Exam.attempt,2);assert.deepEqual(transfigurationS2ExamGrade(recovery.narrativeProgress.semesterTransfigurationS2Exam,narrativeFacts(recovery,wallet),recovery.narrativeProgress.semesterTransfigurationExam),grade);
 await page.locator("#dialogClose").tap();await page.locator("#journeyButton").tap();const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const backup=JSON.parse(await readFile(await download.path(),"utf8"));assert(validatePortableJourney(backup));assert.deepEqual(backup.records[1].narrativeProgress.semesterTransfigurationS2Exam,recovery.narrativeProgress.semesterTransfigurationS2Exam);assert.deepEqual(backup.records[1].lessonProgress,lessons);assert.deepEqual(backup.records[1].narrativeProgress.semesterTransfigurationExam,story.narrativeProgress.semesterTransfigurationExam);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("TRANSFIGURATION_S2_REAL_TEACHER_36_WORLD_ACTIONS_REJECTED_TRACE_86_RECOVERY_EXPORT_PASS",JSON.stringify({grade,moves:moves.length,checkpoint:true}));
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,moves,errors,external},null,2));await browser.close();}
