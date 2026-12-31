// Run serially against two independently served exact builds, no resolution
// forcing or HUD hiding; real renderer captures with fixed review viewpoints.
// The save and camera checkpoints are fixtures, not a progression claim.
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
const endpoints={before:process.env.GARDEN_BEFORE_URL,after:process.env.GARDEN_AFTER_URL};
assert(endpoints.before&&endpoints.after&&endpoints.before!==endpoints.after);
const out=process.env.GARDEN_ARTIFACTS||"../artifacts/garden-facade-patina";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM?{executablePath:process.env.AURORA_CHROMIUM}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const report={fixture:"garden authorized save; identical review checkpoints",viewport:[1920,1080],before:{},after:{}};
try{
 for(const [key,url] of Object.entries(endpoints)){
  const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1}),p=await context.newPage(),errors=[],external=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
  p.on("request",r=>{if(!/^(data:|blob:)/.test(r.url())&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url())});
  try{
   await p.addInitScript(()=>{
    localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"garden",x:0,z:5.25}));
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));
    localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));
   });
   await p.goto(url,{waitUntil:"domcontentloaded"});
   await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="garden"&&d.frameCount>8&&a?.protagonistLoaded&&!a.fatal&&!document.querySelector("#sceneTransition.is-active")},null,{timeout:90000});
   const original=await p.evaluate(()=>window.__auroraDebug.camera.orthoTop);
   for(const [id,x,z,h] of [["rear",0,-24.1,original],["overview",0,-6.7,20],["near-path",0,4.5,original]]){
    await p.evaluate(({x,z,h})=>{const d=window.__auroraDebug,c=d.camera,s=d.scene;if(window.__gardenReviewCamera)s.onBeforeRenderObservable.remove(window.__gardenReviewCamera);d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);const lock=()=>{c.target.set(x,2.25,z);c.alpha=1.41;c.beta=.94;c.orthoLeft=-h*16/9;c.orthoRight=h*16/9;c.orthoTop=h;c.orthoBottom=-h;};lock();window.__gardenReviewCamera=s.onBeforeRenderObservable.add(lock)},{x,z,h});
    const initial=await p.evaluate(()=>window.__auroraDebug.frameCount);
    await p.waitForFunction(n=>window.__auroraDebug.frameCount>=n+8,initial,{timeout:90000});
    const detail=await p.evaluate(()=>{const d=window.__auroraDebug,s=d.scene,c=d.camera,facade=s.meshes.find(m=>m.name==="Aurora Exterior | masonry | garden"),floor=s.meshes.find(m=>m.name==="Jardins • Musgo");return {render:d.telemetry(),position:d.player.position.asArray(),target:c.target.asArray(),alpha:c.alpha,beta:c.beta,visible:facade.isVisible,tri:facade.getTotalIndices()/3,facadeTexture:facade.material.albedoTexture?.name??null,floorTexture:floor.material.diffuseTexture?.name??null,ready:[facade.material.albedoTexture?.isReady()??true,floor.material.diffuseTexture?.isReady()??true]}});
    report[key][id]=detail;
    await p.screenshot({path:out+"/"+key+"-"+id+".png",timeout:90000});
    assert(detail.render.activeLights<=3&&detail.render.drawCalls<=150&&detail.render.estimatedSceneResourceMiB<=105);
    assert(detail.ready.every(Boolean));
    if(key==="after"){assert.equal(detail.facadeTexture,"Aurora • cantaria distante pintada");assert.equal(detail.floorTexture,"Aurora • pátina mineral dos jardins");}
    else{assert.notEqual(detail.facadeTexture,"Aurora • cantaria distante pintada");assert.notEqual(detail.floorTexture,"Aurora • pátina mineral dos jardins");}
   }
   assert(report[key].rear.visible||report[key].overview.visible,"Scenic exterior must appear in one review view");
   assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  }finally{report[key].errors=errors;report[key].external=external;await context.close()}
 }
 for(const id of ["rear","overview","near-path"]){
  const a=report.before[id],b=report.after[id];assert.deepEqual(a.position,b.position);assert.deepEqual(a.target,b.target);assert.equal(a.alpha,b.alpha);assert.equal(a.beta,b.beta);// This comparison now spans the approved physical tower/window geometry pass,
  // not only the original texture pass. Lock BOTH exact mesh inventories.
  assert.equal(a.tri,1373,"reference opaque masonry geometry changed");
  assert.equal(b.tri,1439,"expanded opaque masonry geometry changed");
  assert.equal(a.render.renderWidth,b.render.renderWidth,"Render resolution differs; visual comparison not controlled");
  assert.equal(a.render.renderHeight,b.render.renderHeight);
 }
 console.log("GARDEN_FACADE_CONTROLLED_COMPARISON_PASS",JSON.stringify(report));
}finally{await writeFile(out+"/results.json",JSON.stringify(report,null,2));await browser.close()}
