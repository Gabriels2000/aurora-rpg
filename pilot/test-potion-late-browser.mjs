import {POTION_LATE_IDS} from "./src/potion-late-lessons.js";
import {verifiedPotionS1Story} from "./test-potion-semester-exam.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {schoolClock} from "./src/school-population.js";
import {openPresentLesson} from "./teaching-test-helpers.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import assert from "node:assert/strict";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {grantAcademicAccess,emptyAcademicAccess} from "./src/academic-access.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {POTION_PHYSICAL_IDS,POTION_MORE_PRACTICE,POTION_RECIPE_ID,POTION_RATIO_ID,POTION_S2_IDS,POTION_REACTION_ID,POTION_RHYTHM_ID,POTION_FOCUS_ID,POTION_INK_ID,POTION_ACTORS,POTION_INFUSION_ID,POTION_GLOW_ID,POTION_MIX_ID,POTION_TIME_ID,POTION_SOLAR_ID,POTION_ORDER_ID,POTION_LAVENDER_ID,POTION_IDENTIFY_ID,POTION_MEASURES_ID,POTION_LESSON_ID} from "./src/potion-lab.js";
import {LESSONS,applyLessonAction,lessonRecord} from "./src/lesson-engine.js";
import {verifiedPotionCheckpoint,completePotionLabFixture} from "./test-potion-lab-fixture.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199";
const out=process.env.AURORA_CAPTURE_DIR||"/workspace/shared/aurora-potion-s2-first/browser";
process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"garden",actorId:"greenhouse-1"});assert(grant.changed);
let prior=verifiedPotionCheckpoint();
for(const id of POTION_PHYSICAL_IDS.slice(0,18)){
 const l=LESSONS.find(x=>x.id===id);
 for(const st of l.stages.slice(lessonRecord(prior,id).stage,7))for(const k of st.type==="dialogue"?["continue"]:st.type==="choice"?[st.correct]:st.order){const r=applyLessonAction(prior,id,{type:st.type==="dialogue"?"continue":"select",id:k});assert(r.ok);prior=r.progress;}
 prior=completePotionLabFixture(prior,id);
 for(const k of l.stages[7].type==="choice"?[l.stages[7].correct]:l.stages[7].order){const r=applyLessonAction(prior,id,{type:"select",id:k});assert(r.ok);prior=r.progress;}
}
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};let story={...verifiedPotionS1Story,academicAccess:grant.progress,lessonProgress:prior};
for(let guard=0;story.actionDay<114||schoolClock(story).subject!=="Poções";guard++){assert(guard<500);const period=story.actionBlockIndex, r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,room:"residence-aurora",ownBed:true,actor:"residence-rest"});assert(r.changed,r.message);const {actionDay,actionBlockIndex,actionMinute,calendarProgress}=r;story={...story,actionDay,actionBlockIndex,actionMinute,calendarProgress};}
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true});
const p=await context.newPage(),errors=[],external=[],moves=[],evidence=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
await p.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"academic-floor-5",x:-12.15,z:-8.6}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet});
async function ready(){await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-floor-5"&&d.getPotionLabStatus()?.actors.length===6&&a?.protagonistLoaded&&!a.fatal&&d.frameCount>5&&!d.paused&&!document.getElementById("sceneTransition").classList.contains("is-active")},undefined,{timeout:90000});await waitMovementReady(p)}
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,room:d.room,actor:d.getNearbyActor()};});
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const lab=()=>p.evaluate(()=>window.__auroraDebug.getPotionLabStatus());
async function touchWalk(x,z,tolerance=.32){await waitMovementReady(p);let prior=await read(),best=Infinity,stalled=0,frames=0,start=prior;const cdp=await context.newCDPSession(p),r=await p.locator("#touch").boundingBox();assert(r&&r.width>0);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38,send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});await send("touchStart",[{x:cx,y:cy,id:1}]);const began=Date.now();
 try{while(Date.now()-began<110000){const q=await read(),dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<=tolerance){moves.push({start,to:q,target:[x,z],frames});console.log("WALK",JSON.stringify({x,z,frames,actor:q.actor}));return q;}if(d<best-.02){best=d;stalled=0;}else if(++stalled>80)throw Error("route stalled "+JSON.stringify({q,x,z,d}));const f=(dx*q.fx+dz*q.fz)/d,side=(dx*q.fz-dz*q.fx)/d,amp=Math.min(.96,Math.max(.34,d*.90+.20));await send("touchMove",[{x:cx+side*R*amp,y:cy-f*R*amp,id:1}]);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.15,"no teleport");prior=next;frames++;}throw Error("route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}}
const target=id=>lab().then(s=>s.actors.find(a=>a.id===id));
async function reach(id){const a=await target(id);await touchWalk(a.x,a.z);await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});}
const interact=()=>p.locator("#touchInteract").tap();
const close=()=>p.locator("#dialogClose").tap();
async function nearCam(){if((await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus().mode))!=="near"){await p.locator('#renderCanvas').focus();await p.keyboard.press("c");await p.waitForFunction(()=>{const x=window.__auroraDebug.getCameraModeStatus();return x.mode==="near"&&!x.transition},undefined,{timeout:25000})}}
async function classic(){if((await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus().mode))!=="classic"){await p.locator('#renderCanvas').focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="classic",undefined,{timeout:25000})}}
async function shot(name){const state=await lab();await premiumCapture(p,name);evidence.push({name,state,position:await read()});console.log("CAPTURE",name,JSON.stringify({step:state.step,carrying:state.carrying,pouring:state.pouring,color:state.liquidColor}));}
async function nativeSetup(){await p.setViewportSize({width:1920,height:1080});await nearCam();
  // Rotate the normal third-person camera through actual canvas drag so the
  // shoulder, held instrument and tabletop remain visible simultaneously.
  await p.mouse.move(1250,350);await p.mouse.down();await p.mouse.move(1400,270,{steps:10});await p.mouse.up();await p.waitForTimeout(250);
 }
async function mobileSetup(){await classic();await p.setViewportSize({width:844,height:390});}
let field="infusionStep";const practiceStep=()=>saved().then(s=>s.lessonProgress.potionPractice[field]??0);
async function verifyStep(n){await p.waitForFunction(({field,n})=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.potionPractice[field]===n,{field,n},{timeout:15000});}
async function step(id,n,walk=true){
 if(walk)await reach(id);
 await waitMovementReady(p);
 for(let i=0;i<2;i++){
  await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:10000});
  await interact();try{await p.locator("#dialogClose").waitFor({state:"visible",timeout:3000});break;}catch(e){console.log("TOUCH_RETRY",id,n,JSON.stringify(await read()),await practiceStep());if(i===1)throw e;await waitMovementReady(p);}
 }
 const msg=await p.locator("#dialogClose").evaluate(el=>el.parentElement.innerText);console.log("POTION_"+field,n,id,msg);
 await verifyStep(n);await close();
}
async function wrong(id,n){
 await reach(id);await waitMovementReady(p);
 for(let i=0;i<2;i++){await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:10000});await interact();try{await p.locator("#dialogClose").waitFor({state:"visible",timeout:3000});break;}catch(e){console.log("TOUCH_RETRY_WRONG",id,n,JSON.stringify(await read()),await practiceStep());if(i===1)throw e;await waitMovementReady(p);}}
 assert.equal(await practiceStep(),n);console.log("REJEITADA",await p.locator("#dialogClose").evaluate(el=>el.parentElement.innerText));await close();
}
async function lessonOpen(id){await waitMovementReady(p);await openPresentLesson(p,id);}
async function study(id){
 await lessonOpen(id);
 const lesson=LESSONS.find(l=>l.id===id);assert((await p.locator("#lessonBody").innerText()).includes(lesson.title));
 for(const st of lesson.stages.slice(0,7))for(const action of st.type==="dialogue"?["continue"]:st.type==="choice"?[st.correct]:st.order)await tapLessonAction(p,action);
 assert.equal((await saved()).lessonProgress.records[id].stage,7);assert(await p.locator("[data-physical-requirement='potion']").isVisible());assert.equal(await p.locator("[data-lesson-action='"+lesson.stages[7].correct+"']").count(),0);
 await premiumCapture(p,"00-gate-"+field);await tapLessonAction(p,"potion-lab-return");await ready();assert.equal((await lab()).lesson,id);
}
async function assess(id){
 await lessonOpen(id);
 assert.equal(await p.locator("[data-physical-requirement='potion']").count(),0);await tapLessonAction(p,LESSONS.find(l=>l.id===id).stages[7].correct);assert.equal((await saved()).lessonProgress.records[id].stage,8);
 await p.locator("#lessonDialog header button").tap();await waitMovementReady(p);
}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 for(const id of POTION_LATE_IDS){
  const spec=POTION_MORE_PRACTICE[id];field=spec.key;await study(id);
  let samples=[];
  for(const [i,actor] of spec.actions.entries()){
   if(i===1)await wrong(actor===POTION_ACTORS.b?POTION_ACTORS.a:POTION_ACTORS.b,1);
   // Move through the known clear outer aisle before approaching each bench.
   if(i===0||actor!==spec.actions[i-1]){
    const q=await read(),a=await target(actor);
    if(Math.abs(q.z-a.z)>1.4){await touchWalk(-12.15,q.z);await touchWalk(-12.15,a.z);}
   }
   await step(actor,i+1,i===0||actor!==spec.actions[i-1]);
   const d=(await lab()).s2;assert(d);samples.push(d);
   if(i===(id===POTION_REACTION_ID?2:id===POTION_RHYTHM_ID?5:4)){await nativeSetup();await shot(id+"-surface");await mobileSetup();await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal(await practiceStep(),i+1);}
  }
  assert(samples.some(x=>x.cards>0));
  if(id.endsWith("_19"))assert(samples.some(x=>x.pattern==="gotas"));
  if(id.endsWith("_20"))assert(samples.some(x=>x.pattern==="floral_preservado"));
  if(id.endsWith("_21"))assert(samples.some(x=>x.marks===3));
  if(id.endsWith("_24"))assert(samples.some(x=>x.marks===2)&&samples.some(x=>x.marks===1));
  assert(samples.at(-1).archived&&samples.at(-1).verified);
  await touchWalk(-12.15,-6.712);await touchWalk(-12.15,-8.6);await assess(id);
  console.log("POTION_REAL",id);
 }
 const mastered=(await saved()).lessonProgress;for(const id of POTION_LATE_IDS){const spec=POTION_MORE_PRACTICE[id];assert.equal(mastered.potionPractice[spec.key],spec.actions.length);assert(lessonRecord(mastered,id).completed);}
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);assert.deepEqual(JSON.parse(await readFile(await download.path())).records[1].lessonProgress,mastered);
 await p.locator("#journey form button").tap();await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await saved()).lessonProgress,mastered);
 const perf=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(perf.drawCalls<=150&&perf.estimatedSceneResourceMiB<=105&&perf.activeLights<=3);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("POTION_19_24_REAL_TOUCH_MODEL_STATES_RELOAD_EXPORT_PASS",JSON.stringify({moves:moves.length,perf:{draws:perf.drawCalls,mib:perf.estimatedSceneResourceMiB,lights:perf.activeLights}}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,evidence,errors,external},null,2));await context.close();await browser.close();}
