// Sustained single-page sector transition stress. Reposition only at real
// interaction anchors, then activate the same UI/keyboard routes as the player.
// No direct scene loading, no new game systems, no physical device FPS claim.
import assert from "node:assert/strict";
import {writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {performance} from "node:perf_hooks";
import {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicSectors,academicPlan} from "./src/academic-sectors.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";
const duration=Math.max(40,Number(process.env.AURORA_SOAK_SECONDS||1200));
const output=process.env.AURORA_SOAK_REPORT||"../artifacts/aurora-sector-soak.json";
const executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const samples=[],errors=[],external=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});
const began=performance.now();
const allSectors=process.env.AURORA_SOAK_ALL_SECTORS==="1";
const seedStory={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const seedWallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
if(allSectors){let access=emptyAcademicAccess();for(const e of ACADEMIC_ACCESS_EVENTS){const result=grantAcademicAccess(access,{...seedStory,prepared:true},{sectorId:e.source,actorId:e.actor});assert(result.changed);access=result.progress;}seedStory.academicAccess=access;}
const state=academicStateFromSave(seedStory,seedWallet);

async function ready(room){await page.waitForFunction(room=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===room&&!d.paused&&(room==="court"||d.getSectorStatus().loaded)},room,{timeout:90000,polling:100});}
async function near(actor,x,z){await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z)},{x,z});await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor,{timeout:30000});await page.locator("#touchInteract").tap();}
async function record(room,started){
 await ready(room);const initialFrame=await page.evaluate(()=>window.__auroraDebug.frameCount);await page.waitForFunction(frame=>window.__auroraDebug.frameCount>=frame+3&&window.__auroraDebug.scene.getActiveMeshes().length>0,initialFrame,{timeout:30000,polling:100});
 const data=await page.evaluate(()=>{const d=window.__auroraDebug,s=d.scene,t=d.telemetry(),status=d.getSectorStatus();return {room:d.room,meshCount:s.meshes.length,materialCount:s.materials.length,textureCount:s.textures.length,geometryCount:s.geometries.length,heapBytes:performance.memory?.usedJSHeapSize??null,telemetry:t,sector:status,save:JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))?.registration}});
 assert.equal(data.room,room);assert.equal(data.save,5);assert(data.telemetry.activeLights<=3);assert(data.telemetry.drawCalls===null||data.telemetry.drawCalls<=150);assert(data.telemetry.estimatedSceneResourceMiB<=105);
 for(const [key,disposal] of Object.entries(data.sector))if(key.startsWith("last")&&disposal?.disposed)assert.equal(disposal.remainingChildren??0,0,"Leaked sector children: "+key);
 samples.push({...data,seconds:((performance.now()-began)/1000).toFixed(2),loadingMs:Math.round(performance.now()-started)});
 await writeFile(output,JSON.stringify({duration,samples,errors,external},null,2));
 console.log("SOAK_SAMPLE",room,samples.length,data.meshCount,data.materialCount,data.textureCount,data.telemetry.estimatedSceneResourceMiB,data.telemetry.drawCalls);
}
async function hop(room,fn){const t=performance.now();await fn();await record(room,t);}
try{
 await page.addInitScript(({seedStory,seedWallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:10}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(seedStory));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(seedWallet));},{seedStory,seedWallet});
 await page.goto(url,{waitUntil:"domcontentloaded"});await record("court",began);
 let cycles=0;
 do{
  await hop("garden",()=>near("garden-gate",9.5,10.85));
  await hop("court",()=>near("garden-return",0,6.2));
  await hop("hall",()=>near("portal",0,-9.35));
  await hop("residence-aurora",async()=>{await near("grand-stairs",0,-53.2);await page.locator('[data-residence="aurora"]').tap()});
  await hop("hall",()=>near("residence-exit",0,7.5));
  if(allSectors){
    for(const sector of academicSectors.filter(s=>!s.parent)){
      await hop(sector.id,async()=>{await near("grand-stairs",0,-53.2);await page.locator('[data-academic-sector="'+sector.id+'"]').tap()});
      const plan=academicPlan(sector.id,state);
      for(const annex of academicSectors.filter(s=>s.parent===sector.id)){
        const actor=plan.actors.find(a=>a.destination===annex.id&&a.kind==="link");assert(actor);
        await hop(annex.id,()=>near(actor.id,actor.x,actor.z));
        await hop(sector.id,()=>near("academic-return",-2.25,5.6));
      }
      await hop("hall",()=>near("academic-return",-2.25,5.6));
    }
  }else{
  await hop("academic-floor-2",async()=>{await near("grand-stairs",0,-53.2);await page.locator('[data-academic-sector="academic-floor-2"]').tap()});
  if(cycles===0){await near("academic-info-orientacao_academica",-12.15,-8.6);await page.locator("#dialogClose").tap();}
  await hop("academic-floor-4",async()=>{await near("academic-stairs",0,6.7);await page.locator('[data-academic-sector="academic-floor-4"]').tap()});
  await hop("hall",()=>near("academic-return",-2.25,5.6));
  }
  await hop("court",()=>near("exit",0,-10.8));
  cycles++;
 }while((performance.now()-began)/1000<duration);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 const rooms=[...new Set(samples.map(s=>s.room))];
 const stability=rooms.map(room=>{const values=samples.filter(s=>s.room===room);const warm=values.slice(Math.min(2,values.length-1));const keys=["meshCount","materialCount","textureCount","geometryCount"];const limits={meshCount:4,materialCount:2,textureCount:2,geometryCount:4};
  const deltas=Object.fromEntries(keys.map(key=>[key,Math.max(...warm.map(x=>x[key]))-Math.min(...warm.map(x=>x[key]))]));for(const key of keys)assert(deltas[key]<=limits[key],room+" resource growth "+key+" "+deltas[key]);return {room,samples:values.length,deltas};});
 await writeFile(output,JSON.stringify({allSectors,durationSeconds:(performance.now()-began)/1000,cycles,stability,samples,errors,external},null,2));
 console.log("SECTOR_SOAK_RESOURCE_STABILITY_PASS",JSON.stringify({cycles,seconds:(performance.now()-began)/1000,stability}));
}finally{await browser.close()}
