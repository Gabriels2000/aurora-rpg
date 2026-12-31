// Side-by-side REAL WebGL output using the identical save, normal camera,
// viewport, quality and 3-second raw window protocol for both exact builds.
import assert from "node:assert/strict";
import {mkdir,writeFile,readFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {grantAcademicAccess,normalizeAcademicAccess} from "./src/academic-access.js";
import {waitMovementReady} from "./movement-ready.mjs";
const variants=[["before",process.env.BASELINE_URL||"http://127.0.0.1:4391",process.env.BASELINE_SHA||"478f320"],["after",process.env.CANDIDATE_URL||"http://127.0.0.1:4392",process.env.CANDIDATE_SHA||"SPECIMEN_SHA"]];
const out=process.env.SPECIMEN_ART_CAPTURES||"/tmp/aurora-specimen-art-compare";await mkdir(out,{recursive:true});
process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],temporusBonded:true,actionDay:2,actionBlockIndex:2,arrivalDayClosed:true,academicAccess:null},wallet={version:1,cutsceneCompleted:true,studentCoins:8,inventory:[]};
const storyFacts={...story,prepared:true,cutsceneCompleted:true};story.academicAccess=grantAcademicAccess(normalizeAcademicAccess(undefined,storyFacts),storyFacts,{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).progress;
const targets=[["estufa","garden",0,-14.5]];
const resume=process.env.SPECIMEN_RESUME==="1"?JSON.parse(await readFile(out+"/metrics.json","utf8")):null;
// Never concatenate measurements from distinct builds on resume.
if(resume?.samples?.some(s=>!String(s.sha).includes(variants.find(v=>v[0]===s.variant)?.[2]??"INVALID")))throw Error("Previous metrics belong to another SHA; preserve them and use a fresh output directory");
const samples=resume?.samples??[],errors=resume?.errors??[],external=resume?.external??[],shots=resume?.shots??[],movement=resume?.movement??[],species=resume?.species??[];
const percentile=(a,q)=>{const sorted=[...a].sort((a,b)=>a-b);return sorted.length?sorted[Math.max(0,Math.ceil(q*sorted.length)-1)]:null;};
async function lodSnapshot(p){
 return p.evaluate(()=>{const d=window.__auroraDebug,s=d.scene,n=s.meshes.find(m=>m.name.endsWith("canônicos próximos")),f=s.meshes.find(m=>m.name.endsWith("canônicos distantes")),m=s.meshes.find(m=>m.name.endsWith("pólen ornamental")),c=s.activeCamera,b=n.getBoundingInfo().boundingSphere.centerWorld,q=c.globalPosition??c.position;
  return {camera:d.getCameraModeStatus(),projection:c.mode,minZ:c.minZ,distance:Math.hypot(q.x-b.x,q.y-b.y,q.z-b.z),cameraPosition:q.asArray(),specimenCenter:b.asArray(),lod:n.getLOD(c)===f?"far":"near",pollen:m.isEnabled(),pool:m.thinInstanceCount};});
}
async function windowProbe(p,variant,label,pass){
 await p.bringToFront();
 const start=await p.evaluate(()=>{const d=window.__auroraDebug,probe={count:0,last:0,deltas:[],visibility:[],active:true};window.__surfaceProbe=probe;const tick=now=>{if(!probe.active)return;probe.count++;if(probe.last)probe.deltas.push(now-probe.last);probe.last=now;probe.visibility.push(document.visibilityState);requestAnimationFrame(tick);};requestAnimationFrame(tick);return {at:performance.now(),frame:d.frameCount,total:d.frameTimeSampleTotal,visibility:document.visibilityState};});
 await p.waitForTimeout(3000);
 const end=await p.evaluate(()=>{const d=window.__auroraDebug,s=d.scene,probe=window.__surfaceProbe;probe.active=false;return {at:performance.now(),frame:d.frameCount,total:d.frameTimeSampleTotal,samples:d.frameTimeSamples,probe,visibility:document.visibilityState,telemetry:d.telemetry(),room:d.room,position:d.player.position.asArray(),camera:d.getCameraModeStatus(),textureNames:s.textures.filter(t=>t.name.includes("espécies botânicas atlas")).map(t=>t.name),mappedActive:s.getActiveMeshes().data.slice(0,s.getActiveMeshes().length).filter(m=>((m.material?.albedoTexture||m.material?.diffuseTexture)?.name??"").includes("espécies botânicas atlas")).map(m=>m.name),details:d.getOutdoorDetailStatus(),sha:document.querySelector("#buildCommit")?.textContent};});
 const frames=end.samples.slice(-Math.min(end.total-start.total,end.samples.length)).filter(n=>Number.isFinite(n)&&n>0);
 const fps=(end.frame-start.frame)/((end.at-start.at)/1000),vis=start.visibility==="visible"&&end.visibility==="visible"&&end.probe.visibility.every(v=>v==="visible");
 const z={variant,label,pass,fps,raf:end.probe.count,vis,frameTimes:frames,longest:frames.length?Math.max(...frames):null,p50:percentile(frames,.5),p95:percentile(frames,.95),p99:percentile(frames,.99),durationMs:end.at-start.at,...end};
 z.resourcePass=end.telemetry.drawCalls<=150&&end.telemetry.estimatedSceneResourceMiB<=105&&end.telemetry.activeLights<=3;
 z.windowPass=fps>=3.5&&end.probe.count>=12&&vis&&frames.length>0&&z.resourcePass;
 samples.push(z);console.log("SURFACE_SAMPLE",JSON.stringify({variant,label,fps,raf:z.raf,p95:z.p95,draws:z.telemetry.drawCalls,tris:z.telemetry.activeTriangles,mib:z.telemetry.estimatedSceneResourceMiB,lights:z.telemetry.activeLights,mapped:end.mappedActive.length,windowPass:z.windowPass}));
 await writeFile(out+"/metrics.json",JSON.stringify({samples,errors,external,shots,movement,species},null,2));
 assert(z.resourcePass);if(variant==="after")assert(end.mappedActive.length>0,"No textured surface submitted");
}
try{
 for(const [label,room,x,z] of targets){
  for(let pass=1;pass<=2;pass++){
   const order=pass===1?variants:[...variants].reverse();
   for(const [variant,url,sha] of order){
    const priorSample=samples.some(a=>a.variant===variant&&a.label===label&&a.pass===pass);const movementNeeded=variant==="after"&&label==="estufa"&&pass===2&&!movement.some(a=>a.variant===variant&&a.label===label);if(priorSample&&!movementNeeded)continue;
    const ctx=await browser.newContext({viewport:{width:1280,height:720},deviceScaleFactor:1});const p=await ctx.newPage();
    try{
     p.on("pageerror",e=>errors.push({variant,label,pass,error:e.message}));p.on("console",m=>{if(m.type()==="error")errors.push({variant,label,pass,error:m.text()});});p.on("response",r=>{if(r.status()>=400)errors.push({variant,label,pass,error:"HTTP "+r.status()+" "+r.url()});});p.on("request",r=>{if(!r.url().startsWith("blob:")&&!r.url().startsWith("data:")&&new URL(r.url()).origin!==new URL(url).origin)external.push({variant,label,pass,url:r.url()});});
     await p.addInitScript(({story,wallet})=>{const q=new URL(location.href).searchParams,room=q.get("room"),x=Number(q.get("x")),z=Number(q.get("z"));localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x,z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet});
     const dest=new URL(url);dest.searchParams.set("room",room);dest.searchParams.set("x",x);dest.searchParams.set("z",z);await p.goto(dest.href,{waitUntil:"domcontentloaded"});
     await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room===room&&d.frameCount>5&&!d.paused&&!d.dialogOpen;},room,{timeout:60000,polling:100});await waitMovementReady(p);
     const pos=await p.evaluate(()=>window.__auroraDebug.player.position.asArray());assert(Math.hypot(pos[0]-x,pos[2]-z)<.15,"Invalid fixture "+label);
     assert((await p.locator("#buildCommit").innerText()).includes(sha),"wrong build");
     if(await p.locator("#technicalHud").evaluate(e=>e.open))await p.locator("#technicalHudToggle").click();
     // Switch by the public gameplay camera control, not engine internals.
     await p.locator("#renderCanvas").focus();await p.keyboard.press("c");
     await p.waitForFunction(()=>{const q=window.__auroraDebug.getCameraModeStatus();return q.mode==="near"&&!q.transition;},undefined,{timeout:30000,polling:100});
     if(variant==="after"&&pass===1){
      const a=await p.evaluate(()=>{const d=window.__auroraDebug,s=d.scene,n=s.meshes.find(m=>m.name.endsWith("canônicos próximos")),f=s.meshes.find(m=>m.name.endsWith("canônicos distantes")),p=s.meshes.find(m=>m.name.endsWith("pólen ornamental"));return {near:n?.getLOD(s.activeCamera)===n,far:f?.isPickable,texture:n?.material?.diffuseTexture?.name,positions:Array.from(n?.getVerticesData("position")??[]),pollen:p?.isEnabled(),pollenCount:p?.thinInstanceCount};});
      assert(a.near&&a.texture==="Aurora • espécies botânicas atlas"&&a.far===false);
      await p.waitForFunction(old=>{const n=window.__auroraDebug.scene.meshes.find(m=>m.name.endsWith("canônicos próximos")),v=n?.getVerticesData("position");return v?.some((n,i)=>Math.abs(n-old[i])>.001);},a.positions,{timeout:15000,polling:100});
      const after=await p.evaluate(()=>{const s=window.__auroraDebug.scene,p=s.meshes.find(m=>m.name.endsWith("pólen ornamental"));return {visible:p.isEnabled(),count:p.thinInstanceCount,lights:window.__auroraDebug.telemetry().activeLights};});assert(after.visible&&after.count===10&&after.lights<=3);species.push({variant,phase:"near-petals-and-pollen",visible:after.visible,count:after.count,texture:a.texture});
     }
     if(!priorSample)await windowProbe(p,variant,label,pass);
     if(pass===1&&!priorSample){
      await p.setViewportSize({width:1920,height:1080});await premiumCapture(p,variant+"-"+label);
      const file=out+"/"+variant+"-"+label+".png",bytes=await readFile(file),meta=JSON.parse(await readFile(file.replace(".png",".json"),"utf8"));
      assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20),meta.render.width,meta.render.height],[1920,1080,1920,1080]);shots.push({variant,label,file,meta});

     }
     if(movementNeeded){
       await p.locator("#renderCanvas").focus();const start=await p.evaluate(()=>window.__auroraDebug.player.position.asArray());await p.keyboard.down("w");try{await p.waitForFunction(a=>{const z=window.__auroraDebug.player.position;return Math.hypot(z.x-a[0],z.z-a[2])>.65;},start,{timeout:45000,polling:100});}finally{await p.keyboard.up("w");}
       const end=await p.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position;return {position:p.asArray(),blocked:d.getGardenProbe(p.x,p.z).blocked};});assert.equal(end.blocked,false);
       const prior=await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus().zoom);await p.locator("#renderCanvas").hover({position:{x:640,y:360}});await p.mouse.wheel(0,-230);await p.waitForFunction(zoom=>Math.abs(window.__auroraDebug.getCameraModeStatus().zoom-zoom)>.001,prior,{timeout:15000});
       const zoom=await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus().zoom);movement.push({variant,label,start,end,zoomBefore:prior,zoomAfter:zoom});
       await p.keyboard.press("c");
       // First isolate the public camera mode switch; then independently
       // verify physical distance LOD and absence of the pollen pool.
       try{
        await p.waitForFunction(()=>{const q=window.__auroraDebug.getCameraModeStatus();return q.mode==="classic"&&!q.transition;},undefined,{timeout:30000});
        const classic=await lodSnapshot(p);species.push({variant,phase:"classic-camera-after-switch",...classic});
        assert.equal(classic.projection,1);assert(classic.distance>12,"Classic test fixture must be physically farther than the 12m LOD threshold");
        await p.waitForFunction(()=>{const d=window.__auroraDebug,s=d.scene,n=s.meshes.find(m=>m.name.endsWith("canônicos próximos")),f=s.meshes.find(m=>m.name.endsWith("canônicos distantes")),m=s.meshes.find(m=>m.name.endsWith("pólen ornamental"));return n.getLOD(s.activeCamera)===f&&!m.isEnabled();},undefined,{timeout:30000});
        species.push({variant,phase:"classic-far-lod-pollen-disabled",passed:true,...await lodSnapshot(p)});
       }catch(error){species.push({variant,phase:"classic-far-lod-failed",error:String(error),...await lodSnapshot(p)});throw error;}

     }
    }finally{await ctx.close();}
   }
  }
 }
 // Two inspect positions, same saves in both builds; user camera orbit
 // aims toward the actual left/right existing bench. No direct camera writes.
 for(const [variant,url,sha] of variants){
  const ctx=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1});const p=await ctx.newPage();
  try{
   p.on("pageerror",e=>errors.push({variant,error:e.message}));p.on("console",m=>{if(m.type()==="error")errors.push({variant,error:m.text()});});p.on("response",r=>{if(r.status()>=400)errors.push({variant,error:"HTTP "+r.status()+" "+r.url()});});p.on("request",r=>{if(!r.url().startsWith("blob:")&&!r.url().startsWith("data:")&&new URL(r.url()).origin!==new URL(url).origin)external.push({variant,url:r.url()});});
   await p.addInitScript(({story,wallet})=>{const q=new URL(location.href).searchParams;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"garden",x:Number(q.get("x")),z:Number(q.get("z"))}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));localStorage.removeItem("aurora-camera-preferences-v1");},{story,wallet});
   for(const [label,x,z,sign] of [["lumifolha-brumavinco",-1.5,-15.185,-1],["lirio-lavanda",1.5,-15.185,1]]){
    if(shots.some(s=>s.variant===variant&&s.label===label))continue;
    const dest=new URL(url);dest.searchParams.set("x",x);dest.searchParams.set("z",z);await p.goto(dest.href,{waitUntil:"domcontentloaded"});
    await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room==="garden"&&d.frameCount>5&&!d.paused&&!d.dialogOpen;},undefined,{timeout:60000});await waitMovementReady(p);
    const restored=await p.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position;return {x:p.x,z:p.z,blocked:d.getGardenProbe(p.x,p.z).blocked};});assert(!restored.blocked&&Math.hypot(restored.x-x,restored.z-z)<.15);
    assert((await p.locator("#buildCommit").innerText()).includes(sha));
    if(await p.locator("#technicalHud").evaluate(e=>e.open))await p.locator("#technicalHudToggle").click();
    await p.locator("#renderCanvas").focus();if(await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus().mode)!=="near")await p.keyboard.press("c");
    await p.waitForFunction(()=>{const q=window.__auroraDebug.getCameraModeStatus();return q.mode==="near"&&!q.transition;},undefined,{timeout:30000});
    await p.keyboard.press("r");const prior=await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus());
    await p.locator("#renderCanvas").hover({position:{x:960,y:540}});await p.mouse.down();await p.mouse.move(960+sign*140,515,{steps:1});await p.mouse.move(960+sign*280,490,{steps:1});await p.mouse.up();await p.mouse.wheel(0,-180);
    await p.waitForFunction(prior=>{const q=window.__auroraDebug.getCameraModeStatus();return q.mode==="near"&&Math.abs(q.alpha-prior.alpha)>.5&&q.zoom>1.05;},prior,{timeout:15000});const cam=await p.evaluate(()=>window.__auroraDebug.getCameraModeStatus());
    await premiumCapture(p,variant+"-"+label);const file=out+"/"+variant+"-"+label+".png",bytes=await readFile(file),meta=JSON.parse(await readFile(file.replace(".png",".json"),"utf8"));assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20),meta.render.width,meta.render.height],[1920,1080,1920,1080]);shots.push({variant,label,file,meta,publicCamera:cam});
   }
  }finally{await ctx.close();}
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);assert.equal(samples.length,4);assert(samples.every(s=>s.windowPass),"At least one unmodified FPS/RAF/visibility/resource window failed");console.log("MAGICAL_SPECIMEN_REAL_WEBGL_ALTERNATED_CLOSE_COMPARISON_RESOURCE_RESULT",JSON.stringify({windows:samples.map(s=>({variant:s.variant,label:s.label,pass:s.pass,passed:s.windowPass})),shots:shots.length,movement}));
}finally{await writeFile(out+"/metrics.json",JSON.stringify({samples,errors,external,shots,movement,species},null,2));await browser.close();}
