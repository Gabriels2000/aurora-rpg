import {calendarAction} from "./src/lote8-calendar.js";
import {narrativeFacts,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {CREATURE_S1_SPEC,CREATURE_S1_CASES,creatureExamTeacherAction,creatureExamPracticeAction,creatureS2Ready} from "./src/year1-creature-exam.js";
import {creatureLab} from "./test-creature-study-fixture.mjs";
import {openPresentLesson} from "./teaching-test-helpers.mjs";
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
const startNumber=Number(process.env.AURORA_CREATURE_START||15),endNumber=Number(process.env.AURORA_CREATURE_END||28);assert(Number.isInteger(startNumber)&&Number.isInteger(endNumber)&&startNumber>=15&&endNumber<=28&&startNumber<=endNumber);
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-creature-15-28";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[],samples=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
let legacy=emptyLessonProgress();for(const id of CREATURE_STUDY_IDS.slice(0,14)){const lesson=LESSONS.find(l=>l.id===id);for(const stage of lesson.stages)for(const id2 of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=fixtureAction(legacy,id,{type:stage.type==="dialogue"?"continue":"select",id:id2});assert(r.ok);legacy=r.progress;}}legacy={...legacy,creatureStudy:{...legacy.creatureStudy,steps:legacy.creatureStudy.steps.slice(0,14)}};
const wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};
let story={...creatureStory,academicAccess:creatureAccess,lessonProgress:legacy,narrativeProgress:emptyNarrativeProgress(),actionDay:2,actionBlockIndex:0};delete story.prepared;
while(story.actionDay<114){const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const facts=narrativeFacts(story,wallet),teacher={kind:"teacher",id:"school-citizen-faculty-morgana-whitethorn",personId:"faculty-morgana-whitethorn",label:"Morgana Whitethorn",roomId:CREATURE_S1_SPEC.teacherRoom,teaching:true,subject:"Introdução às Criaturas"};
const teacherAction=(record,type,extra={})=>creatureExamTeacherAction(record,facts,{confirmed:true,room:CREATURE_SECTOR,actor:teacher,type,...extra});
let exam=teacherAction(undefined,"start").record;
for(const q of CREATURE_S1_SPEC.questions){const r=teacherAction(exam,"answer",{question:q.id,answer:q.correct});assert(r.ok);exam=r.record;}
for(const c of CREATURE_S1_CASES)for(const [n,key] of c.route.entries()){const a=creatureLab.actors.find(a=>a.key===key),r=creatureExamPracticeAction(exam,facts,{actorId:a.id,room:CREATURE_SECTOR,position:a,layout:creatureLab,isBlocked:(x,z)=>academicBlocked(CREATURE_SECTOR,x,z,creaturePlan),type:key==="record"?"submit":"interact",answer:key==="record"?creatureStudyExpectedAnswer(c.index,n)[0]:undefined});assert(r.ok,r.message);exam=r.record;}
const submitted=teacherAction(exam,"submit");assert(submitted.ok);story={...story,narrativeProgress:{...story.narrativeProgress,semesterCreatureExam:submitted.record}};assert(creatureS2Ready(submitted.record,facts));
for(const id of CREATURE_STUDY_IDS.slice(14,startNumber-1)){const lesson=LESSONS.find(l=>l.id===id);for(const stage of lesson.stages)for(const a of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order){const r=fixtureAction(legacy,id,{type:stage.type==="dialogue"?"continue":"select",id:a});assert(r.ok,r.message);legacy=r.progress;}}
story.lessonProgress=legacy;console.log("ENGINE_GENERATED_PRIOR_LESSONS_AND_S1_CHECKPOINT_NOT_BROWSER_COMPLETION",{startNumber,endNumber});assert(validatePortableJourney({format:"Aurora.1",records:[{version:1,room:CREATURE_SECTOR,x:-12.15,z:-8.6},story,{version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]},null,null]}));
await p.addInitScript(({story,sector})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:sector,x:-12.15,z:-8.6}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]}));},{story,sector:CREATURE_SECTOR});
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,pos=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {x:pos.x,z:pos.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),lab:d.getCreatureStudyStatus(),save:s.lessonProgress,narrative:s.narrativeProgress?.historyInvestigation??null,quick:d.getQuickSpells(),telemetry:d.telemetry()};});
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
// The helper establishes an explicit legal calendar/location checkpoint
// without editing lesson progress; all teacher approach and study actions
// after it are real input in the game.
async function theory(id,final=false){
 await openPresentLesson(p,id);assert(await p.locator("[data-lesson-attendance=present]").isVisible());assert.match(await p.locator(".lesson-teacher").innerText(),/Morgana Whitethorn/);
 if(!final)await premiumCapture(p,"whitethorn-presencial-"+id);
 const l=LESSONS.find(x=>x.id===id);for(const [n,stage] of l.stages.entries()){if(final?n!==7:n===7)continue;for(const a of stage.type==="dialogue"?["continue"]:stage.type==="choice"?[stage.correct]:stage.order)await tapLessonAction(p,a);}
 if(!final){assert(await p.locator("[data-physical-requirement=creature-study]").isVisible());await tapLessonAction(p,"creature-study-return");}
 else{assert((await p.locator("#lessonBody").innerText()).includes("8/8 · Domínio"));await p.locator("#lessonDialog .lesson-close").first().tap();}
 await waitMovementReady(p);
}

try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();const start=await read();
 assert.deepEqual(start.save.creatureStudy.steps,legacy.creatureStudy.steps);for(const [i,id] of CREATURE_STUDY_IDS.entries()){if(i<startNumber-1||i>=endNumber)continue;
  await theory(id);const premature=await interact("retreat");assert.equal(premature.state.lab.practice.step,0);
  const ex=CREATURE_EXERCISES[i];
  for(const [n,key] of ex.route.entries()){
   const answers=key==="record"?["infer",creatureStudyExpectedAnswer(i,n)[0]]:[];
   const r=await interact(key,answers);assert.equal(r.state.lab.practice.step,n+1);
   if(i===startNumber-1&&n===0){await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await read()).lab.practice.steps[i],1);}
   if(n===0||n+1===ex.modelSwitchAt)await photo("creature-model-"+(i+1)+"-step-"+(n+1));
  }
  await theory(id,true);assert.equal((await read()).save.records[id].stage,8);
 }
 const end=await read();assert.deepEqual(end.save.creatureStudy.steps.slice(0,endNumber),CREATURE_EXERCISES.slice(0,endNumber).map(e=>e.route.length));assert.equal(end.save.creatureStudy.mistakes,legacy.creatureStudy.mistakes+(endNumber-startNumber+1)*2);assert.deepEqual(end.narrative,start.narrative);assert.deepEqual(end.quick.learned,start.quick.learned);
 await p.locator("#compass").tap();await p.locator('[data-grim-tab="bestiary"]').tap();assert.equal(await p.locator('[data-creature-study][data-status="registered"]').count(),endNumber);assert.equal(await p.locator('.grim-unknown-grid .grim-card').count(),5);assert.match(await p.locator('#grimPanel').innerText(),/Nenhuma espécie viva registrada/);await p.locator("#bookClose").tap();
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await download.path(),"utf8"));assert.deepEqual(data.records[1].lessonProgress.creatureStudy,end.save.creatureStudy);assert(validatePortableJourney(data));
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("CREATURE_15_28_REAL_TEACHER_TOUCH_28_MODELS_RELOAD_EXPORT_PASS");
}catch(e){try{samples.push({failure:String(e),state:await read()});await p.screenshot({path:out+"/failure.png"});}catch{}throw e;}finally{await writeFile(out+"/report.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
