import assert from "node:assert/strict";
import {readFile,mkdir,writeFile} from "node:fs/promises";
import {createHash} from "node:crypto";
import {resolve} from "node:path";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {gardenGate,gardenCourtSpawn} from "./src/greenhouse-garden.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",beforeURL=process.env.AURORA_GATE_BEFORE_URL,out=resolve(process.env.AURORA_GATE_ARTIFACTS||"../artifacts/garden-gate");await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[],shots=[];
const locked={version:1,questStep:0,registration:0,selectedHouse:null,spellUnlocked:false,litLanterns:[]},authorized={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"]},wallet={version:1,studentCoins:0,inventory:[],cutsceneCompleted:true};
const position=page=>page.evaluate(()=>{const d=window.__auroraDebug;return {x:d.player.position.x,z:d.player.position.z,room:d.room};});
async function ready(p,room){await p.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===r&&d.frameCount>5;},room,{timeout:90000,polling:100});await waitMovementReady(p);}
async function open(base,story,point={x:gardenGate.x,z:gardenGate.z}){const ctx=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1}),p=await ctx.newPage();p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(base).origin)external.push(r.url())});
 await p.addInitScript(({story,wallet,point})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",...point}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));if(story.questStep===6)localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet,point});
 await p.goto(base,{waitUntil:"domcontentloaded"});await ready(p,"court");return{ctx,p};}
async function zoom(p){for(let i=0;i<4;i++)await p.keyboard.press("Equal");await p.waitForFunction(()=>window.__auroraDebug.cameraFollowStatus().zoom>=1.4);}
async function shot(p,name){
 const data=await p.evaluate(async()=>{const d=window.__auroraDebug,s=d.scene,e=s.getEngine();window.__gateReview={loops:[...e.activeRenderLoops],scale:e.getHardwareScalingLevel()};
 e.stopRenderLoop();e.setHardwareScalingLevel(1);const enforce=s.onBeforeRenderObservable.add(()=>{if(Math.abs(e.getHardwareScalingLevel()-1)>.0001)e.setHardwareScalingLevel(1);});
 try{e.beginFrame();s.render();e.endFrame();}finally{s.onBeforeRenderObservable.remove(enforce);}await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 return {width:e.getRenderWidth(),height:e.getRenderHeight(),dpr:1/e.getHardwareScalingLevel(),room:d.room,player:d.player.position.asArray(),zoom:d.cameraFollowStatus().zoom,gate:d.getGardenGatewayStatus?.()??null};});
 try{assert.equal(data.width,1920);assert.equal(data.height,1080);assert.equal(data.dpr,1);const file=resolve(out,name+".png");await p.screenshot({path:file,scale:"css",timeout:90000});const b=await readFile(file);assert.equal(b.readUInt32BE(16),1920);assert.equal(b.readUInt32BE(20),1080);shots.push({name,file,sha256:createHash("sha256").update(b).digest("hex"),...data});console.log("GATE_NATIVE_ONE_FRAME",JSON.stringify(shots.at(-1)));return data;}
 finally{await p.evaluate(()=>{const d=window.__auroraDebug,e=d.scene.getEngine(),r=window.__gateReview;e.setHardwareScalingLevel(r.scale);for(const f of r.loops)e.runRenderLoop(f);delete window.__gateReview;});}
}
const status=p=>p.evaluate(()=>window.__auroraDebug.getGardenGatewayStatus());async function actor(p,id){await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:20000});await p.keyboard.press("e");}
async function walkTo(page,target,limit=90000,tolerance=.48){
  await waitMovementReady(page);
  let keys=new Set(),frames=0,dist=Infinity,stalled=0;const began=Date.now();
  try{
    while(Date.now()-began<limit){
      const q=await page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,p=d.player.position,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount};});
      const dx=target.x-q.x,dz=target.z-q.z,d=Math.hypot(dx,dz);
      if(d<=tolerance){assert(frames>0||d<=tolerance);return {x:q.x,z:q.z,frames};}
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


try{
 if(beforeURL){const {ctx,p}=await open(beforeURL,locked);await zoom(p);await shot(p,"01-before-original-gate");await ctx.close();}
 const lock=await open(url,locked);await zoom(lock.p);assert.equal((await status(lock.p)).state,"closed");await actor(lock.p,gardenGate.id);await lock.p.locator("#dialogClose").waitFor({state:"visible"});assert.match(await lock.p.locator("#dialogText").innerText(),/Conclua a matrícula/);assert.equal((await status(lock.p)).state,"closed");await lock.p.locator("#dialogClose").click();await shot(lock.p,"02-after-locked-arch-wall");await lock.ctx.close();
 const auth=await open(url,authorized);await zoom(auth.p);assert((await status(auth.p)).authorized);await actor(auth.p,gardenGate.id);
 await auth.p.waitForFunction(()=>{const g=window.__auroraDebug.getGardenGatewayStatus();return g.state==="opening"&&g.progress>.38;},undefined,{timeout:12000,polling:25});
 const opened=await shot(auth.p,"03-authorized-hinges-opening");assert.equal(opened.room,"court");assert(opened.gate.progress>.3&&opened.gate.hinges[0]<-.4&&opened.gate.hinges[1]>.4);
 await ready(auth.p,"garden");await actor(auth.p,"garden-return");await ready(auth.p,"court");const back=await position(auth.p),closed=await status(auth.p);assert.equal(closed.state,"closed");assert(closed.visible);assert(Math.hypot(back.x-gardenCourtSpawn.x,back.z-gardenCourtSpawn.z)<.1);await shot(auth.p,"04-return-closed");
 await auth.p.keyboard.press("0");
 // First move sideways on the clear approach. A direct diagonal from the
 // garden return can intersect the deliberately solid closed gate.
 await walkTo(auth.p,{x:7.3,z:10.1},90000,.27);
 await walkTo(auth.p,{x:7.35,z:11},90000,.27);
 await walkTo(auth.p,{x:7.4,z:17.3},90000,.40);const alameda=await position(auth.p);assert(alameda.z>16.8);
 const budget=await auth.p.evaluate(()=>window.__auroraDebug.telemetry());assert(budget.activeLights<=3&&budget.estimatedSceneResourceMiB<=105&&(budget.drawCalls===null||budget.drawCalls<=150));await auth.ctx.close();
 const prior={x:11.2,z:12.15},old=await open(url,locked,prior);const recovered=await position(old.p);assert(Math.hypot(recovered.x-prior.x,recovered.z-prior.z)>0.01&&Math.hypot(recovered.x-prior.x,recovered.z-prior.z)<2.4);assert(!(await old.p.evaluate(({x,z})=>window.__auroraDebug.getCollisionProbe(x,z).blocked,recovered)));assert.equal(await old.p.evaluate(()=>window.__auroraDebug.getQuestStep()),0);await old.ctx.close();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);const report={opened,back,closed,alameda,prior,recovered,budget,shots,errors,external};await writeFile(resolve(out,"manifest.json"),JSON.stringify(report,null,2));console.log("GARDEN_GATE_REAL_LOCKED_HINGES_RETURN_ALAMEDA_OLD_SAVE_PASS",JSON.stringify(report));
}finally{await browser.close();}
