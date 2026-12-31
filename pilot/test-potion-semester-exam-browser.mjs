// Real browser examination from validated structural checkpoint: the
// preceding fourteen lessons and calendar are replayed in the engine only.
// All actions under examination use real teacher interaction and controls.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {POTION_SECTOR,POTION_ACTORS} from "./src/potion-lab.js";
import {POTION_S1_SPEC,POTION_S1_CASES,potionExamView,potionExamGrade} from "./src/year1-potion-exam.js";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {potionAcademicAccess} from "./test-potion-lab-fixture.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {teachingCheckpoint,walkToTeacher} from "./teaching-test-helpers.mjs";
import {narrativeFacts,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4193",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-potion-exam-shots";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const errors=[],external=[],samples=[],moves=[],inputDiagnostics=[];
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),page=await ctx.newPage();
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});page.on("dialog",d=>d.accept());
let lessons=emptyLessonProgress();
for(const id of POTION_S1_SPEC.scope){const lesson=LESSONS.find(x=>x.id===id);for(const s of lesson.stages)for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const t=fixtureAction(lessons,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(t.ok,t.message);lessons=t.progress;}}
const wallet={version:1,cutsceneCompleted:true,studentCoins:0,inventory:[]};let story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,academicAccess:potionAcademicAccess,lessonProgress:lessons,narrativeProgress:emptyNarrativeProgress()};
for(let i=0;story.actionDay<100;i++){assert(i<1400);const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const cp=teachingCheckpoint(story,wallet,LESSONS.find(x=>x.id===POTION_S1_SPEC.scope.at(-1)));story=cp.story;
assert(validatePortableJourney({format:"Aurora.1",records:[cp.position,story,wallet,null,null]}));
console.log("STRUCTURAL_CHECKPOINT_14_PRIOR_LESSONS_CALENDAR_REPLAY_NOT_BROWSER_COMPLETION",story.actionDay,story.actionBlockIndex);
await page.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet,position:cp.position});
async function ready(){await page.waitForFunction(room=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a?.fatal&&d?.room===room&&d.frameCount>5&&d.getPotionLabStatus();},POTION_SECTOR,{timeout:90000});await potionInputReady();}
// The render loop owns the contextual prompt. A nearby actor on the
// first frame after keyboard/touch release is not yet a stable actionable
// button, particularly after a native screenshot / viewport resize.
async function potionInputReady(){
 await waitMovementReady(page);
 await page.waitForFunction(()=>{const d=window.__auroraDebug;return !!d&&!d.getCameraModeStatus()?.transition&&!document.getElementById("technicalHud")?.open;},undefined,{timeout:20000,polling:50});
 const frame=await page.evaluate(()=>window.__auroraDebug.frameCount);
 await page.waitForFunction(f=>{const d=window.__auroraDebug,i=d.lastFrame?.input;return d.frameCount>f&&i&&Math.hypot(i.right,i.down)<.001;},frame,{timeout:15000,polling:50});
 await waitMovementReady(page);
}
const promptState=()=>page.evaluate(()=>{
 const d=window.__auroraDebug,b=document.getElementById("touchInteract"),rect=b?.getBoundingClientRect(),pos=d.player.position;
 const hit=rect&&rect.width>0&&rect.height>0?document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2):null;
 const story=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));
 return {frame:d.frameCount,actor:d.getNearbyActor(),position:{x:pos.x,z:pos.z},input:d.lastFrame?.input,
  teacher:d.getPopulationStatus()?.active.find(a=>a.name==="Dorian Ashcombe")??null,
  day:story?.actionDay,block:story?.actionBlockIndex,minute:story?.actionMinute,
  camera:d.getCameraModeStatus(),paused:d.paused,dialogOpen:d.dialogOpen,todayHidden:document.getElementById("todayPanel")?.hidden,
  visibility:document.visibilityState,technical:document.getElementById("technicalHud")?.open,
  aria:b?.getAttribute("aria-label"),display:b&&getComputedStyle(b).display,rect:rect?.toJSON(),hitId:hit?.id??null,hitTag:hit?.tagName??null};
});
async function waitStablePrompt(id,label=null,{timeout=6000}={}){
 // Three completed, consecutive sampled game frames. Read-only DOM and
 // debug evidence, no touching game state, no force-click, no bypass.
 await potionInputReady();
 let frame=await page.evaluate(()=>window.__auroraDebug.frameCount);
 for(let n=0;n<3;n++){
  await page.waitForFunction(({id,label,frame})=>{
   const d=window.__auroraDebug,b=document.getElementById("touchInteract"),i=d?.lastFrame?.input;
   if(!d||d.frameCount<=frame||d.getNearbyActor()!==id||d.dialogOpen||d.paused||d.getCameraModeStatus()?.transition||!i||Math.hypot(i.right,i.down)>=.001||!b||getComputedStyle(b).display==="none"||!b.getAttribute("aria-label")||label&&b.getAttribute("aria-label")!=="Interagir: "+label)return false;
   const r=b.getBoundingClientRect(),hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);
   return r.width>0&&r.height>0&&(hit===b||b.contains(hit));
  },{id,label,frame},{timeout,polling:50});
  const state=await promptState();assert.equal(state.actor,id);assert.equal(state.hitId,"touchInteract");frame=state.frame;
 }
}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,y:p.y,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount,room:d.room,actor:d.getNearbyActor(),lab:d.getPotionLabStatus(),stored:JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))?.narrativeProgress?.semesterPotionExam??null,quick:d.getQuickSpells(),telemetry:d.telemetry()};});
const gauge=async(label,photo=false)=>{const s=await read(),t=s.telemetry;assert(t.activeLights<=3&&t.estimatedSceneResourceMiB<=105&&t.drawCalls<=150,JSON.stringify(t));samples.push({label,...s});if(photo)await premiumCapture(page,label);return s;};
async function touchWalk(x,z,{tolerance=.17,limit=90000}={}){
 await potionInputReady();let prior=await read();const start=prior,cdp=await ctx.newCDPSession(page),r=await page.locator("#touch").boundingBox();assert(r&&r.width>0);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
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
 await potionInputReady();const q=await read(),a=q.lab.actors.find(a=>a.id===id);assert(a,id);
 if(Math.hypot(q.x-a.x,q.z-a.z)<=.25){await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:20000});return;}
 // Existing clear central aisle links these actual bench anchors.
 await touchWalk(-12.15,q.z);await touchWalk(-12.15,a.z);await touchWalk(a.x,a.z);
 await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:20000});
}
async function meet(){
 await potionInputReady();
 const q=await read();if(q.lab?.exam&&Math.abs(q.z+8.6)>1.1){await touchWalk(-12.15,q.z);await touchWalk(-12.15,-8.6);}
 const teacher=await page.waitForFunction(()=>window.__auroraDebug.getPopulationStatus()?.active.find(a=>a.kind==="teacher"&&a.name==="Dorian Ashcombe"),null,{timeout:30000}).then(h=>h.jsonValue());
 assert(teacher?.id);const id="school-citizen-"+teacher.id;
 // Re-approaching before touching a moving actor is a legitimate player
 // action. Never replay the actual tap once sent, and preserve diagnostics.
 let stable=false;
 for(let attempt=0;attempt<3&&!stable;attempt++){
  await potionInputReady();const move=await walkToTeacher(page,cp.site);console.log("REAL_EXAM_TEACHER_APPROACH",move);
  try{await waitStablePrompt(id,teacher.name);stable=true;}
  catch(error){const state=await promptState();inputDiagnostics.push({stage:"teacher-pre-tap",attempt,state,error:String(error)});console.log("POTION_TEACHER_PRE_TAP_DIAGNOSTIC",JSON.stringify(inputDiagnostics.at(-1)));if(state.teacher?.id!==teacher.id||attempt===2)throw error;}
 }
 assert(stable);
 const before=await promptState();
 try{await page.locator("#touchInteract").tap({timeout:15000});await page.locator("#dialogText").waitFor({state:"visible"});assert.match(await page.locator("#dialogText").innerText(),/Dorian Ashcombe/);}
 catch(error){inputDiagnostics.push({stage:"teacher-tap",before,after:await promptState(),error:String(error)});throw error;}
}
const examButton=type=>page.locator('[data-semester-potion-exam-action="'+type+'"]');
async function practice(id,photo=false){
 await approach(id);const before=await read();
 if(photo){await page.setViewportSize({width:1920,height:1080});await potionInputReady();await gauge("exam-case-"+before.stored.steps.join("-")+"-before",true);}
 // The same verified prompt discipline applies to every lab action.
 // Once a touch is sent, preserve any failure instead of replaying it.
 const button=page.locator("#touchInteract");try{await waitStablePrompt(id);}catch(error){inputDiagnostics.push({stage:"bench-pre-tap",id,state:await promptState(),storedBefore:before.stored,error:String(error)});throw error;}
 const stable=await read();assert.equal(stable.actor,id);
 const preTap=await promptState();
 try{await button.tap({timeout:15000});await page.locator("#dialogText").waitFor({state:"visible"});assert((await page.locator("#dialogText").innerText()).length>5);}
 catch(error){const missed=await read();inputDiagnostics.push({stage:"bench-tap",id,before:preTap,after:await promptState(),storedBefore:before.stored,storedAfter:missed.stored,error:String(error)});throw error;}
 const after=await gauge("exam-step-"+before.stored.steps.join("-")+"-after",photo);

 await page.locator("#dialogClose").tap();if(photo)await page.setViewportSize({width:844,height:390});await potionInputReady();
 return after;
}
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await meet();await examButton("start").tap();
 for(const [i,q] of POTION_S1_SPEC.questions.entries()){
  const chosen=i===0?q.options.find(o=>o.id!==q.correct):q.options.find(o=>o.id===q.correct);
  await examButton("answer").filter({hasText:chosen.label}).tap();
 }
 await page.locator("#dialogClose").tap();
 for(const [i,c] of POTION_S1_CASES.entries()){
  for(const [step,id] of c.actions.entries()){
   if(i===0&&step===1){const r=await practice(POTION_ACTORS.b);assert.equal(r.stored.errors[0],1);assert.equal(r.stored.steps[0],1);}
   const after=await practice(id,step===4||i===1&&step===3||i===2&&step===6);assert.equal(after.stored.steps[i],step+1);
   if(i===0&&step===4){assert.deepEqual(after.lab.exam.placed,["a","b"]);await page.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await read()).lab.exam.placed,["a","b"]);}
   if(i===1&&step===3){assert.equal(after.lab.exam.scale,"B");assert.equal(after.lab.exam.marks,2);}
   if(i===2&&step===4)assert(after.lab.exam.clear);
  }
  await meet();const q=c.explanation,chosen=i===1?q.options.find(o=>o.id!==q.correct):q.options.find(o=>o.id===q.correct);await examButton("explain").filter({hasText:chosen.label}).tap();
  assert.equal((await saved()).narrativeProgress.semesterPotionExam.explanations.length,i+1);
  await page.locator("#dialogClose").tap();
 }
 await meet();await examButton("submit").tap();const first=await saved(),facts=narrativeFacts(first,wallet),grade=potionExamGrade(first.narrativeProgress.semesterPotionExam,facts);
 assert.deepEqual(grade,{theory:30,practice:53,total:83,attempt:1});assert.match(await page.locator("#semesterMagicExam").innerText(),/83\/100/);
 await examButton("recover").tap();const recovery=await saved();assert.equal(recovery.narrativeProgress.semesterPotionExam.attempt,2);assert.deepEqual(potionExamGrade(recovery.narrativeProgress.semesterPotionExam,narrativeFacts(recovery,wallet)),grade);
 await page.locator("#dialogClose").tap();await page.locator("#journeyButton").tap();const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const backup=JSON.parse(await readFile(await download.path(),"utf8"));assert(validatePortableJourney(backup));assert.deepEqual(backup.records[1].narrativeProgress.semesterPotionExam,recovery.narrativeProgress.semesterPotionExam);assert.deepEqual(backup.records[1].lessonProgress,lessons);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("POTION_S1_REAL_TEACHER_30_WORLD_ACTIONS_EXPLANATIONS_83_RECOVERY_EXPORT_PASS",JSON.stringify({grade,moves:moves.length,checkpoint:true}));
}finally{await writeFile(out+"/report.json",JSON.stringify({samples,moves,errors,external,inputDiagnostics},null,2));await browser.close();}
