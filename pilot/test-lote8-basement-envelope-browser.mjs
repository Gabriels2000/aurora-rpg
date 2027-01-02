// Equivalent native before/after captures from the actual exported mission
// checkpoint; all motion after restore is real input. No camera/position writes.
import assert from "node:assert/strict";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {validatePortableJourney} from "./src/journey.js";
const before=process.env.AURORA_BASEMENT_BEFORE_URL,after=process.env.AURORA_BASEMENT_AFTER_URL;
const out=process.env.AURORA_BASEMENT_ARTIFACTS||"basement-envelope-evidence",source=process.env.AURORA_TRAIL_EXPORT;
if(!before||!after||!source)throw new Error("URLs before/after e export real necessários");
await mkdir(out,{recursive:true});const data=validatePortableJourney(JSON.parse(await readFile(source,"utf8")));
assert.equal(data.records[0].room,"academic-basement");assert.equal(data.records[1].narrativeProgress.returnTrail.visits.length,5);
process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const b=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const results=[];
async function run(url,label,newEnvelope){
 const context=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const p=await context.newPage(),cdp=await context.newCDPSession(p),errors=[],external=[];
 p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
 await p.addInitScript(records=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(records[0]));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(records[1]));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(records[2]));},data.records);
 try{
  await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="academic-basement"&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},null,{timeout:90000});await waitMovementReady(p);
  const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return{x:q.x,y:q.y,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,actor:d.getNearbyActor(),camera:d.getCameraModeStatus(),pose:d.camera.position.asArray(),target:d.camera.target.asArray(),shell:d.scene.meshes.filter(m=>m.name.includes("abóbadas e paredes completas")||m.name.includes("nervuras e lanternas fixas")).map(m=>({name:m.name,enabled:m.isEnabled()})),metrics:d.telemetry(),story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))};});
  async function near(){await p.keyboard.press("c");await p.waitForFunction(()=>{const s=window.__auroraDebug.getCameraModeStatus();return s.mode==="near"&&!s.transition;},null,{timeout:25000});}
  async function capture(name,expectedNear){
   const state=await read();assert.equal(state.camera.mode,expectedNear?"near":"classic");
   if(newEnvelope){assert.equal(state.shell.length,2);assert(state.shell.every(m=>m.enabled===expectedNear),JSON.stringify(state.shell));}else assert.deepEqual(state.shell,[]);
   assert(state.metrics.drawCalls==null||state.metrics.drawCalls<=150);assert(state.metrics.activeLights<=3&&state.metrics.estimatedSceneResourceMiB<=105);
   assert.deepEqual(state.story.narrativeProgress.returnTrail.visits,data.records[1].narrativeProgress.returnTrail.visits);assert.equal(state.story.narrativeProgress.research.seal,false);assert.deepEqual(state.story.academicAccess,data.records[1].academicAccess);
   await premiumCapture(p,label+"-"+name);delete state.story;results.push({label,name,...state});console.log("BASEMENT_NATIVE_CAPTURE",label,name,JSON.stringify({position:[state.x,state.z],draws:state.metrics.drawCalls,mib:state.metrics.estimatedSceneResourceMiB,shell:state.shell}));
  }
  async function walk(x,z,tolerance=.25){
   await waitMovementReady(p);const r=await p.locator("#touch").boundingBox(),cx=r.x+r.width/2,cy=r.y+r.height/2,R=Math.min(r.width,r.height)*.38;const send=(type,points)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:points});
   let prior=await read(),best=Infinity,stalled=0;const started=Date.now();await send("touchStart",[{x:cx,y:cy,id:1}]);
   try{while(Date.now()-started<120000){const q=await read(),dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<=tolerance)return;
    if(d<best-.015){best=d;stalled=0;}else if(++stalled>120)throw Error("colisão em movimento "+JSON.stringify({x,z,here:[q.x,q.z]}));
    const forward=(dx*q.fx+dz*q.fz)/d,right=(dx*q.fz-dz*q.fx)/d,amp=Math.min(.91,Math.max(.26,d*.95+.18));
    await send("touchMove",[{x:cx+right*R*amp,y:cy-forward*R*amp,id:1}]);await p.waitForFunction(k=>window.__auroraDebug.frameCount>k,q.frame,{timeout:15000,polling:30});
    const n=await read();assert(Math.hypot(n.x-prior.x,n.z-prior.z)<1.2&&Math.abs(n.y)<.1);prior=n;
   }throw Error("movimento excedeu limite");}finally{await send("touchEnd",[]);}
  }
  await near();await capture("corredor",true);
  await walk(0,-8.6);await walk(6,-8.6);await walk(12.15,-6.25);await capture("depositos",true);
  await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="classic"&&!window.__auroraDebug.getCameraModeStatus().transition,null,{timeout:15000});await capture("classica",false);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 }finally{await context.close();}
}
try{await run(before,"antes",false);await run(after,"depois",true);console.log("L8_BASEMENT_NATIVE_COMPARATIVE_3RD_PERSON_REAL_WALK_CLASSIC_TRAIL_SAVE_PASS");}finally{await writeFile(out+"/metrics.json",JSON.stringify(results,null,2));await b.close();}
