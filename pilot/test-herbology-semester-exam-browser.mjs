import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {LESSONS,emptyLessonProgress,applyLessonAction} from "./src/lesson-engine.js";
import {HERBOLOGY_S1_SPEC,HERBOLOGY_S1_DOSSIERS} from "./src/year1-herbology-exam.js";
import {HERBOLOGY_PHYSICAL_IDS,HERBOLOGY_IDS,HERBOLOGY_ACTORS as A} from "./src/herbology-practice.js";
import {herbologyStory,herbologyAccess,completeHerbologyFixture} from "./test-herbology-practice-fixture.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {validatePortableJourney} from "./src/journey.js";
import {gardenBlocked} from "./src/greenhouse-garden.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-herbology-exam";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[],samples=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
let prior=emptyLessonProgress();for(const id of HERBOLOGY_PHYSICAL_IDS.slice(0,14)){const l=LESSONS.find(x=>x.id===id);for(const [n,s] of l.stages.entries()){if(n===7)prior=completeHerbologyFixture(prior,id);for(const a of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=applyLessonAction(prior,id,{type:s.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);prior=r.progress;}}}
let story={...herbologyStory,academicAccess:herbologyAccess,lessonProgress:prior};delete story.prepared;
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
story={...story,actionDay:100,actionBlockIndex:4,actionMinute:0,calendarProgress:{version:1,originDay:2,rests:98,period:4,archivedNight:false}};
assert(validatePortableJourney({format:"Aurora.1",records:[{version:1,room:"garden",x:-15,z:-2.1},story,wallet,null,null]}));
await p.addInitScript(story=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"garden",x:-15,z:-2.1}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]}));},story);
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {x:pos.x,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),lab:d.getHerbologyPracticeStatus(),herbarium:d.getHerbariumStatus(),record:s.narrativeProgress?.semesterHerbologyExam,save:s.lessonProgress,quick:d.getQuickSpells(),telemetry:d.telemetry()};});
async function ready(){await p.waitForFunction(()=>window.__auroraDebug?.getHerbologyPracticeStatus?.()&&window.__auroraDebug.frameCount>5,undefined,{timeout:90000});await waitMovementReady(p);}
async function walk(x,z){const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});let best=Infinity,stalled=0;const start=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);try{while(Date.now()-start<90000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<.18)return;if(dist<best-.012){best=dist;stalled=0;}else if(++stalled>80)throw Error("route stuck "+JSON.stringify({x,z,q}));const fw=(dx*q.fx+dz*q.fz)/dist,rt=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.86,Math.max(.20,dist*.66+.23));await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});}throw Error("route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}}
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.09);for(let i=0;i<=n;i++){const t=i/(n||1);if(gardenBlocked(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t))return false;}return true;};
async function approach(id){const q=await read(),a=q.lab.actors.find(x=>x.id===id);assert(a,id);if(!clear(q,a)){const from=[-15,0,15].reduce((prev,v)=>Math.abs(v-q.x)<Math.abs(prev-q.x)?v:prev,-15),to=[-15,0,15].reduce((prev,v)=>Math.abs(v-a.x)<Math.abs(prev-a.x)?v:prev,-15);await walk(from,q.z);if(from!==to){await walk(from,4.5);await walk(to,4.5);}await walk(to,a.z);}await walk(a.x,a.z);await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});}
const sample=async(id)=>{const q=await read();samples.push({id,practice:q.lab.practice,telemetry:q.telemetry});assert(q.telemetry.activeLights<=3&&q.telemetry.drawCalls<=150&&q.telemetry.estimatedSceneResourceMiB<=105);return q;};
async function photo(id,label){await approach(id);await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(300);await premiumCapture(p,label+"-classic");await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="near"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});await p.keyboard.press("-");await p.keyboard.press("-");await p.waitForTimeout(300);await premiumCapture(p,label);await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="classic",undefined,{timeout:20000});await p.setViewportSize({width:844,height:390});await p.waitForTimeout(200);}
async function interact(id,answers=[]){await approach(id);await p.locator("#touchInteract").tap();await p.locator("#dialogText").waitFor({state:"visible"});await sample(id);for(const answer of answers){const choice=p.locator("[data-herbology-exam-answer='"+answer+"']");assert(await choice.isVisible());await choice.tap();await sample(id+":"+answer);}await p.locator("#dialogClose").tap();return read();}
async function teacher(){const q=await read(),target={x:-15,z:-4.67};if(!clear(q,target)){const from=[-15,0,15].reduce((prev,v)=>Math.abs(v-q.x)<Math.abs(prev-q.x)?v:prev,-15);await walk(from,q.z);if(from!==-15){await walk(from,4.5);await walk(-15,4.5);}}await walk(target.x,target.z);await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="school-citizen-faculty-lysandra-florent",null,{timeout:15000});}

async function theory(recovery=false){
 await teacher();await p.locator("#touchInteract").tap();await p.locator("[data-semester-herbology-exam-action="+(recovery?"recover":"start")+"]").tap();
 for(const [i,q] of HERBOLOGY_S1_SPEC.questions.entries()){await p.waitForFunction(t=>document.querySelector("#semesterMagicExam")?.textContent.includes(t),q.prompt);
 const answer=(!recovery&&i===2)?q.options.find(o=>o.id!==q.correct):q.options.find(o=>o.id===q.correct);await p.locator("[data-semester-herbology-exam-action=answer]").filter({hasText:answer.label}).tap();await sample("theory-"+i);}
 await p.locator("#dialogClose").tap();await waitMovementReady(p);
}
async function practical(recovery=false){
 for(const [i,d] of HERBOLOGY_S1_DOSSIERS.entries()){
 const actors=(await read()).lab.actors;assert.equal(actors.length,4);
 await interact(actors[3].id);assert.equal((await read()).record.observed,0);
 for(const idx of [2,0,1]){const q=await interact(actors[idx].id);assert(q.record.observed&(1<<idx));if(i===0&&idx===2&&!recovery){await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).record.observed,4);}}
 if(!recovery&&i===1){await p.setViewportSize({width:1920,height:1080});await premiumCapture(p,"herbology-exam-physical-models");await p.setViewportSize({width:844,height:390});await waitMovementReady(p);}
 const answer=!recovery&&i===1?d.options.find(o=>o.id!==d.correct).id:d.correct;
 const q=await interact(actors[3].id,[answer]);assert.equal(q.record.cases.length,i+1);
 }
}
async function submit(expected){await teacher();await p.locator("#touchInteract").tap();await p.locator("[data-semester-herbology-exam-action=submit]").tap();assert.match(await p.locator("#semesterMagicExam").innerText(),new RegExp(expected+"/100"));await p.setViewportSize({width:1920,height:1080});await premiumCapture(p,"herbology-exam-grade-"+expected);await p.setViewportSize({width:844,height:390});await p.locator("#dialogClose").tap();await waitMovementReady(p);}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();const start=await read();assert(!start.record);
 await theory();await practical();await submit(70);
 if(process.env.AURORA_HERBOLOGY_EXAM_RECOVERY==="1"){await theory(true);await practical(true);await submit(100);}
 const end=await sample("graded");assert(end.record.submitted);assert.deepEqual(end.save,prior);assert.deepEqual(end.herbarium.record,start.herbarium.record);assert.deepEqual(end.quick.learned,start.quick.learned);
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(data.records[1].narrativeProgress.semesterHerbologyExam,end.record);assert(validatePortableJourney(data));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("HERBOLOGY_S1_REAL_TEACHER_TOUCH_REPLICAS_RELOAD_GRADE_EXPORT_PASS");
}catch(e){errors.push(String(e.stack||e));throw e;}finally{await writeFile(out+"/report.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
