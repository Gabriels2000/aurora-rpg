// Browser-level proof: starts with legitimate circulation permission at the
// existing Sala de Defesa, then uses visible world and lesson controls only.
import assert from "node:assert/strict";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicPlan} from "./src/academic-sectors.js";
import {DEFENSE_ACTORS,DEFENSE_PATTERNS,DEFENSE_SECTOR,defensePracticeLayout,DEFENSE_LESSON_ID} from "./src/defense-practice.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {traceSample} from "./test-lesson-gesture-actions.mjs";
import {drawGesture,tapLessonAction} from "./lesson-test-actions.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199";
const out=process.env.AURORA_CAPTURE_DIR||"/workspace/shared/aurora-lote8-retomada/defesa/evidence";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let access=emptyAcademicAccess();
for(const [sectorId,actorId] of [["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-4","academic-info-sala_de_magia_i"]]){
 const grant=grantAcademicAccess(access,{...base,prepared:true},{sectorId,actorId});assert(grant.changed);access=grant.progress;
}
const story={...base,academicAccess:access},layout=defensePracticeLayout(academicPlan(DEFENSE_SECTOR,academicStateFromSave(story,wallet)));assert(layout);
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true});
const p=await context.newPage(),errors=[],external=[],moves=[],evidence=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
await p.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"academic-floor-3",x:-12.15,z:-8.6}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet});
async function ready(){await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-floor-3"&&d.getDefensePracticeStatus()&&a?.protagonistLoaded&&!a.fatal&&d.frameCount>5&&!d.paused&&!document.getElementById("sceneTransition").classList.contains("is-active")},undefined,{timeout:90000});await waitMovementReady(p);}
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,room:d.room,actor:d.getNearbyActor()};});
const saved=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
const apparatus=()=>p.evaluate(()=>window.__auroraDebug.getDefensePracticeStatus());
async function touchWalk(x,z,tolerance=.32){await waitMovementReady(p);let prior=await read(),best=Infinity,stalled=0,frames=0,start=prior;const cdp=await context.newCDPSession(p),r=await p.locator("#touch").boundingBox();assert(r&&r.width>0);const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38,send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});await send("touchStart",[{x:cx,y:cy,id:1}]);const began=Date.now();
 try{while(Date.now()-began<110000){const q=await read(),dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<=tolerance){moves.push({start,to:q,target:[x,z],frames});console.log("WALK",JSON.stringify({x,z,frames,actor:q.actor}));return q;}if(d<best-.02){best=d;stalled=0;}else if(++stalled>80)throw Error("route stalled "+JSON.stringify({q,x,z,d}));const f=(dx*q.fx+dz*q.fz)/d,side=(dx*q.fz-dz*q.fx)/d,amp=Math.min(.96,Math.max(.34,d*.90+.20));await send("touchMove",[{x:cx+side*R*amp,y:cy-f*R*amp,id:1}]);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,q.frame,{timeout:15000,polling:30});const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.15,"no teleport");prior=next;frames++;}throw Error("route timeout");}finally{await send("touchEnd",[]);await cdp.detach();}}

async function center(){const q=await read();if(Math.abs(q.x+12.15)>.4)await touchWalk(-12.15,q.z);await touchWalk(-12.15,-8.6);}
async function reach(id){
 const a=layout.actors.find(a=>a.id===id);assert(a);
 await center();if(id===DEFENSE_ACTORS.neutral){await touchWalk(-12.15,a.z);await touchWalk(a.x,a.z);}
 else if(id===DEFENSE_ACTORS.demo)await touchWalk(a.x,a.z);
 else{await touchWalk(a.x,-8.6);await touchWalk(a.x,a.z);}
 await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});
}
const interact=()=>p.locator("#touchInteract").tap(),close=()=>p.locator("#dialogClose").tap();
async function recordStep(step){await p.waitForFunction(n=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))?.lessonProgress?.defensePractice?.step===n,step);}
async function trace(pattern,wrong=false){
 const modal=p.locator("#defensePracticeDialog[open]");await modal.waitFor({state:"visible"});const svg=modal.locator(".gesture-board");
 await drawGesture(p,svg,wrong?traceSample(pattern).reverse():traceSample(pattern));const submit=modal.locator(".gesture-controls button[data-lesson-action]");assert(await submit.isEnabled());
 if(!wrong){await p.screenshot({path:out+"/"+pattern.id+"-traçado.png"});evidence.push({name:pattern.id+"-traçado",status:await apparatus()});}
 await submit.tap();
}
async function nativeShot(name){
 await p.setViewportSize({width:1920,height:1080});const mode=await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus().mode);
 if(mode!=="near"){await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>{const c=window.__auroraDebug.getCameraModeStatus();return c.mode==="near"&&!c.transition;},undefined,{timeout:25000});}
 await premiumCapture(p,name);evidence.push({name,status:await apparatus(),position:await read()});
 await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="classic",undefined,{timeout:25000});await p.setViewportSize({width:844,height:390});
}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-info-sala_de_defesa");
 await interact();await p.locator("#lessonDialog[open]").waitFor({state:"visible",timeout:20000});
 for(let n=0;n<3;n++)await tapLessonAction(p,"continue");
 assert.equal((await saved()).lessonProgress.records[DEFENSE_LESSON_ID].stage,3);
 await tapLessonAction(p,"safe");assert.equal((await saved()).lessonProgress.records[DEFENSE_LESSON_ID].stage,3);assert((await p.locator("#lessonFeedback").innerText()).includes("prática física"));
 await p.locator("[data-lesson-action='defense-go-world']").tap();await waitMovementReady(p);
 await reach(DEFENSE_ACTORS.demo);await interact();await recordStep(1);await close();assert((await apparatus()).demoVisible);
 await reach(DEFENSE_ACTORS.cue);await interact();await recordStep(2);await close();
 await reach(DEFENSE_ACTORS.ward);await interact();await trace(DEFENSE_PATTERNS.ward,true);
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.defensePractice.mistakes===1);
 assert.equal((await saved()).lessonProgress.defensePractice.step,2);assert(!(await apparatus()).wardProtected);
 await trace(DEFENSE_PATTERNS.ward);await recordStep(3);await p.locator("#dialogClose").tap();assert((await apparatus()).wardProtected);
 await nativeShot("01-guarda-didática-contida");
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert((await apparatus()).wardProtected);assert.equal((await saved()).lessonProgress.defensePractice.step,3);
 await reach(DEFENSE_ACTORS.neutral);await interact();assert.equal((await saved()).lessonProgress.defensePractice.step,3);await close();assert((await apparatus()).neutralUnchanged);
 await reach(DEFENSE_ACTORS.nextCue);await interact();await recordStep(4);await close();
 await reach(DEFENSE_ACTORS.counter);await interact();await trace(DEFENSE_PATTERNS.counter);await recordStep(5);await close();assert((await apparatus()).counterDissipated);
 await nativeShot("02-dissipação-didática-estável");
 await reach(DEFENSE_ACTORS.demo);await interact();await recordStep(6);await close();assert.equal((await saved()).lessonProgress.records[DEFENSE_LESSON_ID].stage,3);
 await center();await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-info-sala_de_defesa");await interact();await p.locator("#lessonDialog[open]").waitFor({state:"visible"});
 for(const id of ["safe","stabilize","continue","continue","observe"])await tapLessonAction(p,id);
 const complete=(await saved()).lessonProgress;assert.equal(complete.records[DEFENSE_LESSON_ID].stage,8);assert.equal(complete.defensePractice.step,6);
 await p.locator("#lessonDialog header button").tap();await p.locator("#journeyButton").tap();
 const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const portable=JSON.parse(await readFile(await download.path()));assert.deepEqual(portable.records[1].lessonProgress,complete);
 await p.locator("#journey form button").tap();await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await apparatus()).step,6);assert((await apparatus()).wardProtected&&(await apparatus()).counterDissipated);
 const perf=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(perf.drawCalls<=150&&perf.estimatedSceneResourceMiB<=105&&perf.activeLights<=3);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("DEFENSE_REAL_TOUCH_ROOM_GESTURE_RETRY_TARGET_RESPONSE_LESSON_MASTERY_EXPORT_PASS",JSON.stringify({moves:moves.length,draws:perf.drawCalls,mib:perf.estimatedSceneResourceMiB,lights:perf.activeLights}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,evidence,errors,external},null,2));await context.close();await browser.close();}
