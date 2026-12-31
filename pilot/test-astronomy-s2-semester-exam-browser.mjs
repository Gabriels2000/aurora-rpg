import {revealSemesterGrade} from "./test-paged-ui-helpers.mjs";

import {teachingCheckpoint,walkToTeacher} from "./teaching-test-helpers.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {ASTRONOMY_S2_SPEC,ASTRONOMY_S2_CASES,astronomyS2ExamGrade} from "./src/year1-astronomy-s2-exam.js";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {ASTRONOMY_IDS,ASTRONOMY_ACTORS as A,ASTRONOMY_SECTOR} from "./src/astronomy-practice.js";
import {astronomyStory,astronomyAccess,astronomyPlan,astronomyS1Fixture} from "./test-astronomy-fixture.mjs";
import {academicBlocked} from "./src/academic-sectors.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-astronomy-s2-semester-exam";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[],samples=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
let lessons=emptyLessonProgress();
for(const id of ASTRONOMY_IDS){const lesson=LESSONS.find(l=>l.id===id);for(const stage of lesson.stages)for(const id2 of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=fixtureAction(lessons,id,{type:stage.type==="dialogue"?"continue":"select",id:id2});assert(r.ok);lessons=r.progress;}}
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
let story={...astronomyStory,academicAccess:astronomyAccess,lessonProgress:lessons,narrativeProgress:await astronomyS1Fixture(lessons),actionDay:2,actionBlockIndex:0};delete story.prepared;
while(story.actionDay<212){const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const cp=teachingCheckpoint(story,wallet,LESSONS.find(l=>l.id===ASTRONOMY_S2_SPEC.scope.at(-1)));story=cp.story;
assert(validatePortableJourney({format:"Aurora.1",records:[cp.position,story,wallet,null,null]}));
console.log("STRUCTURAL_CHECKPOINT_28_PRIOR_LESSONS_S1_EXAM_CALENDAR_REPLAY_NOT_BROWSER_COMPLETION",story.actionDay,story.actionBlockIndex);
await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet,position:cp.position});
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:pos.x,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),lab:d.getAstronomyPracticeStatus(),save:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress,exam:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress?.semesterAstronomyS2Exam??null,telemetry:d.telemetry()};});
async function ready(){await p.waitForFunction(()=>window.__auroraDebug?.getAstronomyPracticeStatus?.()&&window.__auroraDebug.frameCount>5,undefined,{timeout:90000});await waitMovementReady(p);}
async function walk(x,z){const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});let best=Infinity,stalled=0;const start=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);try{while(Date.now()-start<60000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<.16)return;if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>40)throw Error("route stuck "+JSON.stringify({x,z,q}));const fw=(dx*q.fx+dz*q.fz)/dist,rt=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.92,Math.max(.24,dist*.7+.24));await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});}throw Error("route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}}
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.13);for(let i=0;i<=n;i++){const t=i/(n||1);if(academicBlocked(ASTRONOMY_SECTOR,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,astronomyPlan))return false;}return true;};
function route(a,b){
 if(clear(a,b))return [b];const cell=.4,snap=q=>({x:Math.round(q.x/cell)*cell,z:Math.round(q.z/cell)*cell}),key=q=>q.x.toFixed(2)+":"+q.z.toFixed(2),start=snap(a),queue=[start],prior=new Map([[key(start),null]]);let goal=null;
 for(let n=0;n<queue.length&&queue.length<15000;n++){const q=queue[n];if(Math.hypot(q.x-b.x,q.z-b.z)<1.4&&clear(q,b)){goal=q;break;}for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]]){const v=snap({x:q.x+dx*cell,z:q.z+dz*cell});if(!prior.has(key(v))&&v.z<-28.6&&clear(q,v)){prior.set(key(v),q);queue.push(v);}}}assert(goal,"No legitimate physical route");const path=[b];for(let q=goal;q;q=prior.get(key(q)))path.unshift(q);let q=a;const compact=[];while(path.length){let i=path.length-1;while(i>0&&!clear(q,path[i]))i--;q=path[i];compact.push(q);path.splice(0,i+1);}return compact;
}
async function interact(id){const q=await read(),a=q.lab.actors.find(x=>x.id===id);assert(a,id);for(const v of route(q,a))await walk(v.x,v.z);await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:10000});await p.locator("#touchInteract").tap();await p.locator("#dialogText").waitFor({state:"visible"});const r=await read();samples.push({id,practice:r.lab.practice,angle:r.lab.angle,telemetry:r.telemetry});assert(r.telemetry.activeLights<=3&&r.telemetry.drawCalls<=150&&r.telemetry.estimatedSceneResourceMiB<=105);await p.locator("#dialogClose").tap();return r;}
async function photo(label){await p.setViewportSize({width:1920,height:1080});process.env.AURORA_NATIVE_SHOTS="1";await premiumCapture(p,label);await p.setViewportSize({width:844,height:390});await waitMovementReady(p);}

const examButton=type=>p.locator('[data-semester-astronomy-s2-exam-action="'+type+'"]');
async function meet(){await waitMovementReady(p);await walkToTeacher(p,cp.site);await p.locator("#touchInteract").tap();assert.match(await p.locator("#dialogText").innerText(),/Isolde Ravenshade/);}
async function play(recovery=false){
 for(const [i,q] of ASTRONOMY_S2_SPEC.questions.entries()){const choice=!recovery&&i===0?q.options.find(o=>o.id!==q.correct):q.options.find(o=>o.id===q.correct);await examButton("answer").filter({hasText:choice.label}).tap();}
 await p.locator("#dialogClose").tap();
 for(const [i,c] of ASTRONOMY_S2_CASES.entries())for(const [n,id] of c.route.entries()){
  if(!recovery&&i===0&&n===0){await interact(A.east);assert.equal((await read()).exam.errors[0],1);assert.equal((await read()).exam.steps[0],0);}
  if(!recovery&&i===1&&n===1){await interact(A.west);assert.equal((await read()).exam.errors[1],1);}
  const r=await interact(id);assert.equal(r.exam.steps[i],n+1);
  if(!recovery&&i===0&&n===0){await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).exam.steps[0],1);}
  if(!recovery&&(n===0||n===2&&i<2))await photo("exam-"+c.id+"-"+(n+1));
 }
 await meet();await examButton("submit").tap();let end=await read();assert(end.exam.submitted);
 return end;
}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();const start=await read();await meet();await examButton("start").tap();
 let end=await play();assert.deepEqual(astronomyS2ExamGrade(end.exam,{...narrativeFacts(story,wallet),semesterAstronomyExam:story.narrativeProgress.semesterAstronomyExam}),{theory:30,practice:56,total:86,attempt:1});
 await examButton("recover").tap();end=await play(true);assert.deepEqual(astronomyS2ExamGrade(end.exam,{...narrativeFacts(story,wallet),semesterAstronomyExam:story.narrativeProgress.semesterAstronomyExam}),{theory:40,practice:60,total:100,attempt:2});
 assert.deepEqual(end.save,start.save);await p.locator("#dialogClose").tap();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await read()).exam,end.exam);
 await p.locator("#compass").tap();assert((await revealSemesterGrade(p,"Astronomia · 2º semestre")).includes("Astronomia · 2º semestre"));await p.locator("#bookClose").tap();

 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(data.records[1].narrativeProgress.semesterAstronomyS2Exam,end.exam);assert(validatePortableJourney(data));assert.deepEqual(data.records[1].narrativeProgress.semesterAstronomyExam,story.narrativeProgress.semesterAstronomyExam);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("ASTRONOMY_S2_REAL_TEACHER_TOUCH_32_ACTIONS_RECOVERY_RELOAD_EXPORT_PASS");
}catch(e){try{samples.push({failure:String(e),state:await read()});await p.screenshot({path:out+"/failure.png"});}catch{}throw e;}finally{await writeFile(out+"/report.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
