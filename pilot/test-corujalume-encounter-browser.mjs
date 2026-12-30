// Real input test of the complete optional trail. The one initial Aurora.1
// checkpoint contains only prior chapter prerequisites, not trail completion.
// No coordinate writes, debug actions, or permission changes after loading.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {corujalumeFixture} from "./corujalume-fixture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {CORUJALUME_MARKS} from "./src/creature-encounter.js";
import {validatePortableJourney} from "./src/journey.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CORUJALUME_ARTIFACTS||"corujalume-evidence";
await mkdir(out,{recursive:true});const f=corujalumeFixture();
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
let context=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await context.newPage(),cdp=await context.newCDPSession(p);
const errors=[],external=[],steps=[],moves=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const ready=async(room="messenger-tower")=>{await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},room,{timeout:90000});await waitMovementReady(p);};
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor()};});
const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
async function walk(x,z,tolerance=.26,ground=true){
 await waitMovementReady(p);const r=await p.locator("#touch").boundingBox();assert(r&&r.width);
 const cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;
 const send=(type,pts)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:pts});
 let prior=await read(),start=prior,best=Infinity,stalled=0;
 const begun=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);
 try{while(Date.now()-begun<150000){const q=await read(),dx=x-q.x,dz=z-q.z,dist=Math.hypot(dx,dz);if(dist<=tolerance){moves.push({start,end:q,target:[x,z]});return;}
  if(dist<best-.015){best=dist;stalled=0;}else if(++stalled>100)throw Error("stall "+JSON.stringify({q,x,z}));
  const forward=(dx*q.fx+dz*q.fz)/dist,right=(dx*q.fz-dz*q.fx)/dist,amp=Math.min(.91,Math.max(.26,dist*.95+.18));
  await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);await p.waitForFunction(k=>window.__auroraDebug.frameCount>k,q.frame,{timeout:15000,polling:30});
  const next=await read();assert(Math.hypot(next.x-prior.x,next.z-prior.z)<1.2);if(ground)assert(Math.abs(next.y)<.1);prior=next;
 }throw Error("time route "+JSON.stringify({x,z,position:await read()}));}
 finally{await send("touchEnd",[]);}
}
const close=async()=>{await p.locator("#dialogClose").tap();await waitMovementReady(p);};
const act=async id=>{await waitMovementReady(p);await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});await p.locator("#touchInteract").tap();};
const shot=async id=>{await p.setViewportSize({width:1920,height:1080});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await premiumCapture(p,id);await p.setViewportSize({width:390,height:844});};
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story:f.story,wallet:f.wallet,position:f.position});await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 const status=()=>p.evaluate(()=>window.__auroraDebug.getCorujalumeStatus());assert((await status()).enabled);
 for(const [x,z,y] of [[-4,7,0],[0,7,1.5],[4,7,3],[7,7,3],[7,2,3],[7,-3,4.71],[7,-7.8,6],[5.2,-7.8,6]]){await walk(x,z,.18,false);assert(Math.abs((await read()).y-y)<.36);}
 await act(CORUJALUME_MARKS[0].id);assert.deepEqual((await save()).narrativeProgress.creatureEncounters.corujalume,["perch"]);steps.push('perch');await close();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await save()).narrativeProgress.creatureEncounters.corujalume,["perch"]);
 await walk(8.8,-7.8,.16,false);await act(CORUJALUME_MARKS[1].id);assert.equal((await save()).narrativeProgress.creatureEncounters.corujalume.length,1);await close();await p.waitForFunction(()=>window.__auroraDebug.getCorujalStatus().visual.flightOwl===0&&window.__auroraDebug.getCorujalStatus().visual.flightPhase==="flight",undefined,{timeout:15000});steps.push('flight-active');await shot('corujalume-flight');await p.waitForFunction(()=>window.__auroraDebug.getCorujalumeStatus().landed,undefined,{timeout:25000});await act(CORUJALUME_MARKS[1].id);assert.deepEqual((await save()).narrativeProgress.creatureEncounters.corujalume,["perch","flight"]);await close();
 await walk(7,-7.8,.16,false);await walk(7,-10.8,.16,false);await act(CORUJALUME_MARKS[2].id);await p.locator('[data-corujalume-answer="pet"]').tap();assert.equal((await save()).narrativeProgress.creatureEncounters.corujalume.length,2);await p.locator('[data-corujalume-answer="flight"]').tap();assert.deepEqual((await save()).narrativeProgress.creatureEncounters.corujalume,["perch","flight","recorded"]);steps.push('registered');await close();
 await p.locator('#compass').tap();await p.locator('[data-grim-tab="bestiary"]').tap();assert.equal(await p.locator('[data-creature-encounter="corujalume"]').count(),1);assert.equal(await p.locator('.grim-unknown-grid .grim-card').count(),4);await shot('corujalume-bestiary');await p.locator('#bookClose').tap();
 const final=await save();assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);assert.deepEqual(final.lessonProgress,f.story.lessonProgress);assert.equal(final.temporusBonded??false,f.story.temporusBonded??false);
 await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await d.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.creatureEncounters,final.narrativeProgress.creatureEncounters);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("CORUJALUME_REAL_TOUCH_THREE_LEVELS_FLIGHT_OBSERVATION_BESTIARY_EXPORT_PASS",JSON.stringify({moves:moves.length,steps,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
