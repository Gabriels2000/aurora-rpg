// Focused final-art regression: load a legitimate prepared checkpoint
// produced by the same action engine, then use the actual laboratory actor.
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicPlan,academicBlocked} from "./src/academic-sectors.js";
import {applyLessonAction,emptyLessonProgress} from "./src/lesson-engine.js";
import {POTION_ACTORS,potionLabLayout,applyPotionLabAction} from "./src/potion-lab.js";
import {validatePortableJourney} from "./src/journey.js";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4199",out=process.env.AURORA_CAPTURE_DIR||"/workspace/shared/aurora-potion-practice/final-art";
process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"garden",actorId:"greenhouse-1"});assert(grant.changed);
const academic=academicStateFromSave({...base,academicAccess:grant.progress},wallet),plan=academicPlan("academic-floor-5",academic),layout=potionLabLayout(plan),pot=layout.actors.find(a=>a.id===POTION_ACTORS.pot);
let progress=emptyLessonProgress();for(let i=0;i<3;i++){const r=applyLessonAction(progress,"y1_pocoes_01",{type:"continue"});assert(r.changed&&r.ok);progress=r.progress;}
function fixture(n){let p=structuredClone(progress);for(const id of [POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.b].slice(0,n)){const position=layout.actors.find(a=>a.id===id),r=applyPotionLabAction(p,{registered:true,events:grant.progress.events,actorId:id,room:plan.id,position,layout,isBlocked:(x,z)=>academicBlocked(plan.id,x,z,plan)});assert(r.changed&&r.ok);p=r.progress;}const story={...base,academicAccess:grant.progress,lessonProgress:p};const location={version:1,room:plan.id,x:pot.x,z:pot.z};validatePortableJourney({format:"Aurora.1",records:[location,story,wallet,{version:1,hp:100,maxHp:100},null]});return {story,location};}
const errors=[],external=[],evidence=[];
try{for(const [id,n] of [["a",2],["b",4]]){
 const {story,location}=fixture(n),ctx=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1,isMobile:true,hasTouch:true}),p=await ctx.newPage();
 try{p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
 await p.addInitScript(({story,location,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(location));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,location,wallet});
 await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-floor-5"&&d.getPotionLabStatus()?.carrying&&a?.protagonistLoaded&&!a.fatal&&d.frameCount>5&&!d.paused&&d.getNearbyActor()==="potion-lab-cauldron"},undefined,{timeout:90000});
 if(id==="a"){
  // First inspect the normal classic camera and its actual wider zoom.
  await premiumCapture(p,"00-pocoes-classico-1920x1080");
  await p.locator("#renderCanvas").focus();for(let j=0;j<2;j++)await p.keyboard.press("-");
  await premiumCapture(p,"00b-pocoes-classico-amplo-1920x1080");
  await p.keyboard.press("Home");
 }
 await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>{const c=window.__auroraDebug.getCameraModeStatus();return c.mode==="near"&&!c.transition},undefined,{timeout:20000});
 // Actual camera control to expose the right shoulder and cauldron rather than
 // using architecture-inspector camera or rewriting the player transform.
 await p.mouse.move(1250,350);await p.mouse.down();await p.mouse.move(1400,270,{steps:10});await p.mouse.up();await p.waitForTimeout(350);
 if(id==="a")await premiumCapture(p,"01-pocoes-teto-e-bancada");
 await p.evaluate(id=>{const d=window.__auroraDebug,scene=d.scene,e=scene.getEngine(),frames=[];window.__potionTrace=frames;window.__heldPour=null;
  const listener=scene.onAfterRenderObservable.add(()=>{const s=d.getPotionLabStatus();if(s?.pouring===id){frames.push({t:performance.now(),state:s,position:d.player.position.asArray()});if(s.poseActive&&s.stream&&s.bubbles){scene.onAfterRenderObservable.remove(listener);window.__heldPour={loops:[...e.activeRenderLoops],state:s,frame:d.frameCount};e.stopRenderLoop();}}});
 },id);
 await p.locator("#touchInteract").tap();
 try{await p.waitForFunction(()=>window.__heldPour?.state?.stream,undefined,{timeout:12000})}catch(err){console.log("POSE_TRACE",JSON.stringify(await p.evaluate(()=>window.__potionTrace)));throw err;}
 const held=await p.evaluate(()=>{const {loops,...data}=window.__heldPour;return data});
 const grip=held.state.gripPoint,vial=held.state.vessels[id].position;assert(held.state.poseActive&&held.state.stream&&held.state.bubbles);assert(Math.abs(Math.hypot(...vial.map((v,i)=>v-grip[i]))-.12)<.025);assert.equal(held.state.step,n+1);
 await premiumCapture(p,id+"-02-despejo-real-na-mao");
 const activePerf=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(activePerf.activeLights<=3&&activePerf.drawCalls<=150&&activePerf.estimatedSceneResourceMiB<=105);
 await p.evaluate(()=>{const e=window.__auroraDebug.scene.getEngine();for(const f of window.__heldPour.loops)e.runRenderLoop(f);});
 await p.waitForFunction(()=>{const s=window.__auroraDebug.getPotionLabStatus();return !s.pouring&&!s.poseActive&&!s.stream},undefined,{timeout:15000});
 await p.locator("#dialogClose").tap();await premiumCapture(p,id+"-03-cor-da-mistura");
 const after=await p.evaluate(()=>({state:window.__auroraDebug.getPotionLabStatus(),story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")),position:window.__auroraDebug.player.position.asArray()}));
 assert.equal(after.state.step,n+1);assert.equal(after.story.lessonProgress.records.y1_pocoes_01.stage,3);assert.equal(after.position[0],location.x);assert.equal(after.position[2],location.z);
 evidence.push({id,held,after,activePerf});console.log("POUR_ACTUAL_GLB",id,JSON.stringify({grip,tip:held.state.mouthPoint,vial,frame:held.frame,color:after.state.liquidColor,draws:activePerf.drawCalls,mib:activePerf.estimatedSceneResourceMiB,lights:activePerf.activeLights}));
 }finally{await ctx.close()}
}
assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("POTION_REAL_GLB_WRIST_GRIP_STREAM_NO_LEVITATION_ENVELOPE_BROWSER_PASS");
}finally{await writeFile(out+"/metrics.json",JSON.stringify({evidence,errors,external},null,2));await browser.close();}
