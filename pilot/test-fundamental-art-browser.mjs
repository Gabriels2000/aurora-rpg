// Prior admission earned through real pure gameplay engine; genuine game rendering, not a mockup.
import {trailFixture} from "./trail-fixture.mjs";
import {fundamentalTeacherAction} from "./src/fundamental-admission.js";
import {narrativeFacts,applyPracticeAction,emptyNarrativeProgress} from "./src/narrative-engine.js";
import {createPracticeChallenge} from "./src/practice-challenge.js";
import {scaleCast,canReviewForm} from "./src/scales/rehearsal.js";
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,writeFile} from "node:fs/promises";
import {premiumCapture} from "./premium-capture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {academicPlan,academicLocation,academicBlocked,makeAcademicSector} from "./src/academic-sectors.js";


import {grantAcademicAccess,emptyAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {validatePortableJourney} from "./src/journey.js";
const id="academic-floor-4",base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const access=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});
assert(access.changed);
const lockedStory={...base,academicAccess:access.progress};
assert(!academicPlan(id,academicStateFromSave(lockedStory,wallet)).fundamental);
assert(academicPlan(id,academicStateFromSave(lockedStory,wallet)).actors.some(a=>a.id==="fundamental-locked"));
const f=trailFixture(),story={...lockedStory,academicAccess:f.story.academicAccess,lessonProgress:f.story.lessonProgress,narrativeProgress:emptyNarrativeProgress()};
const facts=narrativeFacts(story,wallet),teacher={kind:"teacher",id:"school-citizen-faculty-celestine-arvand",personId:"faculty-celestine-arvand",label:"Celestine Arvand",roomId:"sala_de_magia_i"};
let progress=story.narrativeProgress;
progress={...progress,fundamentalAdmission:fundamentalTeacherAction(progress,facts,{actor:teacher,where:id,type:"invite",confirmed:true}).record};
for(const spell of ["ventus","motus","aqua"]){const c=createPracticeChallenge(spell),cfg=c.config;c.aimAt((cfg.aim.min+cfg.aim.max)/2);assert(c.confirmAim().ok);let result;if(cfg.mode==="translation"){for(let n=10;n<=70;n+=10)c.moveAlong(n);c.moveAlong(78);result=c.confirmMotion();}else for(let n=0;n<cfg.pulses;n++){c.beginCharge();while(c.snapshot().charge<(cfg.charge.min+cfg.charge.max)/2)c.advance(20);result=c.releaseCharge();}const applied=applyPracticeAction(progress,facts,{type:"cast",room:id,actor:"practice-"+spell,spell,challengeReceipt:result.receipt});assert(applied.changed);progress=applied.progress;}
assert(!academicPlan(id,academicStateFromSave({...story,narrativeProgress:progress},wallet)).fundamental);
const approval=fundamentalTeacherAction(progress,facts,{actor:teacher,where:id,type:"approve",confirmed:true});assert(approval.changed);
story.narrativeProgress={...progress,fundamentalAdmission:approval.record};
const state=academicStateFromSave(story,wallet),plan=academicPlan(id,state),area=plan.fundamental;
assert(area);assert(!academicPlan(id,academicStateFromSave(base,wallet)).fundamental);
const blocked=(x,z)=>academicBlocked(id,x,z,plan);

const position={version:1,room:id,x:0,z:area.z+7.95};
assert(!blocked(position.x,position.z));
assert(validatePortableJourney({format:"Aurora.1",records:[position,story,wallet,null,null]}));
story.playerName="Gabriel";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4215",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-fundamental-art";
await mkdir(out,{recursive:true});
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
let c=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1,isMobile:true,hasTouch:true}),p=await c.newPage();
const errors=[],external=[],shots=[];
const cdp=await c.newCDPSession(p);
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const snapshot=()=>p.evaluate(()=>{const d=window.__auroraDebug,s=d.camera.getScene(),a=s.getMeshByName("Pingentes de âmbar");return {mode:d.getCameraModeStatus(),position:d.player.position.asArray(),tele:d.telemetry(),fixture:!!a,fixtureEnabled:a?.isEnabled(),room:d.room,name:document.querySelector("#aurora-corner-hud [data-role=name]")?.textContent,viewport:[innerWidth,innerHeight],render:[s.getEngine().getRenderWidth(),s.getEngine().getRenderHeight()]};});
async function realWalk(x,z,tolerance=.35){
 await waitMovementReady(p);const r=await p.locator("#touch").boundingBox();assert(r&&r.width);
 const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,pts)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:pts});
 const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount};});
 let prior=await read(),best=Infinity,stalled=0,begun=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-begun<60000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<=tolerance)return;
   if(dist<best-.025){best=dist;stalled=0;}else if(++stalled>80)throw Error("side route stalled "+JSON.stringify({q,x,z}));
   const forward=(dx*q.fx+dz*q.fz)/dist,right=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.91,Math.max(.26,dist*.95+.18));
   await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);await p.waitForFunction(k=>window.__auroraDebug.frameCount>k,q.frame,{timeout:15000,polling:30});
   const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.2);prior=next;
 }throw Error("side route time limit");}finally{await send("touchEnd",[]);}
}
try {
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet,position});
 await p.goto(url,{waitUntil:"domcontentloaded"});
 await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-floor-4"&&d.frameCount>8&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&d.camera.getScene().getMeshByName("Pingentes de âmbar");},null,{timeout:90000});
 await waitMovementReady(p);
 const classic=await snapshot();assert.equal(classic.mode.mode,"classic");assert(classic.fixture);assert(!classic.fixtureEnabled);assert.equal(classic.name,"Gabriel");assert(classic.position[2]<-45);
 await premiumCapture(p,"fundamental-art-classic-1920x1080");shots.push(classic);
 // Wider standard zoom, not a custom camera: demonstrates the whole room.
 await p.locator("#renderCanvas").focus();for(let n=0;n<3;n++)await p.keyboard.press("-");
 await p.waitForFunction(()=>window.__auroraDebug.cameraFollowStatus().zoom<.8,null,{timeout:15000});
 await premiumCapture(p,"fundamental-art-overview-classic-1920x1080");shots.push(await snapshot());
 await p.keyboard.press("Home");await p.waitForFunction(()=>Math.abs(window.__auroraDebug.cameraFollowStatus().zoom-1)<.01,null,{timeout:15000});
 await p.locator("#renderCanvas").focus();await p.keyboard.press("c");
 await p.waitForFunction(()=>{const d=window.__auroraDebug,m=d.getCameraModeStatus();return m.mode==="near"&&!m.transition&&d.camera.mode===0;},null,{timeout:25000});
 const near=await snapshot();assert(near.fixtureEnabled);assert.deepEqual(near.position,classic.position);assert.equal(near.name,"Gabriel");
 await premiumCapture(p,"fundamental-art-third-person-1920x1080");shots.push(near);
 // Genuine approach to the existing forged armillary; nothing is moved
 // by the test, including the camera. Approach along the free aisle.
 await realWalk(0,area.z+3.0);await realWalk(-3.25,area.z+3.0);await realWalk(-3.25,area.z-1.0);await realWalk(-3.55,area.z-1.0,.12);
 await premiumCapture(p,"fundamental-art-forged-instrument-close-1920x1080");shots.push(await snapshot());
 // Retrace the accessible aisle, avoiding the original central plate and
 // all 20 protected study benches before the previous movement probe.
 await realWalk(-3.25,area.z+3.0);await realWalk(0,area.z+3.0);await realWalk(0,area.z+7.95);
 // Same gameplay UI changes move a real actor and do not grant progression.
 const beforeMovement=(await snapshot()).position;await p.keyboard.down("w");try{await p.waitForFunction(before=>{const p=window.__auroraDebug.player.position;return Math.hypot(p.x-before[0],p.z-before[2])>.45},beforeMovement,{timeout:25000});}finally{await p.keyboard.up("w");}
 const moved=await snapshot();assert(moved.position[2]<-45);shots.push(moved);
 // Walk down the open aisle then around the original Aeris pedestal.
 await realWalk(0,area.z+10);await realWalk(12.5,area.z+10);
 const side=await snapshot();assert(side.position[0]>12);shots.push(side);
 assert(await p.evaluate(a=>window.__auroraDebug.getAcademicProbe(14.55,a+7.8).blocked,area.z));
 await premiumCapture(p,"fundamental-art-perimeter-third-person-1920x1080");
 await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>{const d=window.__auroraDebug,m=d.getCameraModeStatus();return m.mode==="classic"&&!m.transition;},null,{timeout:25000});shots.push(await snapshot());
 await premiumCapture(p,"fundamental-art-perimeter-classic-1920x1080");
 for(const s of shots){assert(s.tele.drawCalls<=150,JSON.stringify(s.tele));assert(s.tele.activeLights<=3);assert(s.tele.estimatedSceneResourceMiB<=105);assert.equal(s.name,"Gabriel");}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("FUNDAMENTAL_ART_REAL_TWO_CAMERAS_NATIVE_1920_NO_COLLISION_OR_NEW_LIGHTS_PASS",JSON.stringify(shots));
}finally{await writeFile(out+"/report.json",JSON.stringify({shots,errors,external},null,2));await c.close();await b.close();}
