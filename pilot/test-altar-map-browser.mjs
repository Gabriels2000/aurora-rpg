// Real input test of the complete optional trail. The one initial Aurora.1
// checkpoint contains only prior chapter prerequisites, not trail completion.
// No coordinate writes, debug actions, or permission changes after loading.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {trailFixture} from "./trail-fixture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {researchAction} from "./src/research-engine.js";
import {narrativeFacts} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_ALTAR_ARTIFACTS||"altar-map-evidence";
await mkdir(out,{recursive:true});const f=trailFixture(),prior=f.story.narrativeProgress,seal=researchAction(prior.research,true,narrativeFacts(f.story,f.wallet),{type:"cast",actor:"research-seal",spell:"clarus"});assert(seal.changed&&seal.research.seal);f.story.narrativeProgress={...prior,research:seal.research};assert(validatePortableJourney({format:"Aurora.1",records:[f.position,f.story,f.wallet,null,null]}));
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
try{
 await p.addInitScript(({story,wallet,position})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story:f.story,wallet:f.wallet,position:f.position});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 const openMap=async()=>{await p.locator("#miniMapPanel").tap();await p.locator("#castleMap[open]").waitFor({state:"visible"});const overview=p.locator("#castleMasterOverview");if(await overview.getAttribute("open")===null)await overview.locator(":scope > summary").tap();await p.locator(".l8-atlas-discoveries").waitFor({state:"visible"});};
 const closeMap=async()=>{await p.locator("#closeCastleMap").tap();await waitMovementReady(p);};
 await openMap();assert(!(await p.locator(".l8-atlas-discoveries").innerText()).includes("Altar dos Oito Selos · 1º selo"));await closeMap();
 await walk(0,-35,.14);await walk(6,-35,.14);await walk(12.15,-35,.14);await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-info-altar_dos_oito_selos",null,{timeout:15000});
 await p.locator("#touchInteract").tap();await p.locator('[data-castle-answer="all-open"]').tap();assert.equal((await save()).narrativeProgress.castleReview.evidence.length,2);await p.locator('[data-castle-answer="one-open"]').tap();assert.equal((await save()).narrativeProgress.castleReview.evidence.length,3);await p.locator("#dialogClose").tap();await waitMovementReady(p);
 await p.locator("#touchInteract").tap();await p.locator("#altarMapRecord").tap();assert.equal((await save()).narrativeProgress.castleReview.mapReference,"altar_dos_oito_selos");await p.locator("#dialogClose").tap();await waitMovementReady(p);
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal((await save()).narrativeProgress.castleReview.mapReference,"altar_dos_oito_selos");
 await walk(6,-35,.14);await walk(0,-35,.14);await walk(0,-29,.14);await openMap();console.log("ALTAR_ATLAS_OBSERVED",JSON.stringify({discoveries:await p.locator(".l8-atlas-discoveries").textContent(),selection:await p.locator("#atlasSelectedSector").textContent(),record:(await save()).narrativeProgress.castleReview}));assert((await p.locator(".l8-atlas-discoveries").innerText()).includes("Altar dos Oito Selos · 1º selo"));const before=await read();await p.locator('[data-l8-atlas-sector="academic-floor-7"]').tap();assert(!(await p.locator(".l8-atlas-discoveries").innerText()).includes("Altar dos Oito Selos · 1º selo"));await p.locator('[data-l8-atlas-sector="academic-basement"]').tap();assert((await p.locator(".l8-atlas-discoveries").innerText()).includes("Altar dos Oito Selos · 1º selo"));const after=await read();assert(Math.hypot(after.x-before.x,after.z-before.z)<.01);
 await p.setViewportSize({width:1920,height:1080});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await p.screenshot({path:out+"/atlas-point-real.png"});await closeMap();
 const final=await save();assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);
 await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await d.path()));assert(validatePortableJourney(exported));assert.equal(exported.records[1].narrativeProgress.castleReview.mapReference,"altar_dos_oito_selos");assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("ALTAR_REFERENCE_REAL_TOUCH_WRONG_ANSWER_RELOAD_ATLAS_PIN_SELECTION_EXPORT_PASS",JSON.stringify({moves:moves.length,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({moves,errors,external},null,2));await b.close();}
