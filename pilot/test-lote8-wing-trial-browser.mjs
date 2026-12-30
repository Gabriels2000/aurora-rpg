// Real mobile gameplay harness. Requires a separately started local build;
// no browser is launched by unit tests and no external server is contacted.
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {wingTrialLayout,WING_TRIAL_ACTOR} from "./src/lote8-wing-trial.js";
import {premiumCapture} from "./premium-capture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction} from "./test-lesson-gesture-actions.mjs";
import {emptyNarrativeProgress} from "./src/narrative-engine.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-wing-trial";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const records=[],errors=[],external=[];
async function open(fixture){
 const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1});const page=await context.newPage();
 page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
 await page.addInitScript(({pos,story,wallet,vitals})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",pos],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet],["aurora-rpg-vitals-v1",vitals]])if(v!==null)localStorage.setItem(k,JSON.stringify(v));},fixture);
 await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal;},undefined,{timeout:90000});return {context,page};
}
const snapshot=page=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position;return{room:d.room,position:{x:p.x,y:p.y,z:p.z},blocked:d.getCollisionProbe(p.x,p.z).blocked,hp:window.__auroraPlayerVitals.get(),recovery:window.__auroraPlayerVitals.recoveryStatus(),wing:d.getWingTrialStatus(),book:d.getBookTrialStatus(),fx:d.getCastPresentation(),telemetry:d.telemetry(),story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")),wallet:JSON.parse(localStorage.getItem("aurora-rpg-economy-v1")),savedPosition:JSON.parse(localStorage.getItem("aurora-pilot-v1")),savedVitals:JSON.parse(localStorage.getItem("aurora-rpg-vitals-v1"))};});
async function explanation(page,room){
 try{await page.waitForFunction(room=>window.__auroraPlayerVitals?.recoveryStatus().phase==="explanation"&&window.__auroraDebug.room===room,room,{timeout:90000});}catch(error){records.push({name:"recovery-timeout-live",...await snapshot(page)});await page.screenshot({path:out+"/recovery-timeout.png"});throw error;}
 const x=await snapshot(page);assert.equal(x.hp.hp,x.hp.maxHp);assert(!x.hp.recovery&&!x.savedVitals.recovery);assert(!x.blocked);assert.equal(x.savedPosition.room,room);assert(Math.hypot(x.savedPosition.x-x.position.x,x.savedPosition.z-x.position.z)<.02);return x;
}
async function walk(context,page,x,z){
 await waitMovementReady(page);const cdp=await context.newCDPSession(page),rect=await page.locator("#touch").boundingBox();assert(rect);const cx=rect.x+rect.width/2,cy=rect.y+rect.height/2,R=Math.min(rect.width,rect.height)*.38;
 const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return{x:d.player.position.x,z:d.player.position.z,fx:f.x,fz:f.z,frame:d.frameCount};});
 await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{for(let i=0;i<250;i++){const q=await read(),dx=x-q.x,dz=z-q.z,n=Math.hypot(dx,dz);if(n<.26)return;const f=(dx*q.fx+dz*q.fz)/n,side=(dx*q.fz-dz*q.fx)/n;await send("touchMove",[{x:cx+side*R*.83,y:cy-f*R*.83,id:1}]);await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:30});}throw Error("Route to ring center timeout");}finally{await send("touchEnd",[]);await cdp.detach();}
}
async function start(context,page,layout){
 await waitMovementReady(page);await walk(context,page,layout.actor.x,layout.actor.z);await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,WING_TRIAL_ACTOR,{timeout:30000});
 await page.locator("#touchInteract").tap();await page.locator("#startWingTrial").tap();await waitMovementReady(page);await walk(context,page,layout.center.x,layout.center.z);
}
async function select(page,spell){await page.locator("#quickSpellToggle").tap();await page.locator('[data-quick-spell="'+spell+'"]').tap();}
try{
 const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
 let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const g=grantAcademicAccess(access,{...base,prepared:true},{sectorId,actorId});assert(g.changed);access=g.progress;}
 let progress=emptyLessonProgress();for(const lesson of LESSONS.filter(l=>l.subjectId==="magia").slice(0,8))for(const stage of lesson.stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="sequence"?stage.order:[stage.correct]){const r=fixtureAction(progress,lesson.id,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok);progress=r.progress;}
 const story={...base,academicAccess:access,lessonProgress:progress,narrativeProgress:{...emptyNarrativeProgress(),spellPractice:{version:1,completed:["ventus","motus"]},bookTrial:{version:1,remaining:1}}},plan=academicPlan("academic-floor-3",academicStateFromSave(story,wallet)),layout=wingTrialLayout(plan,(x,z)=>academicBlocked(plan.id,x,z,plan));assert(layout);
 const pos={version:1,room:plan.id,x:layout.actor.x,z:layout.actor.z};
 const a=await open({pos,story,wallet,vitals:{version:1,hp:7,maxHp:100}});
 try{
  await start(a.context,a.page,layout);const flight=await snapshot(a.page);records.push({name:"initial-flight",...flight});await a.page.waitForFunction(()=>window.__auroraDebug.getWingTrialStatus()?.phase==="warning",null,{timeout:30000});records.push({name:"telegraph-before-contact",...await snapshot(a.page)});await a.page.screenshot({path:out+"/00-warning.png"});const recovered=await explanation(a.page,"academic-floor-2");assert(recovered.recovery.target.kind==="infirmary");
  assert.deepEqual(recovered.story.narrativeProgress,story.narrativeProgress);records.push({name:"actual-wing-hit-zero-hp",...recovered});await a.page.screenshot({path:out+"/01-recovery.png"});
 }finally{await a.context.close();}
 const b=await open({pos,story,wallet,vitals:{version:1,hp:100,maxHp:100}});
 try{
  await start(b.context,b.page,layout);await b.page.waitForFunction(()=>window.__auroraDebug.getWingTrialStatus()?.phase==="warning",null,{timeout:30000});const beforeDodge=await snapshot(b.page);await walk(b.context,b.page,layout.center.x+1.8,layout.center.z);await b.page.waitForFunction(()=>window.__auroraDebug.getWingTrialStatus()?.hitResult==="evaded",null,{timeout:30000});const afterDodge=await snapshot(b.page);assert.equal(afterDodge.hp.hp,beforeDodge.hp.hp);records.push({name:"real-touch-dodge",...afterDodge});await b.page.screenshot({path:out+"/02-dodge.png"});await select(b.page,"lumen");await b.page.locator("#magic").tap();assert.equal((await snapshot(b.page)).story.narrativeProgress.wingTrial,undefined);await select(b.page,"motus");
  for(let i=0;i<4;i++){
   let before=await snapshot(b.page);assert.equal(before.wing.remaining,4-i);
   for(let attempt=0;attempt<6;attempt++){
    await b.page.waitForFunction(()=>["orbit","warning","recover"].includes(window.__auroraDebug.getWingTrialStatus()?.phase)&&!window.__auroraDebug.getCastPresentation()?.active,null,{timeout:30000});
    await b.page.locator("#magic").tap();const q=await snapshot(b.page);if(q.story.narrativeProgress.wingTrial?.remaining===3-i)break;
   }
   await b.page.waitForFunction(n=>window.__auroraDebug.getWingTrialStatus()?.visualRemaining===n,3-i,{timeout:30000});
   const impact=await snapshot(b.page);assert.equal(impact.story.narrativeProgress.wingTrial.remaining,3-i);assert.equal(impact.fx.variant,"motus");assert(impact.fx.target);assert(impact.telemetry.drawCalls<=150&&impact.telemetry.activeLights<=3&&impact.telemetry.estimatedSceneResourceMiB<=105);records.push({name:"motus-impact-"+(i+1),...impact});
   await b.page.screenshot({path:out+"/motus-impact-"+(i+1)+".png"});
   if(process.env.AURORA_NATIVE_SHOTS==="1"&&i===0){await b.page.setViewportSize({width:1920,height:1080});await premiumCapture(b.page,"first-hit-1920");await b.page.setViewportSize({width:844,height:390});}
   if(i===0){await b.page.reload({waitUntil:"domcontentloaded"});await b.page.waitForFunction(()=>window.__auroraDebug?.room==="academic-floor-3"&&window.__auroraDebug.getWingTrialStatus()?.remaining===3,null,{timeout:90000});assert(!((await snapshot(b.page)).wing.active));await start(b.context,b.page,layout);await select(b.page,"motus");}
  }
  const complete=await snapshot(b.page);assert.equal(complete.wing.phase,"complete");assert.equal(complete.wing.remaining,0);assert.deepEqual(complete.story.narrativeProgress.bookTrial,story.narrativeProgress.bookTrial);assert.deepEqual(complete.story.academicAccess,story.academicAccess);assert.deepEqual(complete.story.lessonProgress,story.lessonProgress);assert.deepEqual(complete.wallet,wallet);
  await b.page.reload({waitUntil:"domcontentloaded"});await b.page.waitForFunction(()=>window.__auroraDebug?.getWingTrialStatus()?.phase==="complete",null,{timeout:90000});assert.equal((await snapshot(b.page)).wing.remaining,0);
 }finally{await b.context.close();}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("WING_TRIAL_REAL_TOUCH_ORBIT_MOTUS_ENEMY_HP_RECOVERY_RELOAD_PASS");
}finally{await writeFile(out+"/metrics.json",JSON.stringify({records,errors,external},null,2));await browser.close();}
