import {playPracticeChallenge} from "./test-practice-challenge-actions.mjs";
// Real browser route for Defense07/08 after engine-produced Defense01–06 and Magic01–10.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {LESSONS,emptyLessonProgress} from "./src/lesson-engine.js";
import {applyLessonAction as fixtureAction,traceSample} from "./test-lesson-gesture-actions.mjs";
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {defensePracticeLayout,DEFENSE_LESSON_ID,DEFENSE_SECTOR} from "./src/defense-practice.js";
import {defenseContinuationLayout,DEFENSE_IDENTIFY,DEFENSE_STANCE,DEFENSE_PROTECTION,DEFENSE_LUMEN,DEFENSE_CLARUS,DEFENSE_AIM,DEFENSE_BARRIER,DEFENSE_INTENSITY,DEFENSE_DISSIPATIO} from "./src/defense-continuation.js";
import {premiumCapture} from "./premium-capture.mjs";
import {validatePortableJourney} from "./src/journey.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {tapLessonAction,drawGesture} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-defense-07-08";
await mkdir(out,{recursive:true});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let access=emptyAcademicAccess();for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){const r=grantAcademicAccess(access,{...base,prepared:true},{sectorId,actorId});assert(r.changed);access=r.progress;}
let progress=emptyLessonProgress();for(const lessonId of [...LESSONS.filter(l=>l.subjectId==="magia").map(l=>l.id).slice(0,10),DEFENSE_LESSON_ID,DEFENSE_IDENTIFY,DEFENSE_STANCE,DEFENSE_PROTECTION,DEFENSE_LUMEN,DEFENSE_CLARUS,DEFENSE_AIM,DEFENSE_BARRIER,DEFENSE_INTENSITY])for(const stage of LESSONS.find(l=>l.id===lessonId).stages)for(const id of stage.type==="dialogue"?["continue"]:stage.type==="sequence"?stage.order:[stage.correct]){const r=fixtureAction(progress,lessonId,{type:stage.type==="dialogue"?"continue":"select",id});assert(r.ok);progress=r.progress;}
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
 await tap(l.stages[3].correct??l.stages[3].order[0]);assert.equal((await saved()).lessonProgress.records[id].stage,3);await page.locator("[data-lesson-action='defense-continuation-go-world']").tap();await waitMovementReady(page);}
async function finish(id){await openNext(id);const l=LESSONS.find(x=>x.id===id);for(let i=3;i<8;i++)for(const t of l.stages[i].type==="dialogue"?["continue"]:l.stages[i].type==="sequence"?l.stages[i].order:[l.stages[i].correct])await tap(t);assert.equal((await saved()).lessonProgress.records[id].stage,8);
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
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();await theory(DEFENSE_DISSIPATIO);
 for(const [i,a] of layout.dissipatio.entries()){
  await reach(a);await interact();
  if(i<2){
   for(let round=0;round<2;round++){
    const symbol=round===0?"◇":"⊙";
    await page.waitForFunction(({round,symbol})=>document.querySelector("#narrativeChoices p")?.textContent.includes("Referência "+(round+1)+"/2: "+symbol),{round,symbol},{timeout:15000});
    if(round===0){const wrong=page.locator("#narrativeChoices [data-dissipatio-node]").filter({hasText:"△"}).first();await wrong.tap();await page.waitForFunction(()=>document.querySelector("#dialogText")?.textContent.includes("Marca protegida"),null,{timeout:15000});}
    for(let j=0;j<3;j++){const matching=page.locator("#narrativeChoices [data-dissipatio-node]:not([disabled])").filter({hasText:symbol}).first();await matching.tap();if(j<2)await page.waitForFunction(n=>document.querySelectorAll("#narrativeChoices [data-dissipatio-node][disabled]").length===n,j+1,{timeout:15000});}
   }
   if(i===1){await page.locator("#defensePracticeDialog[open]").waitFor({state:"visible"});await trace(a.pattern);await page.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defenseContinuation.dissipatio===2,null,{timeout:15000});
     await page.waitForFunction(()=>{const d=window.__auroraDebug.getDefensePracticeStatus().dissipatio;return d?.finished&&d.remaining===0&&d.protectedMarkers===2},null,{timeout:15000});}
   else await page.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defenseContinuation.dissipatio===1,null,{timeout:15000});
  }else await page.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defenseContinuation.dissipatio===3,null,{timeout:15000});
  captures.push({name:a.id,...await snap()});await page.locator("#dialogClose").waitFor({state:"visible"});await close();
  if(i===1){await page.reload({waitUntil:"domcontentloaded"});await ready();const state=await snap();assert(state.apparatus.dissipatio.finished&&state.apparatus.dissipatio.protectedMarkers===2);}
 }
 await finish(DEFENSE_DISSIPATIO);const final=await saved();assert.equal(final.lessonProgress.records[DEFENSE_DISSIPATIO].stage,8);assert.equal((await snap()).hp.hp,100);assert.deepEqual(final.academicAccess,story.academicAccess);
 await page.locator("#journeyButton").tap();const [d]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await d.path(),"utf8"));assert(validatePortableJourney(data));assert.equal(data.records[1].lessonProgress.defenseContinuation.dissipatio,3);
 const tele=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("DEFENSE_10_REAL_TOUCH_TWO_SELECTIONS_GESTURE_PROTECTED_MARKERS_RELOAD_EXPORT_PASS",JSON.stringify({moves:moves.length,tele}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,captures,errors,external},null,2));await context.close();await browser.close();}
