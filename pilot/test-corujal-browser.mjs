// Actual orientation interaction and physical ascent/descent, no debug relocation.
import assert from "node:assert/strict";
import {createHash} from "node:crypto";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {CORUJAL_ID,CORUJAL_LINK,CORUJAL_PARENT,CORUJAL_CURVES,corujalCurvePoint} from "./src/corujal.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=resolve(process.env.AURORA_CORUJAL_ARTIFACTS||"../artifacts/corujal");await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:900,height:620},acceptDownloads:true}),page=await context.newPage();
const errors=[],external=[];page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]},wallet={version:1,studentCoins:0,inventory:[],cutsceneCompleted:true};
const position=page=>page.evaluate(()=>{const d=window.__auroraDebug;return{x:d.player.position.x,y:d.player.position.y,z:d.player.position.z,room:d.room};});
async function ready(room){await page.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===r&&d.frameCount>3;},room,{timeout:90000,polling:100});await waitMovementReady(page);}
async function interact(id){await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:20000});await page.keyboard.press("e");}
async function artCapture(name){await page.screenshot({path:resolve(out,name+".png")});if(process.env.AURORA_CORUJAL_ART_DPR!=="1")return;
 const before=await page.evaluate(()=>{const d=window.__auroraDebug,e=d.scene.getEngine(),old=e.getHardwareScalingLevel();e.setHardwareScalingLevel(1/.9);return {old,frame:d.frameCount};});
 await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame+1,before.frame,{timeout:45000,polling:100});await page.screenshot({path:resolve(out,name+"-dpr09.png")});await page.evaluate(old=>window.__auroraDebug.scene.getEngine().setHardwareScalingLevel(old),before.old);}
const nativeShots=[];
async function hdCapture(name){
 if(process.env.AURORA_CORUJAL_HD!=="1")return;
 const oldViewport=page.viewportSize();
 const restoreLoop=()=>page.evaluate(()=>{const e=window.__auroraDebug.scene.getEngine(),r=window.__corujalHD;if(!r)return;e.setHardwareScalingLevel(r.scale);for(const f of r.loops)e.runRenderLoop(f);delete window.__corujalHD;});
 try{
   for(const [width,height] of [[1920,1080],[1600,900]]){
     try{
       await page.setViewportSize({width,height});const n=await page.evaluate(()=>window.__auroraDebug.frameCount);
       await page.waitForFunction(f=>window.__auroraDebug.frameCount>f,n,{timeout:30000,polling:100});
       const dimensions=await page.evaluate(async()=>{
         const d=window.__auroraDebug,s=d.scene,e=s.getEngine();window.__corujalHD={loops:[...e.activeRenderLoops],scale:e.getHardwareScalingLevel()};
         e.stopRenderLoop();e.setHardwareScalingLevel(1);
         const enforce=s.onBeforeRenderObservable.add(()=>{if(Math.abs(e.getHardwareScalingLevel()-1)>.0001)e.setHardwareScalingLevel(1);});
         try{e.beginFrame();s.render();e.endFrame();}finally{s.onBeforeRenderObservable.remove(enforce);}
         await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
         return {width:e.getRenderWidth(),height:e.getRenderHeight(),dpr:1/e.getHardwareScalingLevel(),room:d.room,position:d.player.position.asArray(),cameraZoom:d.cameraFollowStatus().zoom};
       });
       assert(dimensions.width===width&&dimensions.height===height&&dimensions.dpr===1,JSON.stringify(dimensions));
       const file=resolve(out,name+"-"+width+"x"+height+"-native.png");await page.screenshot({path:file,scale:"css",timeout:120000});
       const bytes=await readFile(file);assert.equal(bytes.readUInt32BE(16),width);assert.equal(bytes.readUInt32BE(20),height);
       nativeShots.push({name,file,bytes:bytes.length,sha256:createHash("sha256").update(bytes).digest("hex"),...dimensions});
       console.log("CORUJAL_NATIVE_ONE_FRAME",JSON.stringify(nativeShots.at(-1)));await restoreLoop();return;
     }catch(e){if(!page.isClosed())await restoreLoop();if(page.isClosed()||width===1600)throw e;console.warn("CORUJAL_HD_FALLBACK",String(e));}
   }
 }finally{if(!page.isClosed()){await restoreLoop();await page.setViewportSize(oldViewport);}}
}
const statue=()=>page.evaluate(()=>window.__auroraDebug.getCorujalStatus());
async function walkTo(page,target,limit=90000){
  await waitMovementReady(page);
  let keys=new Set(),frames=0,dist=Infinity,stalled=0;const began=Date.now();
  try{
    while(Date.now()-began<limit){
      const q=await page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,p=d.player.position,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount};});
      const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz);
      if(d<=.48){assert(frames>0||d<=.48);return {x:q.x,z:q.z,frames};}
      if(d>=dist-.018){if(++stalled>65)throw Error("WASD stalled "+JSON.stringify({target,q,d}));}else stalled=0;dist=d;
      const fwd=dx*q.fx+dz*q.fz,right=dx*q.fz-dz*q.fx,m=Math.max(Math.abs(fwd),Math.abs(right));
      const next=new Set();
      if(Math.abs(fwd)>=m*.44)next.add(fwd>0?"w":"s");
      if(Math.abs(right)>=m*.44)next.add(right>0?"d":"a");
      for(const key of keys)if(!next.has(key))await page.keyboard.up(key);
      for(const key of next)if(!keys.has(key))await page.keyboard.down(key);
      keys=next;
      await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:50});frames++;
    }
    throw Error("Actual WASD route timed out "+JSON.stringify({target,position:await position(page)}));
  }finally{for(const key of keys)await page.keyboard.up(key);}
}

const moves=[],useCurves=process.env.AURORA_CORUJAL_CURVED==="1";
async function curvedFlight(curve,reverse=false){
 for(let step=0;step<=18;step++){
   const t=(reverse?18-step:step)*Math.PI/18,p=corujalCurvePoint(curve,t);
   await go(p.x,p.z,curve.startY+3*t/Math.PI);
   if(step===9&&!reverse)await hdCapture(curve.id+"-mid-ascent");
 }
}
async function go(x,z,y){await walkTo(page,{x,z});const p=await position(page);assert(Math.abs(p.y-y)<.36,JSON.stringify({p,y}));moves.push(p);}
try{
 await page.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"academic-floor-2",x:-12.15,z:-8.6}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet});
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready(CORUJAL_PARENT);assert(!(await statue()).allowed);
 await interact("academic-info-orientacao_academica");await page.locator("#dialogClose").waitFor({state:"visible"});assert((await statue()).allowed);await page.locator("#dialogClose").click();await waitMovementReady(page);
 await go(CORUJAL_LINK.x,CORUJAL_LINK.z,0);await artCapture("orientation-door");await interact(CORUJAL_LINK.id);await ready(CORUJAL_ID);
 assert.equal((await statue()).visual.activeOwls,0);await artCapture("level-1");await hdCapture("level-1");
 if(useCurves){await curvedFlight(CORUJAL_CURVES[0]);await go(7,7,3);await artCapture("level-2");await go(7,3.6,3);await curvedFlight(CORUJAL_CURVES[1]);await go(7,-8.4,6);await go(7,-9,6);}
 else{await go(-4,7,0);await go(0,7,1.5);await go(4,7,3);await go(7,7,3);await artCapture("level-2");await go(7,2,3);await go(7,-3,4.71);await go(7,-9,6);}
 await page.waitForFunction(()=>window.__auroraDebug.getCorujalStatus().visual.activeOwls===4,undefined,{timeout:15000});
 await page.waitForFunction(()=>{const v=window.__auroraDebug.getCorujalStatus().visual;return v.flyingOwls===1&&v.flightPhase==="flight";},undefined,{timeout:15000,polling:50});
 const flight=await statue();assert.equal(flight.visual.flyingOwls,1);await page.screenshot({path:resolve(out,"one-owl-flight.png")});await hdCapture("one-owl-flight");
 await page.waitForFunction(()=>{const v=window.__auroraDebug.getCorujalStatus().visual;return v.completedFlights===1&&v.flyingOwls===0;},undefined,{timeout:15000,polling:50});
 const landed=await statue();await artCapture("level-3");await hdCapture("level-3");
 // Actual movement and existing zoom control for the native owl close-up.
 await go(5.2,-10.2,6);await page.locator("#technicalHudToggle").click();await page.locator("#cameraZoom").click();await page.locator("#technicalHudToggle").click();await waitMovementReady(page);await page.keyboard.press("Equal");await page.keyboard.press("Equal");await hdCapture("owl-closeup");await page.keyboard.press("0");await go(7,-9,6);

 const budget=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(budget.activeLights<=3&&budget.estimatedSceneResourceMiB<=105&&(budget.drawCalls==null||budget.drawCalls<=150));
 await page.locator("#miniMapPanel").click();assert((await page.locator("#castleMapLocation").innerText()).includes("Corujal"));await page.locator("#closeCastleMap").click();await waitMovementReady(page);
 await page.locator("#journeyButton").click();const download=page.waitForEvent("download");await page.locator("#exportSave").click();const file=await download;await file.saveAs(resolve(out,"partida.json"));const save=JSON.parse(await readFile(resolve(out,"partida.json"),"utf8"));assert.equal(save.records[0].room,CORUJAL_ID);assert(save.records[1].academicAccess.events.includes("orientation-first-year"));
 await page.locator("#journey").evaluate(el=>el.close());await page.reload({waitUntil:"domcontentloaded"});await ready(CORUJAL_ID);const restored=await position(page);assert(Math.hypot(restored.x-save.records[0].x,restored.z-save.records[0].z)<.1&&Math.abs(restored.y-6)<.1);assert.equal((await statue()).visual.activeOwls,4);
 if(useCurves){await go(7,-8.4,6);await curvedFlight(CORUJAL_CURVES[1],true);await go(7,3.6,3);await go(7,7,3);await curvedFlight(CORUJAL_CURVES[0],true);}
 else{await go(7,-3,4.71);await go(7,2,3);await go(7,7,3);await go(4,7,3);await go(0,7,1.5);await go(-4,7,0);}await go(-7,8.8,0);await interact("corujal-exit");await ready(CORUJAL_PARENT);
 const end=await position(page),sector=await page.evaluate(()=>window.__auroraDebug.getSectorStatus());assert(Math.hypot(end.x-CORUJAL_LINK.x,end.z-CORUJAL_LINK.z)<.15);assert.equal(sector.lastCorujalDisposal.remainingChildren,0);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 const report={route:useCurves?"two-physical-half-turns":"legacy-straight",moves,restored,end,sector,budget,flight,landed,nativeShots,errors,external};await writeFile(resolve(out,"manifest.json"),JSON.stringify(report,null,2));console.log("CORUJAL_REAL_ORIENTATION_ASCENT_THREE_LEVELS_RESTORE_RETURN_PASS",JSON.stringify(report));
 // Optional actual panorama from a valid court coordinate. This is an
 // explicit visual fixture after the route report, not a walking assertion.
 if(process.env.AURORA_CORUJAL_EXTERIOR_ART==="1"){
   await context.close(); // Release the previous WebGL context first.
   const exteriorContext=await browser.newContext({viewport:{width:1000,height:720}}),exteriorPage=await exteriorContext.newPage();
   try{
     await exteriorPage.addInitScript(({story,wallet})=>{localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:10}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet});
     await exteriorPage.goto(url,{waitUntil:"domcontentloaded"});await exteriorPage.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraDebug?.frameCount>3,undefined,{timeout:90000,polling:100});
     await exteriorPage.locator("#miniMapPanel").click();await exteriorPage.locator("#castleVistaButton").click();await exteriorPage.waitForFunction(()=>document.body.classList.contains("castle-panorama"));
     const frame=await exteriorPage.evaluate(()=>{const d=window.__auroraDebug;d.scene.getEngine().setHardwareScalingLevel(1/.9);return d.frameCount;});
     await exteriorPage.waitForFunction(f=>window.__auroraDebug.frameCount>f+1,frame,{timeout:45000,polling:100});await exteriorPage.screenshot({path:resolve(out,"exterior-panorama-dpr09.png")});
   }finally{await exteriorContext.close();}
 }

}finally{await context.close();await browser.close();}
