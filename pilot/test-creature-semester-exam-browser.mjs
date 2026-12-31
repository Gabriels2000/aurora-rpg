import {teachingCheckpoint,walkToTeacher} from "./teaching-test-helpers.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {emptyNarrativeProgress,narrativeFacts} from "./src/narrative-engine.js";
import {CREATURE_S1_SPEC,CREATURE_S1_CASES,creatureExamGrade} from "./src/year1-creature-exam.js";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {CREATURE_STUDY_IDS,CREATURE_EXERCISES,CREATURE_SECTOR,creatureStudyExpectedAnswer} from "./src/creature-study.js";
import {creatureStory,creatureAccess,creaturePlan} from "./test-creature-study-fixture.mjs";
import {academicBlocked} from "./src/academic-sectors.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-creature-semester-exam";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[],samples=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
let lessons=emptyLessonProgress();
for(const id of CREATURE_S1_SPEC.scope){const lesson=LESSONS.find(l=>l.id===id);for(const stage of lesson.stages)for(const id2 of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=fixtureAction(lessons,id,{type:stage.type==="dialogue"?"continue":"select",id:id2});assert(r.ok);lessons=r.progress;}}
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
let story={...creatureStory,academicAccess:creatureAccess,lessonProgress:lessons,narrativeProgress:emptyNarrativeProgress(),actionDay:2,actionBlockIndex:0};delete story.prepared;
while(story.actionDay<100){const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const cp=teachingCheckpoint(story,wallet,LESSONS.find(l=>l.id===CREATURE_S1_SPEC.scope.at(-1)));story=cp.story;
assert(validatePortableJourney({format:"Aurora.1",records:[cp.position,story,wallet,null,null]}));
console.log("STRUCTURAL_CHECKPOINT_14_PRIOR_LESSONS_CALENDAR_REPLAY_NOT_BROWSER_COMPLETION",story.actionDay,story.actionBlockIndex);
await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet,position:cp.position});
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {x:pos.x,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),lab:d.getCreatureStudyStatus(),save:s.lessonProgress,exam:s.narrativeProgress?.semesterCreatureExam??null,narrative:s.narrativeProgress?.historyInvestigation??null,quick:d.getQuickSpells(),telemetry:d.telemetry()};});
async function ready(){await p.waitForFunction(()=>window.__auroraDebug?.getCreatureStudyStatus?.()&&window.__auroraDebug.frameCount>5,undefined,{timeout:90000});await waitMovementReady(p);}
async function walk(x,z){const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});let best=Infinity,stalled=0;const start=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);try{while(Date.now()-start<60000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<.14)return;if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>45)throw Error("route stuck "+JSON.stringify({x,z,q}));const fw=(dx*q.fx+dz*q.fz)/dist,rt=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.90,Math.max(.24,dist*.7+.24));await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});}throw Error("route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}}
const clear=(a,b)=>{const n=Math.ceil(Math.hypot(b.x-a.x,b.z-a.z)/.13);for(let i=0;i<=n;i++){const t=i/(n||1);if(academicBlocked(CREATURE_SECTOR,a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,creaturePlan))return false;}return true;};
function route(a,b){
 if(clear(a,b))return [b];const cell=.4,snap=q=>({x:Math.round(q.x/cell)*cell,z:Math.round(q.z/cell)*cell}),key=q=>q.x.toFixed(2)+":"+q.z.toFixed(2),start=snap(a),queue=[start],prior=new Map([[key(start),null]]);let goal=null;
 for(let n=0;n<queue.length&&queue.length<10000;n++){const q=queue[n];if(Math.hypot(q.x-b.x,q.z-b.z)<1.4&&clear(q,b)){goal=q;break;}for(const [dx,dz] of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[1,-1],[-1,-1],[-1,1]]){const v=snap({x:q.x+dx*cell,z:q.z+dz*cell});if(!prior.has(key(v))&&v.x>-20.1&&v.x<-4.2&&v.z>-14.9&&v.z<-2.4&&clear(q,v)){prior.set(key(v),q);queue.push(v);}}}assert(goal,"No legitimate route");const path=[b];for(let q=goal;q;q=prior.get(key(q)))path.unshift(q);let q=a;const compact=[];while(path.length){let i=path.length-1;while(i>0&&!clear(q,path[i]))i--;q=path[i];compact.push(q);path.splice(0,i+1);}return compact;
}
async function approach(i){const q=await read(),a=q.lab.actors[i];for(const v of route(q,a))await walk(v.x,v.z);await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,a.id,{timeout:15000});}
const sample=async(label)=>{const q=await read();samples.push({label,practice:q.lab.practice,telemetry:q.telemetry});assert(q.telemetry.activeLights<=3&&q.telemetry.drawCalls<=150&&q.telemetry.estimatedSceneResourceMiB<=105);return q;};
async function interact(key,answers=[]){const q=await read(),i=q.lab.actors.findIndex(a=>a.key===key);assert(i>=0);await approach(i);await p.locator("#touchInteract").tap();await p.locator("#dialogText").waitFor({state:"visible"});const msg=await p.locator("#dialogText").innerText();await sample("marca-"+key);for(const answer of answers){const choice=p.locator("[data-creature-study-answer='"+answer+"']");assert(await choice.isVisible());await choice.tap();await sample("ficha:"+answer);}await p.locator("#dialogClose").tap();return {state:await read(),msg};}
async function photo(label){await p.setViewportSize({width:1920,height:1080});await p.waitForTimeout(250);await premiumCapture(p,label+"-classic");await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="near"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});await p.keyboard.press("-");await p.keyboard.press("-");const c=await p.locator("#renderCanvas").boundingBox();await p.mouse.move(c.x+c.width*.50,c.y+c.height*.43);await p.mouse.down();await p.mouse.move(c.x+c.width*.50+100,c.y+c.height*.43-85,{steps:8});await p.mouse.up();await p.waitForTimeout(350);await premiumCapture(p,label);await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="classic",undefined,{timeout:20000});await p.setViewportSize({width:844,height:390});await p.waitForTimeout(200);}
const examButton=type=>p.locator('[data-semester-creature-exam-action="'+type+'"]');
async function meet(){await waitMovementReady(p);await walkToTeacher(p,cp.site);await p.locator("#touchInteract").tap();assert.match(await p.locator("#dialogText").innerText(),/Morgana Whitethorn/);}
async function play(recovery=false){
 for(const [i,q] of CREATURE_S1_SPEC.questions.entries()){const choice=!recovery&&i===0?q.options.find(o=>o.id!==q.correct):q.options.find(o=>o.id===q.correct);await examButton("answer").filter({hasText:choice.label}).tap();}
 await p.locator("#dialogClose").tap();
 for(const [i,c] of CREATURE_S1_CASES.entries())for(const [n,key] of c.route.entries()){
  if(!recovery&&i===0&&n===0){await interact("retreat");assert.equal((await read()).exam.errors[0],1);assert.equal((await read()).exam.steps[0],0);}
  const answers=key==="record"?[...(!recovery&&i===1&&n===1?["infer"]:[]),creatureStudyExpectedAnswer(c.index,n)[0]]:[];
  const r=await interact(key,answers);assert.equal(r.state.exam.steps[i],n+1);
  if(!recovery&&i===0&&n===0){await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).exam.steps[0],1);}
  if(!recovery&&n===0)await photo("exam-"+c.id);
 }
 await meet();await examButton("submit").tap();let end=await read();assert(end.exam.submitted);
 return end;
}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();const start=await read();await meet();await examButton("start").tap();
 let end=await play();assert.deepEqual(creatureExamGrade(end.exam,narrativeFacts(story,wallet)),{theory:30,practice:56,total:86,attempt:1});
 await examButton("recover").tap();end=await play(true);assert.deepEqual(creatureExamGrade(end.exam,narrativeFacts(story,wallet)),{theory:40,practice:60,total:100,attempt:2});
 assert.deepEqual(end.save,start.save);assert.deepEqual(end.quick.learned,start.quick.learned);await p.locator("#dialogClose").tap();
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(data.records[1].narrativeProgress.semesterCreatureExam,end.exam);assert(validatePortableJourney(data));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("CREATURE_S1_REAL_TEACHER_TOUCH_34_ACTIONS_RECOVERY_RELOAD_EXPORT_PASS");
}catch(e){try{samples.push({failure:String(e),state:await read()});await p.screenshot({path:out+"/failure.png"});}catch{}throw e;}finally{await writeFile(out+"/report.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
