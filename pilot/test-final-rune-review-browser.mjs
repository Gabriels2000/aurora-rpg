// Real input test of the complete optional trail. The one initial Aurora.1
// checkpoint contains only prior chapter prerequisites, not trail completion.
// No coordinate writes, debug actions, or permission changes after loading.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {trailFixture} from "./trail-fixture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {RESEARCH_ACTORS,RESEARCH_RUNES} from "./src/research-data.js";
import {REVIEW_STEPS} from "./src/rune-translation.js";
import {validatePortableJourney} from "./src/journey.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_SYMBOL_REVIEW_ARTIFACTS||"symbol-review-evidence";
await mkdir(out,{recursive:true});const f=trailFixture();f.position={version:1,room:"court",x:0,z:-6.5};assert(validatePortableJourney({format:"Aurora.1",records:[f.position,f.story,f.wallet,null,null]}));
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
let context=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await context.newPage(),cdp=await context.newCDPSession(p);
const errors=[],external=[],steps=[],moves=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const ready=async(room="court")=>{await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},room,{timeout:90000});await waitMovementReady(p);};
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
const use=async spell=>{await p.locator("#quickSpellToggle").tap();await p.locator('[data-quick-spell="'+spell+'"]').tap();await p.locator("#magic").tap();};
const close=async()=>{await p.locator("#dialogClose").tap();await waitMovementReady(p);};
const act=async id=>{await waitMovementReady(p);await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});await p.locator("#touchInteract").tap();};
async function verifyRune(id,expected){const r=RESEARCH_RUNES.find(r=>r.id===id);await p.waitForFunction(actor=>window.__auroraDebug.getNearbyActor()===actor,r.actor,{timeout:15000});await use(r.spell==="lumen"?"clarus":"lumen");assert.equal((await save()).narrativeProgress.translation.review.length,expected-1);await close();await use(r.spell);
 await p.waitForFunction(n=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.translation.review.length===n,expected,{timeout:15000});await p.waitForFunction(({r})=>{const f=window.__auroraDebug.getCastPresentation();return f?.active&&f.variant===r.spell&&f.target&&Math.hypot(f.target.x-r.x,f.target.z-r.z)<.02;},{r},{timeout:15000});steps.push(id);await p.setViewportSize({width:1920,height:1080});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await premiumCapture(p,"review-"+id);await p.setViewportSize({width:390,height:844});await close();await p.waitForFunction(()=>!window.__auroraDebug.getCastPresentation()?.active,null,{timeout:15000});}
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story:f.story,wallet:f.wallet,position:f.position});await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 await walk(0,-8.4,.14);await act("research-medallion");await p.locator("#finalRuneReviewStart").tap();assert.deepEqual((await save()).narrativeProgress.translation.review,["start"]);await close();
 await verifyRune("ael",2);await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await save()).narrativeProgress.translation.review,["start","ael"]);await verifyRune("lun",3);
 await walk(0,-10.8,.14);await act("portal");await ready("hall");
 for(const [x,z] of [[0,-14.6],[1.7,-14.6],[1.7,-18.1],[0,-18.1],[0,-39.5],[-12.5,-39.5],[-22.5,-39.5],[-26.5,-39.5],[-26.7,-40.8]])await walk(x,z,.16,false);
 await verifyRune("mor",4);
 for(const [x,z] of [[-26.5,-39.5],[-22.5,-39.5],[-12.5,-39.5],[12.5,-39.5],[17.5,-39.5],[19.5,-46.6],[25.8,-46.6],[23,-46.6],[23,-49.5],[25.8,-49.5]])await walk(x,z,.16,false);
 await verifyRune("vor",5);
 const final=await save();assert.deepEqual(final.narrativeProgress.translation.review,REVIEW_STEPS);assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);
 await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await d.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.translation.review,REVIEW_STEPS);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("FINAL_RUNE_REVIEW_REAL_TOUCH_FOUR_CASTS_WRONG_RELOAD_EXPORT_NO_SEAL_PASS",JSON.stringify({moves:moves.length,steps,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
