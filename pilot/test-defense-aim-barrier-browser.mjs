// Real browser route for Defense07/08 after engine-produced Defense01–06 and Magic01–10.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {defensePracticeLayout,DEFENSE_LESSON_ID,DEFENSE_SECTOR} from "./src/defense-practice.js";
import {defenseContinuationLayout,DEFENSE_IDENTIFY,DEFENSE_STANCE,DEFENSE_PROTECTION,DEFENSE_LUMEN,DEFENSE_CLARUS,DEFENSE_AIM,DEFENSE_BARRIER} from "./src/defense-continuation.js";
import {premiumCapture} from "./premium-capture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction,drawGesture} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-defense-07-08";
await mkdir(out,{recursive:true});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,{...base,prepared:true},{sectorId,actorId});assert(r.changed);access=r.progress;}
let progress=emptyLessonProgress();for(const lessonId of [...LESSONS.filter(l=>l.subjectId==="magia").map(l=>l.id).slice(0,10),DEFENSE_LESSON_ID,DEFENSE_IDENTIFY,DEFENSE_STANCE,DEFENSE_PROTECTION,DEFENSE_LUMEN,DEFENSE_CLARUS])for(const stage of LESSONS.find(l=>l.id===lessonId).stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="sequence"?stage.order:[stage.correct]){const r=fixtureAction(progress,lessonId,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok);progress=r.progress;}
const original=structuredClone(progress.defensePractice),priorContinuation=structuredClone(progress.defenseContinuation),story={...base,academicAccess:access,lessonProgress:progress};
const plan=academicPlan(DEFENSE_SECTOR,academicStateFromSave(story,wallet)),layout=defenseContinuationLayout(defensePracticeLayout(plan),(x,z)=>academicBlocked(plan.id,x,z,plan));assert(layout);
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true,deviceScaleFactor:1}),page=await context.newPage(),errors=[],external=[],moves=[],captures=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
await page.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",{version:1,room:"academic-floor-3",x:-12.15,z:-8.6}],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet],["aurora-rpg-vitals-v1",{version:1,hp:100,maxHp:100}]])localStorage.setItem(k,JSON.stringify(v));},{story,wallet});
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const snap=()=>page.evaluate(()=>({apparatus:window.__auroraDebug.getDefensePracticeStatus(),hp:window.__auroraPlayerVitals.get(),position:window.__auroraDebug.player.position.asArray()}));
async function ready(){await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room==="academic-floor-3"&&d.getDefensePracticeStatus();},undefined,{timeout:90000});await waitMovementReady(page);}
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return{x:d.player.position.x,z:d.player.position.z,fx:f.x,fz:f.z,frame:d.frameCount,yaw:d.player.rotation.y,actor:d.getNearbyActor()};});
async function walk(x,z,tol=.23){
 await waitMovementReady(page);const cdp=await context.newCDPSession(page),box=await page.locator("#touch").boundingBox();assert(box);const cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38,send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
 await send("touchStart",[{x:cx,y:cy,id:1}]);let prior=await read(),start=prior,best=Infinity,stalled=0;
 try{for(let i=0;i<310;i++){const q=await read(),dx=x-q.x,dz=z-q.z,n=Math.hypot(dx,dz);if(n<=tol){moves.push({start,to:q,target:[x,z]});return;}if(n<best-.02){best=n;stalled=0;}else if(++stalled>90)throw Error("Route stalled "+JSON.stringify({q,x,z}));const f=(dx*q.fx+dz*q.fz)/n,side=(dx*q.fz-dz*q.fx)/n,amp=Math.min(.95,Math.max(.35,n*.9+.2));await send("touchMove",[{x:cx+side*R*amp,y:cy-f*R*amp,id:1}]);await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:30});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<=.28*Math.max(1,next.frame-prior.frame)+.08);prior=next;}throw Error("Route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}
}
async function center(){const q=await read();if(Math.abs(q.z+8.6)>.25)await walk(q.x,-8.6);if(Math.abs(q.x+12.15)>.25)await walk(-12.15,-8.6);}
async function reach(actor){await center();if(Math.abs(actor.x+12.15)>.25)await walk(actor.x,-8.6);await walk(actor.x,actor.z);await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor.id,{timeout:30000});}
const interact=()=>page.locator("#touchInteract").tap(),close=()=>page.locator("#dialogClose").tap(),tap=id=>tapLessonAction(page,id);
async function openNext(id){await center();await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-info-sala_de_defesa",undefined,{timeout:30000});await interact();await page.locator("#lessonDialog[open]").waitFor({state:"visible"});}
async function theory(id){await openNext(id);for(let i=0;i<3;i++)await tap("continue");const l=LESSONS.find(x=>x.id===id);
 await tap(l.stages[3].correct);assert.equal((await saved()).lessonProgress.records[id].stage,3);await page.locator("[data-lesson-action='defense-continuation-go-world']").tap();await waitMovementReady(page);}
async function finish(id){await openNext(id);const l=LESSONS.find(x=>x.id===id);for(let i=3;i<8;i++)await tap(l.stages[i].type==="dialogue"?"continue":l.stages[i].correct);assert.equal((await saved()).lessonProgress.records[id].stage,8);
 await page.locator("#lessonDialog header button").tap();await waitMovementReady(page);}
const use=async spell=>{await page.locator("#quickSpellToggle").tap();await page.locator('[data-quick-spell="'+spell+'"]').tap();await page.locator("#magic").tap();};
const fx=()=>page.evaluate(()=>window.__auroraDebug.getCastPresentation());
async function align(actor,toward){
 await reach(actor);
 // The avatar turns from actual joystick displacement, not a debug rotation.
 await walk(actor.x,actor.z+(toward?1.12:-1.05));await walk(actor.x,actor.z,.18);
 await page.waitForFunction(({target,toward})=>{const d=window.__auroraDebug,p=d.player.position,yaw=d.player.rotation.y,x=target.x-p.x,z=target.z-p.z,distance=Math.hypot(x,z),dot=(Math.sin(yaw)*x+Math.cos(yaw)*z)/distance;return toward?dot>=Math.cos(Math.PI/6):dot<.5;},{target:actor.target,toward},{timeout:15000});
 await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor.id,{timeout:15000});
}
async function trace(pattern,wrong=false){
 const modal=page.locator("#defensePracticeDialog[open]");await modal.waitFor({state:"visible"});const svg=modal.locator(".gesture-board");
 await drawGesture(page,svg,wrong?traceSample(pattern).reverse():traceSample(pattern));const submit=modal.locator(".gesture-controls button[data-lesson-action]");assert(await submit.isEnabled());await submit.tap();
}
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await theory(DEFENSE_AIM);
 for(const [i,actor] of layout.aim.entries()){
  await reach(actor);
  if(actor.spell){
   if(i===0){await align(actor,false);await use(actor.spell);assert.match(await page.locator("#dialogText").innerText(),/Volte o corpo/);assert.equal((await saved()).lessonProgress.defenseContinuation.aim??0,0);await close();}
   await align(actor,true);await use(actor.spell==="lumen"?"clarus":"lumen");assert.equal((await saved()).lessonProgress.defenseContinuation.aim??0,i);await close();
   if(process.env.AURORA_NATIVE_SHOTS==="1"){await page.setViewportSize({width:1920,height:1080});await premiumCapture(page,actor.id+"-before");}
   await use(actor.spell);await page.waitForFunction(i=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defenseContinuation.aim===i,i+1);
   await page.waitForFunction(({spell,t})=>{const d=window.__auroraDebug,f=d.getCastPresentation();return f?.active&&f.variant===spell&&f.target&&Math.hypot(f.target.x-t.x,f.target.y-t.y,f.target.z-t.z)<.01&&!d.getDefensePracticeStatus().inscriptionPending;},{spell:actor.spell,t:actor.target},{timeout:15000});
   assert.equal((await snap()).apparatus.inscriptionColors[actor.fixture==="demo"?"a":"b"],actor.spell==="lumen"?"#ffe89e":"#a9efff");
   if(process.env.AURORA_NATIVE_SHOTS==="1"){await premiumCapture(page,actor.id+"-impact");await page.setViewportSize({width:844,height:390});}
   captures.push({name:actor.id,...await snap(),fx:await fx()});await close();await page.waitForFunction(()=>!window.__auroraDebug.getCastPresentation()?.active,null,{timeout:15000});
  }else{await use("lumen");assert.equal((await saved()).lessonProgress.defenseContinuation.aim,i);await close();await interact();assert.equal((await saved()).lessonProgress.defenseContinuation.aim,i+1);await close();}
 }
 await finish(DEFENSE_AIM);await theory(DEFENSE_BARRIER);
 for(const [i,actor] of layout.barriers.entries()){
  await reach(actor);await interact();
  if(actor.pattern){if(i===0){await trace(actor.pattern,true);await page.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defenseContinuation.mistakes===1);assert.equal((await saved()).lessonProgress.defenseContinuation.barrier??0,0);}
   await trace(actor.pattern);await page.waitForFunction(({fixture})=>{const s=window.__auroraDebug.getDefensePracticeStatus();return s.barriers[fixture].visible&&!s.barrierAnimating&&s.barriers[fixture].scale===1;},{fixture:actor.fixture},{timeout:15000});
   if(process.env.AURORA_NATIVE_SHOTS==="1"){await page.setViewportSize({width:1920,height:1080});await premiumCapture(page,actor.id+"-stable");await page.setViewportSize({width:844,height:390});}
  }
  await page.waitForFunction(i=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defenseContinuation.barrier===i,i+1);captures.push({name:actor.id,...await snap()});await close();
  if(i===1){await page.reload({waitUntil:"domcontentloaded"});await ready();const r=(await snap()).apparatus;assert(r.barriers.demo.visible&&r.barriers.ward.visible&&!r.barrierAnimating);}
 }
 await finish(DEFENSE_BARRIER);let final=await saved();assert.deepEqual(final.lessonProgress.defensePractice,original);assert.deepEqual(final.lessonProgress.defenseContinuation,{...priorContinuation,mistakes:1,aim:3,barrier:3});assert.equal((await snap()).hp.hp,100);assert.deepEqual(final.academicAccess,story.academicAccess);assert.deepEqual(await page.evaluate(()=>window.__auroraDebug.getQuickSpells().learned),["lumen","clarus"]);
 if(process.env.AURORA_DEFENSE_REVIEW==="1"){
  for(const [i,a] of layout.review.entries()){
   await reach(a);
   if(a.spell){if(i===0){await align(a,false);await use(a.spell);assert.match(await page.locator("#dialogText").innerText(),/Volte o corpo/);assert.equal((await saved()).lessonProgress.defenseContinuation.review??0,0);await close();}
    await align(a,true);await use(a.spell==="lumen"?"clarus":"lumen");assert.equal((await saved()).lessonProgress.defenseContinuation.review??0,i);await close();await use(a.spell);
    await page.waitForFunction(i=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defenseContinuation.review===i,i+1,{timeout:15000});
    await page.waitForFunction(({spell,t})=>{const d=window.__auroraDebug,f=d.getCastPresentation();return f?.active&&f.variant===spell&&f.target&&Math.hypot(f.target.x-t.x,f.target.y-t.y,f.target.z-t.z)<.01&&!d.getDefensePracticeStatus().inscriptionPending;},{spell:a.spell,t:a.target},{timeout:15000});
    if(process.env.AURORA_NATIVE_SHOTS==="1"){await page.setViewportSize({width:1920,height:1080});await premiumCapture(page,a.id+"-impact");await page.setViewportSize({width:844,height:390});}
    await close();await page.waitForFunction(()=>!window.__auroraDebug.getCastPresentation()?.active,null,{timeout:15000});
    if(i===0){await page.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await saved()).lessonProgress.defenseContinuation.review,1);}
   }else{await use("lumen");assert.equal((await saved()).lessonProgress.defenseContinuation.review,2);await close();await interact();assert.equal((await saved()).lessonProgress.defenseContinuation.review,3);await close();}
   captures.push({name:a.id,...await snap()});
  }
  const after=await saved();assert.deepEqual(after.lessonProgress.records,final.lessonProgress.records);assert.deepEqual(after.academicAccess,story.academicAccess);assert.equal((await snap()).hp.hp,100);final=after;
  await page.locator("#journeyButton").tap();const [download]=await Promise.all([page.waitForEvent("download",{timeout:30000}),page.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await download.path(),"utf8"));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].lessonProgress.defenseContinuation,final.lessonProgress.defenseContinuation);await page.locator("#journey form button").tap();
  console.log("LIGHT_REVIEW_REAL_TOUCH_TWO_CASTS_WRONG_FACING_NEUTRAL_RELOAD_PASS",JSON.stringify({moves:moves.length,review:final.lessonProgress.defenseContinuation.review}));
 }
 const tele=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.estimatedSceneResourceMiB<=105&&tele.activeLights<=3);captures.push({name:"final-telemetry",tele});assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("DEFENSE_07_08_REAL_TOUCH_AIM_WRONG_FACING_BARRIER_GUIDED_SOLO_RELOAD_NO_HP_PASS",JSON.stringify({moves:moves.length,record:final.lessonProgress.defenseContinuation}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,captures,errors,external},null,2));await context.close();await browser.close();}
