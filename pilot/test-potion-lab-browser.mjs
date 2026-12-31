import {revealGrimoireText} from "./test-paged-ui-helpers.mjs";
import {tapLessonAction} from "./lesson-test-actions.mjs";
import assert from "node:assert/strict";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {grantAcademicAccess,emptyAcademicAccess} from "./src/academic-access.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {POTION_ACTORS} from "./src/potion-lab.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199";
const out=process.env.AURORA_CAPTURE_DIR||"/workspace/shared/aurora-potion-practice/evidence";
process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"garden",actorId:"greenhouse-1"});assert(grant.changed);
const story={...base,academicAccess:grant.progress},wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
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
async function holdPour(name,id){
 await nativeSetup();
 await p.evaluate((id)=>{const d=window.__auroraDebug,s=d.scene,e=s.getEngine();window.__potionHeld=null;const o=s.onAfterRenderObservable.add(()=>{const lab=d.getPotionLabStatus();if(lab?.pouring!==id||!lab.bubbles||!lab.stream||!lab.poseActive)return;s.onAfterRenderObservable.remove(o);window.__potionHeld={loops:[...e.activeRenderLoops],lab};e.stopRenderLoop();});},id);
 await interact();await p.waitForFunction(()=>window.__potionHeld?.lab?.bubbles,undefined,{timeout:15000});const held=await lab();assert(held.poseActive&&held.stream&&held.gripPoint);const vial=held.vessels[id].position;assert(Math.abs(Math.hypot(...vial.map((v,i)=>v-held.gripPoint[i]))-.12)<.025,"vial must remain attached to the real wrist throughout the pour");await shot(name);
 await p.evaluate(()=>{const e=window.__auroraDebug.scene.getEngine();for(const f of window.__potionHeld.loops)e.runRenderLoop(f);});
 await p.waitForFunction(()=>!window.__auroraDebug.getPotionLabStatus().pouring,undefined,{timeout:10000});
 await close();await mobileSetup();
}
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-info-laboratorio_de_pocoes",undefined,{timeout:15000});
 // Opening visual evidence at the actual professor's room, not a separate renderer.
 await nativeSetup();await premiumCapture(p,"00a-laboratorio-camera-normal");
 await p.mouse.move(1070,410);await p.mouse.down();await p.mouse.move(1245,555,{steps:12});await p.mouse.up();await p.waitForTimeout(450);await premiumCapture(p,"00b-laboratorio-arquitetura");
 await mobileSetup();
 // Start actual course through the professor's existing interaction.
 await interact();await p.locator("#lessonDialog[open]").waitFor({state:"visible",timeout:20000});
 for(let n=0;n<3;n++)await p.locator("#lessonDialog [data-lesson-action='continue']").tap();
 assert.equal((await saved()).lessonProgress.records.y1_pocoes_01.stage,3);
 for(let n=0;n<2;n++)for(const id of ["check","orvalina","bruma","verify"])await tapLessonAction(p,id);
 for(let n=0;n<2;n++)await tapLessonAction(p,"continue");
 assert.equal((await saved()).lessonProgress.records.y1_pocoes_01.stage,7);
 assert(await p.locator("[data-physical-requirement='potion']").isVisible());
 await premiumCapture(p,"00c-requisito-pratica-fisica");
 assert.equal(await p.locator("[data-lesson-action='resume']").count(),0);
 assert.equal((await saved()).lessonProgress.potionPractice,undefined);
 await tapLessonAction(p,"potion-lab-return");await waitMovementReady(p);
 await reach(POTION_ACTORS.card);await interact();assert.equal((await saved()).lessonProgress.potionPractice.step,1);await close();
 // Incorrect ingredient selection cannot advance; card bench is navigated around, never through the solid table.
 await touchWalk(-10.1,-6.71);await touchWalk(-10.1,-4.15);await reach(POTION_ACTORS.decoy);await interact();assert.equal((await saved()).lessonProgress.potionPractice.step,1);await close();
 await touchWalk(-10.1,-4.15);await touchWalk(-10.1,-6.71);
 await reach(POTION_ACTORS.a);await interact();assert.equal((await saved()).lessonProgress.potionPractice.step,2);await close();
 await nativeSetup();await shot("01-orvalina-frasco-recolhido");await mobileSetup();
 // Mid-exercise reload must restore the real carried instrument and saved progress.
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await lab()).carrying,"a");assert.equal((await saved()).lessonProgress.potionPractice.step,2);
 await reach(POTION_ACTORS.pot);await holdPour("02-orvalina-despejo-reacao","a");assert.equal((await saved()).lessonProgress.potionPractice.step,3);
 await reach(POTION_ACTORS.b);await interact();assert.equal((await saved()).lessonProgress.potionPractice.step,4);await close();
 await reach(POTION_ACTORS.pot);await holdPour("03-bruma-despejo-reacao-azul","b");assert.equal((await saved()).lessonProgress.potionPractice.step,5);
 await touchWalk(-14.94,-10.356);await reach(POTION_ACTORS.gauge);await waitMovementReady(p);await interact();await p.locator("#dialogClose").waitFor({state:"visible",timeout:15000});
 console.log("GAUGE_RESPONSE",await p.locator("#dialogClose").evaluate(el=>el.parentElement.innerText),JSON.stringify(await read()));
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress.potionPractice.step===6,undefined,{timeout:15000});assert.equal((await saved()).lessonProgress.potionPractice.step,6);await close();
 await nativeSetup();await shot("04-mistura-estavel-instrumento-azul");await mobileSetup();
 const complete=(await saved()).lessonProgress;assert.equal(complete.records.y1_pocoes_01.stage,7,"physical exercise cannot award the whole lesson");assert.equal(complete.potionPractice.step,6);await interact();assert.deepEqual((await saved()).lessonProgress,complete);await close();
 // Actual grimoire shows completed physical exercise without recipe grant.
 await p.locator("#compass").tap();await p.locator("[data-grim-tab='potions']").tap();assert((await revealGrimoireText(p,"Prática física verificada")).includes("Prática física verificada"));await p.locator("#bookClose").tap();
 // Export and reload through actual controls; inspect portable record.
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const bytes=await readFile(await download.path()),record=JSON.parse(bytes);assert.deepEqual(record.records[1].lessonProgress,complete);
 await p.locator("#journey form button").tap();await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await saved()).lessonProgress,complete);assert.equal((await lab()).step,6);
 // No simulated board grants mastery: return physically to the professor,
 // now the final application becomes actionable.
 await touchWalk(-12.15,-11.636);await touchWalk(-12.15,-8.6);
 await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-info-laboratorio_de_pocoes",undefined,{timeout:15000});
 await interact();await p.locator("#lessonDialog[open]").waitFor({state:"visible",timeout:20000});
 assert.equal(await p.locator("[data-physical-requirement='potion']").count(),0);
 for(const id of ["pause","report","resume"])await tapLessonAction(p,id);
 const mastered=(await saved()).lessonProgress;assert.equal(mastered.records.y1_pocoes_01.stage,8);assert.deepEqual(mastered.potionPractice,complete.potionPractice);
 await p.locator("#lessonDialog header button").tap();await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await saved()).lessonProgress,mastered);
 const perf=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(perf.drawCalls<=150&&perf.estimatedSceneResourceMiB<=105&&perf.activeLights<=3);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("POTION_REAL_TOUCH_ROUTE_SIX_STEPS_CARRY_REACTION_SAVE_EXPORT_NO_EXTRA_REWARD_PASS",JSON.stringify({moves:moves.length,perf:{draws:perf.drawCalls,mib:perf.estimatedSceneResourceMiB,lights:perf.activeLights}}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({moves,evidence,errors,external},null,2));await context.close();await browser.close();}
