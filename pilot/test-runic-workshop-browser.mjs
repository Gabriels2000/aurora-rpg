import {runicFinalCheckpoint} from "./test-runic-final-fixture.mjs";
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {RUNIC_WORKSHOP_IDS,RUNIC_WORKSHOP,runicWorkshopView} from "./src/runic-workshop.js";
import {runicWorkshopFixture as f,runicTraceSample} from "./test-runic-workshop-fixture.mjs";
import {calendarAction} from "./src/lote8-calendar.js";
import {openPresentLesson} from "./teaching-test-helpers.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction,drawGesture} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4193",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-runic-workshop";
await mkdir(out,{recursive:true});const number=Number(process.env.AURORA_RUNIC_LESSON_NUMBER||12),lesson=RUNIC_WORKSHOP_IDS[number-12];assert(lesson);
let progress=emptyLessonProgress();
for(const l of LESSONS.filter(l=>l.subjectId==="caligrafia_runica"&&Number(l.id.split("_").at(-1))<number))
 for(const s of l.stages)for(const id of s.type==="dialogue"?["continue"]:s.type==="choice"?[s.correct]:s.order){const r=fixtureAction(progress,l.id,{type:s.type==="dialogue"?"continue":"select",id});assert(r.ok,r.message);progress=r.progress;}
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};let story={...base,academicAccess:f.access,lessonProgress:progress};
if(number>=21)story=runicFinalCheckpoint(progress,f).story;
if(number>=15)while(story.actionDay<114){const period=story.actionBlockIndex,r=calendarAction(story,wallet,{type:period===11?"rest":"next-period",expectedDay:story.actionDay,expectedPeriod:period,ownBed:true,room:"residence-aurora",actor:"residence-rest"});assert(r.ok,r.message);story={...story,actionDay:r.actionDay,actionBlockIndex:r.actionBlockIndex,actionMinute:r.actionMinute,calendarProgress:r.calendarProgress};}
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[],external=[],moves=[],captures=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
await page.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",{version:1,room:"academic-floor-7",x:-12.15,z:-8.6}],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet]])localStorage.setItem(k,JSON.stringify(v));},{story,wallet});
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
try{
 console.log("STRUCTURAL_CHECKPOINT_PREVIOUS_RUNIC_LESSONS_NOT_BROWSER_COMPLETION",number-1,"internal-day",story.actionDay);
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();
 const l=LESSONS.find(l=>l.id===lesson);
 await openPresentLesson(page,lesson);for(let n=0;n<3;n++)await tap("continue");
 for(const phase of [3,4,7]){
  assert(await page.locator("[data-physical-requirement=runic-workshop]").isVisible());await page.locator("[data-lesson-action=runic-workshop-return]").tap();await waitMovementReady(page);
  await reach(f.actor);const initial=await snap();assert.equal(initial.apparatus.stage,phase);assert.equal(initial.apparatus.step,0);
  await page.setViewportSize({width:1920,height:1080});await waitMovementReady(page);await premiumCapture(page,"rune-"+number+"-"+phase+"-before");await page.setViewportSize({width:844,height:390});await waitMovementReady(page);
  let v;while((v=runicWorkshopView((await saved()).lessonProgress,lesson))){
   assert.equal(v.stage,phase);await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="runic-replica-bench",null,{timeout:15000});await waitMovementReady(page);const before=(await saved()).lessonProgress;await interact();
   const opened=await page.waitForFunction(()=>!!document.querySelector("#defensePracticeDialog[open]"),null,{timeout:3500}).then(()=>true).catch(()=>false);
   if(!opened){assert.deepEqual((await saved()).lessonProgress,before);assert.equal((await read()).actor,f.actor.id);console.log("MOBILE_ACTION_TAP_NO_DIALOG_DIAGNOSTIC",v.step);await waitMovementReady(page);await interact();}
   if(v.step===0){await trace(v.pattern,true);await page.waitForFunction(()=>document.querySelector("#defensePracticeDialog[open] .defense-feedback")?.textContent.includes("Precisão:"),null,{timeout:15000});assert.equal(runicWorkshopView((await saved()).lessonProgress,lesson).step,0);}
   await trace(v.pattern);await page.locator("#dialogClose").waitFor({state:"visible",timeout:15000});
   assert.equal((await snap()).apparatus.step,v.step+1);await close();
   if(v.step===0){await page.reload({waitUntil:"domcontentloaded"});await ready();await page.waitForFunction(n=>window.__auroraDebug.getRunicWorkshopStatus()?.step===n,1,{timeout:15000});assert.equal((await snap()).apparatus.stage,phase);}
  }
  const end=await snap();assert.equal(end.apparatus.step,end.apparatus.total);
  await page.setViewportSize({width:1920,height:1080});await waitMovementReady(page);await premiumCapture(page,"rune-"+number+"-"+phase+"-after");await page.setViewportSize({width:844,height:390});await waitMovementReady(page);
  const tele=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);captures.push({phase,apparatus:end.apparatus,tele});
  await openPresentLesson(page,lesson);await tap(l.stages[phase].correct);if(phase===4){await tap("continue");await tap("continue");}
 }
 assert.equal((await saved()).lessonProgress.records[lesson].stage,8);await page.locator("#lessonDialog header button").tap();if(await page.locator("#todayClose").isVisible())await page.locator("#todayClose").tap();await waitMovementReady(page);
 await page.locator("#journeyButton").tap();const [d]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await d.path(),"utf8"));assert(validatePortableJourney(data));assert.equal(data.records[1].lessonProgress.records[lesson].stage,8);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("RUNIC_WORKSHOP_REAL_TEACHER_TOUCH_SLATE_RELOAD_EXPORT_PASS",JSON.stringify({lesson,moves:moves.length,captures}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,captures,errors,external},null,2));await context.close();await browser.close();}
