// Real input test of the complete optional trail. The one initial Aurora.1
// checkpoint contains only prior chapter prerequisites, not trail completion.
// No coordinate writes, debug actions, or permission changes after loading.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {trailFixture} from "./trail-fixture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {TRAIL_STEPS} from "./src/lote8-year1-mission-trail.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_TRAIL_ARTIFACTS||"trail-evidence";
await mkdir(out,{recursive:true});const f=trailFixture();
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
let context=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await context.newPage(),cdp=await context.newCDPSession(p);
const errors=[],external=[],steps=[],moves=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const ready=async(room="academic-basement")=>{await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},room,{timeout:90000});await waitMovementReady(p);};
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
async function mark(id,n){
 await waitMovementReady(p);
 await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});
 const prev=await save();await p.locator("#touchInteract").tap();
 try{await p.waitForFunction(n=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.returnTrail?.visits.length===n,n,{timeout:15000});}catch(error){console.log("TRAIL_MARK_FAILURE",JSON.stringify({id,n,position:await read(),dialog:await p.locator("#dialogText").textContent(),record:(await save()).narrativeProgress.returnTrail}));throw error;}
 const curr=await save();assert.deepEqual(curr.narrativeProgress.returnTrail.visits,TRAIL_STEPS.slice(0,n));
 assert.deepEqual(curr.narrativeProgress.research,prev.narrativeProgress.research);assert.deepEqual(curr.academicAccess,prev.academicAccess);
 steps.push({id,n,position:await read(),dialog:await p.locator("#dialogText").innerText(),telemetry:await p.evaluate(()=>window.__auroraDebug.telemetry())});
 const t=steps.at(-1).telemetry;assert(t.drawCalls==null||t.drawCalls<=150);assert(t.activeLights<=3&&t.estimatedSceneResourceMiB<=105);
 await p.screenshot({path:out+"/step-"+n+".png",timeout:90000});await p.locator("#dialogClose").tap();await waitMovementReady(p);
 console.log("L8_TRAIL_REAL_WALK_STEP",n,id);
}
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story:f.story,wallet:f.wallet,position:f.position});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();assert(!(await save()).narrativeProgress.returnTrail);
 // The actual map's center corridors and room door are traversed from both
 // directions, not waypoint teleports. Keep a margin from the door frame.
 await walk(0,3.8);await mark("trail-landing",1);
 await walk(0,-8.6);await walk(6,-8.6);await walk(12.15,-6.25);await mark("trail-storage",2);
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await save()).narrativeProgress.returnTrail.visits,TRAIL_STEPS.slice(0,2));await p.waitForFunction(()=>window.__auroraDebug.scene.meshes.find(m=>m.name==="Marco físico · trail-storage")?.isEnabled(),null,{timeout:15000});
 await walk(6,-8.6);await walk(0,-8.6);await walk(0,-32.5);await mark("trail-threshold",3);
 await walk(0,-8.6);await walk(6,-8.6);await walk(12.15,-6.25);await mark("trail-storage",4);
 await walk(6,-8.6);await walk(0,-8.6);await walk(0,3.8,.14);await mark("trail-landing",5);
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.locator("#exportSave").tap()]);const exported=await readFile(await download.path());
 assert.deepEqual(JSON.parse(exported).records[1].narrativeProgress.returnTrail.visits,TRAIL_STEPS);await writeFile(out+"/trail-browser-export.json",exported);await p.locator("#journey form button").tap();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await save()).narrativeProgress.returnTrail.visits,TRAIL_STEPS);
 assert.equal((await save()).narrativeProgress.research.seal,false);
 await p.setViewportSize({width:1920,height:1080});await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="near"&&!window.__auroraDebug.getCameraModeStatus().transition,null,{timeout:20000});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await premiumCapture(p,"return-trail-native-1920");assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 if(process.env.AURORA_TRAIL_COUNSEL==="1"){
  await p.setViewportSize({width:390,height:844});await p.keyboard.press("c");await waitMovementReady(p);
  await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="trail-landing",null,{timeout:15000});await p.locator("#touchInteract").tap();await p.locator("#prepareCounsel").tap();assert.equal((await save()).narrativeProgress.returnTrail.counsel,"prepared");await p.locator("#dialogClose").tap();
  await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await save()).narrativeProgress.returnTrail.counsel,"prepared");
  await walk(0,5.6,.16);await walk(-2.25,5.6,.16);await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-return",null,{timeout:15000});await p.locator("#touchInteract").tap();await ready("hall");
  const entry=await read();console.log("COUNSEL_HALL_ENTRY",entry);
  if(entry.y>2){await walk(-7.7,-48.65,.16,false);assert((await read()).y<.3);}
  // Find the corridor by the same established gallery route, not a teleporter.
  await walk(0,-48.65,.18,false);await walk(0,-39.5,.17,false);await walk(-12.5,-39.5,.16,false);await walk(-22.5,-39.5,.16,false);await walk(-26.5,-39.5,.16,false);await walk(-26.6,-37.6,.16,false);
  await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="portrait",null,{timeout:15000});await p.locator("#touchInteract").tap();await p.locator("#guardianCounsel").tap();await p.locator('[data-counsel-choice="mechanism"]').tap();assert.equal((await save()).narrativeProgress.returnTrail.counsel,"prepared");await p.locator('[data-counsel-choice="bounded"]').tap();assert.equal((await save()).narrativeProgress.returnTrail.counsel,"recorded");await p.setViewportSize({width:1920,height:1080});await premiumCapture(p,"guardian-counsel-real");await p.locator("#dialogClose").tap();
  const after=await save();assert(!after.narrativeProgress.research.seal);assert.deepEqual(after.academicAccess,f.story.academicAccess);
  await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await d.path()));assert.equal(exported.records[1].narrativeProgress.returnTrail.counsel,"recorded");assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log("COUNSEL_REAL_TRAIL_HALL_PORTRAIT_WRONG_REJECTED_RELOAD_EXPORT_PASS",{moves:moves.length,telemetry:await p.evaluate(()=>window.__auroraDebug.telemetry())});
 }
 console.log("L8_TRAIL_BROWSER_REAL_TOUCH_5_MARKERS_RELOAD_EXPORT_NO_UNLOCK_BUDGET_PASS");
}finally{await writeFile(out+"/metrics.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
