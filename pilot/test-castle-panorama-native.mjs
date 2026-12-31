// Native visual proof of the actual in-game Castle Vista mode, not a mockup.
// Authorised garden checkpoint is a fixture; camera/body position remains
// unchanged through entering/exiting the real vista control.
import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_PREVIEW_URL;
const out=process.env.AURORA_CAPTURE_DIR;
assert(url&&out);await mkdir(out,{recursive:true});
const b=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader"]});
const reports=[];
try{
 for(const room of ["court","garden"]){
  const ctx=await b.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1});const p=await ctx.newPage(),errors=[],external=[];
  p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!/^(data:|blob:)/.test(r.url())&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url())});
  if(room==="garden")await p.addInitScript(()=>{localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"garden",x:0,z:5.25}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
  await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(r=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===r&&d.frameCount>8&&a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&!d.paused&&!document.querySelector("#sceneTransition.is-active")},room,{timeout:90000});
  const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,s=c.getScene();return {position:d.player.position.asArray(),target:c.target.asArray(),alpha:c.alpha,beta:c.beta,top:c.orthoTop,zoom:d.cameraFollowStatus().zoom,room:d.room,landscape:s.meshes.filter(m=>m.metadata?.courtLandform&&m.isEnabled()&&m.isVisible&&m.visibility>0).map(m=>({triangles:m.getTotalIndices()/3,trees:m.metadata.trees})),telemetry:d.telemetry(),visible:s.meshes.filter(m=>m.name.startsWith("Aurora Exterior |")&&m.isEnabled()&&m.isVisible).map(m=>({name:m.name,bounds:m.metadata?.bounds,levels:m.metadata?.levels,triangles:m.getTotalIndices()/3}))}});
  const before=await read();if(room==="court"){assert.equal(before.landscape.length,1,"The real arriving court must contain its landscape before panorama mode");assert(before.landscape[0].trees>=24);}await p.locator("#miniMapPanel").click();await p.locator("#castleVistaButton").click();
  await p.waitForFunction(()=>document.body.classList.contains("castle-panorama")&&window.__auroraDebug.paused,null,{timeout:30000});
  const view=await read();if(room==="court")assert.deepEqual(view.landscape,before.landscape,"Panorama must not manufacture scenery");assert(view.top>before.top*2);assert.deepEqual(view.position,before.position);assert(view.visible.length>=1);assert(view.visible.every(v=>v.levels===8));
  assert(view.telemetry.activeLights<=3&&view.telemetry.drawCalls<=150&&view.telemetry.estimatedSceneResourceMiB<=105);
  const label=room==="court"?"castelo-vista-frontal":"castelo-vista-jardins";
  // Verify the rendered indexed silhouette, not an oversized AABB. The
  // previous garden view cut off the highest tower despite a passing camera
  // pose restore. Keep every actual vertex inside the native canvas.
  const silhouette=await p.evaluate(()=>{
   const c=window.__auroraDebug.camera,s=c.getScene(),vp=c.getTransformationMatrix().m;
   const mul=(m,[x,y,z,w])=>[x*m[0]+y*m[4]+z*m[8]+w*m[12],x*m[1]+y*m[5]+z*m[9]+w*m[13],x*m[2]+y*m[6]+z*m[10]+w*m[14],x*m[3]+y*m[7]+z*m[11]+w*m[15]];
   let minX=Infinity,minY=Infinity,maxX=-Infinity,maxY=-Infinity,count=0;
   for(const m of s.meshes.filter(m=>m.name.startsWith("Aurora Exterior |")&&m.isEnabled()&&m.isVisible)){
    const v=m.getVerticesData("position"),w=m.getWorldMatrix().m;
    for(const i of new Set(m.getIndices())){const q=mul(vp,mul(w,[v[i*3],v[i*3+1],v[i*3+2],1]));const x=q[0]/q[3],y=q[1]/q[3];minX=Math.min(minX,x);maxX=Math.max(maxX,x);minY=Math.min(minY,y);maxY=Math.max(maxY,y);count++;}
   }return {minX,maxX,minY,maxY,count};
  });
  assert(silhouette.count>100&&Object.values(silhouette).every(Number.isFinite));
  assert(silhouette.minX>-.98&&silhouette.maxX<.98&&silhouette.minY>-.98&&silhouette.maxY<.98,"Actual complete castle silhouette "+JSON.stringify(silhouette));
  await premiumCapture(p,label);const meta=JSON.parse(await readFile(out+"/"+label+".json","utf8"));
  assert.deepEqual([meta.render.width,meta.render.height],[1920,1080]);assert.equal(meta.projection.distorted,false);
  await p.locator("#castleVistaExit").click();await p.waitForFunction(()=>!document.body.classList.contains("castle-panorama")&&!window.__auroraDebug.paused);
  const after=await read();assert.deepEqual(after.position,before.position);assert(Math.abs(after.alpha-before.alpha)<1e-8&&Math.abs(after.beta-before.beta)<1e-8&&Math.abs(after.top-before.top)<.03);
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);reports.push({room,meta,visible:view.visible,telemetry:view.telemetry,silhouette});await ctx.close();
 }
 console.log("CASTLE_REAL_NATIVE_PANORAMAS_RESTORE_NO_TELEPORT_PASS",JSON.stringify(reports));
}finally{await writeFile(out+"/panorama-report.json",JSON.stringify(reports,null,2));await b.close();}
