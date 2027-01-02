// Controlled *software Chromium* visual evidence, never a physical-phone FPS test.
// Fixtures are confined to fresh browser contexts. They don't modify game code,
// persisted real-user saves, or production. New content without a baseline is
// listed separately instead of generating synthetic "before" screenshots.
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {resolve} from "node:path";
import {chromium} from "playwright";
const url=process.env.AURORA_VISUAL_URL||"http://127.0.0.1:4173/";
const out=resolve(process.env.AURORA_CAPTURE_DIR||"visual-audit");
const baseline=process.env.AURORA_VISUAL_BASELINE||"candidate";
const shared=baseline!=="candidate";
const legacyLive=baseline==="33a2f90";
const mobileOnly=process.env.AURORA_VISUAL_MOBILE_ONLY==="1";
const supplement=process.env.AURORA_VISUAL_SUPPLEMENT==="1";
const residenceAudit=process.env.AURORA_VISUAL_RESIDENCES==="1";
const allRoomAudit=process.env.AURORA_VISUAL_ALL_ROOMS==="1";
const dpr=Number(process.env.AURORA_VISUAL_DPR||".65");
assert(dpr>=.25&&dpr<=1);
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM?{executablePath:process.env.AURORA_CHROMIUM}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const shots=[],errors=[],external=[];
const story={version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
if(!shared) {
 const {grantAcademicAccess,emptyAcademicAccess,ACADEMIC_ACCESS_EVENTS}=await import("./src/academic-access.js");
 let access=emptyAcademicAccess();
 const state={...story,prepared:true,cutsceneCompleted:true};
 for(const [sectorId,actorId] of allRoomAudit?ACADEMIC_ACCESS_EVENTS.map(e=>[e.source,e.actor]):[["academic-floor-2","academic-info-orientacao_academica"],["academic-floor-6","academic-info-biblioteca_central"]]){
  const grant=grantAcademicAccess(access,state,{sectorId,actorId});assert(grant.changed,"invalid academic preview fixture");access=grant.progress;
 }
 story.academicAccess=access;
}
async function open(room,x,z,{mobile=false,fresh=false,storyOverride={}}={}){
 const context=await browser.newContext({viewport:mobile?{width:390,height:844}:{width:1280,height:720},deviceScaleFactor:1,isMobile:mobile,hasTouch:mobile});
 const page=await context.newPage();
 page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
 page.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
 if(!fresh)await page.addInitScript(({room,x,z,story,wallet})=>{
   localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x,z}));
   localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));
 },{room,x,z,story:{...story,...storyOverride},wallet});
 await page.goto(url,{waitUntil:"domcontentloaded"});
 await page.waitForFunction(room=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===room&&d.frameCount>3},room,{timeout:90000,polling:100});
 // Freeze only camera projection and controlled screenshot resolution, not
 // character animation, world state, lighting, render quality, or simulation.
 await page.evaluate(dpr=>{
   const d=window.__auroraDebug,s=d.camera.getScene(),engine=s.getEngine();
   const set=()=>{if(Math.abs(engine.getHardwareScalingLevel()-1/dpr)>.001)engine.setHardwareScalingLevel(1/dpr)};
   set();s.onBeforeRenderObservable.add(set);
 },dpr);
 return {page,context};
}
async function capture(page,id,room,{x,z,alpha=Math.PI/2-.16,beta=.94,half=10,targetY=2.25,hero=false,moving=false,lookX=x,lookZ=z,overlay=false}={}){
 await page.evaluate(({x,z,alpha,beta,half,targetY,hero,lookX,lookZ,overlay})=>{
  const d=window.__auroraDebug,s=d.camera.getScene(),c=d.camera,engine=s.getEngine();
  if(window.__auditCameraObserver)s.onBeforeRenderObservable.remove(window.__auditCameraObserver);
  d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);
  if(hero)d.player.rotation.y=0;
  const lock=()=>{c.alpha=alpha;c.beta=beta;c.target.set(lookX,targetY,lookZ);
   const a=engine.getRenderWidth()/engine.getRenderHeight();c.orthoTop=half;c.orthoBottom=-half;c.orthoLeft=-half*a;c.orthoRight=half*a;};
  lock();window.__auditCameraObserver=s.onBeforeRenderObservable.add(lock);
  // Hide the game HUD only in art-review shots; dedicated mobile/gameplay
  // screenshots retain all actual UI. No game CSS source changes.
  document.getElementById("auditVisualStyle")?.remove();
  if(!overlay){const style=document.createElement("style");style.id="auditVisualStyle";style.textContent="body > :not(#game):not(canvas):not(script):not(style) {visibility:hidden!important;}";document.head.appendChild(style);}
 },{x,z,alpha,beta,half,targetY,hero,lookX,lookZ,overlay});
 if(moving){await page.keyboard.down("w");await page.waitForFunction(()=>window.__auroraAnimations?.Walk?.isPlaying,undefined,{timeout:20000});}
 const start=await page.evaluate(()=>window.__auroraDebug.frameCount);
 await page.waitForFunction(start=>window.__auroraDebug.frameCount>=start+2,start,{timeout:30000,polling:100});
 const record=await page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,s=c.getScene(),e=s.getEngine(),t=d.telemetry?.();return {room:d.room,position:{x:d.player.position.x,z:d.player.position.z},camera:{alpha:c.alpha,beta:c.beta,half:c.orthoTop,target:{x:c.target.x,y:c.target.y,z:c.target.z}},quality:t?.qualityPreset??document.querySelector("#qualityStatus")?.textContent,render:{width:e.getRenderWidth(),height:e.getRenderHeight(),dpr:1/e.getHardwareScalingLevel()},lights:s.lights.filter(l=>l.isEnabled()).map(l=>({name:l.name,intensity:l.intensity,color:l.diffuse.asArray()})),telemetry:t??null,visualFace:d.visualFaceDirection,walk:window.__auroraAnimations?.Walk?.isPlaying,build:document.querySelector("#buildSha")?.textContent??null};});
 assert.equal(record.room,room);assert(Math.abs(record.render.dpr-dpr)<.01);
 if(moving)assert(record.walk);
 await page.screenshot({path:resolve(out,id+".png")});
 if(moving)await page.keyboard.up("w");
 shots.push({id,baseline,software:true,controlledDpr:dpr,...record});console.log("CAPTURE",baseline,id,record.render.width,record.render.height);
}
async function withRoom(room,x,z,callback,opts){let {page,context}=await open(room,x,z,opts);try{await callback(page);}finally{await context.close();}}
try {
 if(allRoomAudit){
  assert(!shared,"all constructed academic rooms are candidate-only");
  const {academicSectors,academicPlan,canRestoreAcademicPosition}=await import("./src/academic-sectors.js");
  const {academicStateFromSave}=await import("./src/academic-access.js");
  const state=academicStateFromSave(story,wallet);
  for(const sector of academicSectors){
   const plan=academicPlan(sector.id,state);assert(plan.accessible);
   await withRoom(sector.id,plan.entry.x,plan.entry.z,async page=>{
    for(const [index,room] of plan.rooms.entries()){
     // Inspection of a locked room only moves the camera. Do not put the
     // protagonist inside a room whose access has not been legitimately earned.
     let point=plan.entry;
     if(!room.locked){
      point=[[room.x,room.z],[room.x+1,room.z],[room.x-1,room.z],[room.x,room.z+1],[room.x,room.z-1]].map(([x,z])=>({x,z})).find(p=>canRestoreAcademicPosition(sector.id,p.x,p.z,state))||point;
     }
     await capture(page,sector.id+"-"+String(index+1).padStart(2,"0")+"-"+room.id,sector.id,{x:point.x,z:point.z,lookX:room.x,lookZ:room.z,half:room.wide?13:8,targetY:2,beta:1.08});
     Object.assign(shots.at(-1),{academicRoom:room.id,academicLabel:room.label,locked:room.locked,inspectionOnly:room.locked});
    }
   });
  }
  assert.equal(shots.length,52);
 } else if(residenceAudit){
  assert(!shared,"private wing captures exist only in the candidate");
  for(const house of ["Aurora","Brumafria","Raizalta"]){
   const room="residence-"+house.toLowerCase();
   await withRoom(room,0,-6.75,p=>capture(p,house+"-common",room,{x:0,z:-6.75,half:10.5,targetY:2.2,beta:1.08}),{storyOverride:{selectedHouse:house}});
   for(const [wing,sign] of [["feminina",-1],["masculina",1]]){
    await withRoom(room,sign*15.4,3.15,p=>capture(p,house+"-"+wing,room,{x:sign*15.4,z:3.15,lookX:sign*16.7,lookZ:3.15,half:10.5,targetY:2.0,beta:1.08}),{storyOverride:{selectedHouse:house,housingWing:wing}});
   }
  }
 } else if(supplement){
  assert(!shared,"supplements only exist in the candidate");
  await withRoom("residence-aurora",15.4,3.15,p=>capture(p,"18-private-dormitory","residence-aurora",{x:15.4,z:3.15,lookX:16.7,lookZ:3.15,half:10.5,targetY:2.0,beta:1.08}),{storyOverride:{housingWing:"masculina"}});
  await withRoom("academic-floor-4",-12.15,-8.6,async p=>{
    const {LESSONS}=await import("./src/lesson-engine.js");
    await p.locator("#todayToggle").click();await p.locator("#lessonOpen").click();await p.locator('[data-lesson-id="y1_magia_01"]').click();
    for(const stage of LESSONS.find(l=>l.id==="y1_magia_01").stages){
      if(stage.type==="dialogue")await p.locator('[data-lesson-action="continue"]').click();
      else for(const id of stage.order)await p.locator('[data-lesson-action="'+id+'"]').click();
    }
    await p.locator('[data-lesson-action="back"]').click();await p.locator('[data-lesson-id="y1_magia_02"]').click();
    for(let n=0;n<3;n++)await p.locator('[data-lesson-action="continue"]').click();
    await p.locator(".magic-practice-svg").waitFor({state:"visible"});
    await p.screenshot({path:resolve(out,"19-magic-simulation-ui.png")});
    shots.push({id:"19-magic-simulation-ui",baseline,software:true,room:"academic-floor-4",ui:true,controlledDpr:dpr});
    console.log("CAPTURE",baseline,"19-magic-simulation-ui");
  });
 } else {
 if(!mobileOnly){
 await withRoom("court",0,10,async p=>{
  await capture(p,"01-court-overview","court",{x:0,z:10,lookX:0,lookZ:-1,half:20,targetY:3.0,beta:1.06});
  await capture(p,"02-facade","court",{x:0,z:-9.5,lookX:0,lookZ:-12.4,half:7.5,targetY:4.4,beta:1.22,alpha:Math.PI/2});
  await capture(p,"03-protagonist-front","court",{x:0,z:10,half:2.15,targetY:1.2,alpha:Math.PI/2,beta:1.08,hero:true});
  await capture(p,"04-protagonist-three-quarter","court",{x:0,z:10,half:2.15,targetY:1.2,alpha:Math.PI/4,beta:1.08,hero:true});
  await capture(p,"05-protagonist-moving","court",{x:0,z:9.5,half:3.3,targetY:1.25,alpha:Math.PI/2,beta:1.03,moving:true});
 },{fresh:true});
 await withRoom("hall",0,-15.7,async p=>{
  await capture(p,"06-ground-floor","hall",{x:0,z:-18.8,half:13,targetY:2.2,beta:1.08});
  await capture(p,"07-grand-stairs","hall",{x:0,z:-52.5,half:9.6,targetY:2.5,beta:1.08});
  await capture(p,"08-galleries","hall",{x:-25.7,z:-50.5,half:10.8,targetY:2.0,beta:1.08});
 });
 if(!legacyLive){
 await withRoom("residence-aurora",0,-6.75,p=>capture(p,"09-dormitory","residence-aurora",{x:0,z:-6.75,half:10.5,targetY:2.2,beta:1.08}));
 await withRoom("garden",0,5.25,p=>capture(p,"10-greenhouses-and-bridges","garden",{x:0,z:5.25,lookX:0,lookZ:0,half:17,targetY:2.2,beta:1.08}));
 }
 if(!shared){
  await withRoom("academic-floor-2",0,-37,p=>capture(p,"11-banquet","academic-floor-2",{x:0,z:-38,half:14,targetY:2.0,beta:1.08}));
  await withRoom("academic-floor-6",0,-37,p=>capture(p,"12-library","academic-floor-6",{x:0,z:-37,half:14,targetY:2.0,beta:1.08}));
  await withRoom("academic-library-mezzanine",0,-8,p=>capture(p,"13-library-mezzanine","academic-library-mezzanine",{x:0,z:-8,half:10,targetY:2.0,beta:1.08}));
  await withRoom("academic-floor-4",-12.15,-8.6,async p=>{
   await capture(p,"14-magic-classroom","academic-floor-4",{x:-12.15,z:-8.6,half:9,targetY:2.2,beta:1.08});
   await p.evaluate(()=>document.getElementById("auditVisualStyle")?.remove());
   // Genuine user interface (not a separately generated illustration).
   await p.locator("#todayToggle").click();await p.locator("#lessonOpen").click();
   await p.locator('[data-lesson-id="y1_magia_01"]').click();await p.locator('[data-lesson-action="continue"]').first().click();
   await p.screenshot({path:resolve(out,"15-magic-learning-ui.png")});
   shots.push({id:"15-magic-learning-ui",baseline,software:true,room:"academic-floor-4",ui:true,controlledDpr:dpr});
   console.log("CAPTURE",baseline,"15-magic-learning-ui");
  });
 }
 }
 await withRoom("court",0,10,async p=>{
  await capture(p,"16-mobile-hud-portrait","court",{x:0,z:10,half:10.4,targetY:2.25,beta:.94,overlay:true});
  await p.setViewportSize({width:844,height:390});
  await capture(p,"17-mobile-hud-landscape","court",{x:0,z:10,half:9.2,targetY:2.25,beta:.94,overlay:true});
 },{mobile:true,fresh:true});
 }
}finally{
 await writeFile(resolve(out,"manifest.json"),JSON.stringify({baseline,url,software:true,shots,errors,external,newScenesWithoutBaseline:shared?[...(legacyLive?["09-dormitory","10-greenhouses-and-bridges"]:[]),"11-banquet","12-library","13-library-mezzanine","14-magic-classroom","15-magic-learning-ui"]:[]},null,2));
 await browser.close();
}
assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
console.log("AURORA_VISUAL_REGRESSION_CAPTURE_PASS",baseline,shots.length);
