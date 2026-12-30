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
import {narrativeFacts,applyCastleReviewAction} from "./src/narrative-engine.js";
import {validatePortableJourney} from "./src/journey.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173",out=process.env.AURORA_FRAGMENT_ARTIFACTS||"foundation-fragments-evidence";
await mkdir(out,{recursive:true});const f=trailFixture();let prior=f.story.narrativeProgress,ff=narrativeFacts(f.story,f.wallet);const seal=researchAction(prior.research,true,ff,{type:"cast",actor:"research-seal",spell:"clarus"});assert(seal.changed);prior={...prior,research:seal.research};f.story.narrativeProgress=prior;ff=narrativeFacts(f.story,f.wallet);
for(const [actor,room,choice] of [["academic-info-altar_dos_oito_selos","academic-basement","one-open"],["elowen","court","confirmed-report"]]){const r=applyCastleReviewAction(prior,ff,{type:"answer",actor,room,choice});assert(r.changed);prior=r.progress;}f.story.narrativeProgress=prior;f.position={version:1,room:"hall",x:-22.5,z:-39.5};assert(validatePortableJourney({format:"Aurora.1",records:[f.position,f.story,f.wallet,null,null]}));
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
let context=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await context.newPage(),cdp=await context.newCDPSession(p);
const errors=[],external=[],steps=[],moves=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const ready=async(room="hall")=>{await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},room,{timeout:90000});await waitMovementReady(p);};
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
 await walk(-26.5,-39.5,.16);await walk(-26.6,-37.6,.16);await act("portrait");await p.locator("#foundationFragments").tap();assert.deepEqual((await save()).narrativeProgress.fieldNotes.fragments,["guardian-page"]);steps.push("guardian");await shot("foundation-guardian");await close();
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.deepEqual((await save()).narrativeProgress.fieldNotes.fragments,["guardian-page"]);
 for(const [x,z] of [[-26.5,-39.5],[-22.5,-39.5],[-12.5,-39.5],[12.5,-39.5],[17.5,-39.5],[19.5,-46.6],[27.6,-46.6]])await walk(x,z,.16);
 await act("discovery-archivists-chest");await p.locator("#foundationFragments").tap();assert.deepEqual((await save()).narrativeProgress.fieldNotes.fragments,["guardian-page","architect-page"]);steps.push("architect");await shot("foundation-architect");await close();
 for(const [x,z] of [[19.5,-46.6],[17.5,-39.5],[12.5,-39.5],[0,-39.5],[0,-18.1],[1.7,-18.1],[1.7,-14.6],[0,-14.6],[0,-10.8]])await walk(x,z,.16,false);
 await act("exit");await ready("court");for(const [x,z] of [[3.5,-9.35],[3.5,-2],[1.4,-1.5]])await walk(x,z,.16);
 await act("elowen");await p.locator("#foundationFragments").tap();await p.locator('[data-fragment-choice="authorship"]').tap();assert.equal((await save()).narrativeProgress.fieldNotes.fragments.length,2);await p.locator('[data-fragment-choice="separate"]').tap();assert.deepEqual((await save()).narrativeProgress.fieldNotes.fragments,["guardian-page","architect-page","report"]);steps.push("filed");await shot("foundation-report");await close();
 const final=await save();assert.deepEqual(final.narrativeProgress.research,f.story.narrativeProgress.research);assert.deepEqual(final.academicAccess,f.story.academicAccess);
 await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const exported=JSON.parse(await readFile(await d.path()));assert(validatePortableJourney(exported));assert.deepEqual(exported.records[1].narrativeProgress.fieldNotes.fragments,final.narrativeProgress.fieldNotes.fragments);assert.deepEqual(exported.records[2].inventory,f.wallet.inventory);
 const tele=await p.evaluate(()=>window.__auroraDebug.telemetry());assert(tele.drawCalls<=150&&tele.activeLights<=3&&tele.estimatedSceneResourceMiB<=105);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("FOUNDATION_FRAGMENTS_REAL_TOUCH_ORIGIN_TRAIL_ELOWEN_RELOAD_EXPORT_PASS",JSON.stringify({moves:moves.length,steps,telemetry:tele}));
}finally{await writeFile(out+"/report.json",JSON.stringify({steps,moves,errors,external},null,2));await b.close();}
