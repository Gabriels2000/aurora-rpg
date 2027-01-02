import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM?{executablePath:process.env.AURORA_CHROMIUM}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[];
function observe(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});}
async function ready(page){await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraAssetStatus?.().metadataLoaded,undefined,{timeout:90000,polling:100});}
async function state(page){
  return page.evaluate(()=>{
    const d=window.__auroraDebug,s=d.camera.getScene(),meshes=s.meshes.filter(m=>m.name.startsWith("Aurora First Light |"));
    return {assets:window.__auroraAssetStatus(),telemetry:d.telemetry(),meshes:meshes.map(m=>({name:m.name,enabled:m.isEnabled(),pickable:m.isPickable,collision:m.checkCollisions,frozen:m.isWorldMatrixFrozen,matFrozen:m.material.isFrozen,indices:m.getTotalIndices(),zMax:m.getBoundingInfo().boundingBox.maximumWorld.z,facadeZMax:m.metadata?.facadeZMax,terrain:m.metadata?.terrainBounds})),room:d.room,route:[10,8,5,2,0,-3,-6,-8,-10.8].map(z=>[z,d.getCollisionProbe(0,z)])};
  });
}
async function capture(page,name){if(process.env.AURORA_CAPTURE_DIR)await page.screenshot({path:process.env.AURORA_CAPTURE_DIR+"/"+name+".png"});}
async function approach(page){await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(0,0,-9.5);d.collider.position.set(0,.86,-9.5);d.camera.target.set(0,1.05,-9.5);});await page.waitForFunction(()=>window.__auroraDebug?.getNearbyActor()==="portal");await page.waitForTimeout(800);}
try{
 const desktop=await browser.newPage({viewport:{width:1280,height:720}});observe(desktop);await ready(desktop);
 let s=await state(desktop);
 assert.equal(s.meshes.length,2);assert.equal(s.assets.courtyardDrawCalls,25);assert(s.assets.courtyardTriangles<=60000);
 for(const m of s.meshes){assert(m.enabled&&m.frozen&&m.matFrozen&&!m.pickable&&!m.collision);assert(m.facadeZMax<-12.2,"original facade ornament extends into playable area");
   assert(Array.isArray(m.terrain));
   for(const b of m.terrain){
     const clear=b.maxX<=-12.05||b.minX>=12.05||b.maxZ<=-12.05||b.minZ>=13.05;
     if(b.kind==="edge")assert(clear,"solid terrain intersects original walkable rectangle");
     else if(b.kind==="moss")assert(b.maxY<=.026,"moss lawn relief is not flush");
     else if(b.kind==="base")assert(b.maxY<=-.02,"foundation above playable terrain");
     else assert.fail("unknown terrain kind");
   }}
 assert(s.meshes.reduce((n,m)=>n+m.terrain.length,0)>50,"terrain bounds must be populated");
 assert(s.route.every(([,probe])=>!probe.blocked),"existing spawn-portal path must remain clear");
 // The original southern edge is now a physical connection with the
 // extended courtyard. Keep side walls, closed garden gate, legacy carriage
 // and true southern perimeter solid; require a real walkable new approach.
 const edgeProbes=await desktop.evaluate(()=>{const d=window.__auroraDebug;return [[12.01,0],[-12.01,0],[0,15],[9.5,12.17],[0,58.7],[7.55,15.5]].map(([x,z])=>({x,z,...d.getCollisionProbe(x,z)}))});
 assert(edgeProbes.slice(0,5).every(p=>p.blocked)&&!edgeProbes[5].blocked,"side walls, closed garden gate, legacy carriage, new perimeter and alameda approach must be coherent: "+JSON.stringify(edgeProbes));
 assert.equal(edgeProbes[3].obstacleId,"garden-gate","gate collider must block the real closed portal");
 const gateApproach=await desktop.evaluate(()=>window.__auroraDebug.getCollisionProbe(9.5,10.1));
 assert(!gateApproach.blocked,"existing Gardens arrival anchor must remain clear");
 const start=await desktop.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
 await desktop.keyboard.down("w");await desktop.waitForFunction(start=>{const p=window.__auroraDebug.player.position;return Math.hypot(p.x-start.x,p.z-start.z)>.55},start,{timeout:15000});await desktop.keyboard.up("w");
 await approach(desktop);await capture(desktop,"courtyard-facade-desktop");
 await desktop.keyboard.press("e");await desktop.locator("#dialogClose").click();assert.equal(await desktop.evaluate(()=>window.__auroraDebug.getQuestStep()),1);
 console.log("COURTYARD_FACADE_BUDGET_AND_PORTAL_PASS",JSON.stringify({...s,meshes:s.meshes.map(({terrain,...m})=>({...m,terrainParts:terrain.length}))}));await desktop.close();
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});observe(mobile);await ready(mobile);await approach(mobile);await capture(mobile,"courtyard-facade-portrait");
 await mobile.setViewportSize({width:844,height:390});await mobile.waitForTimeout(1000);await capture(mobile,"courtyard-facade-landscape");assert.equal((await state(mobile)).meshes.length,2);await mobile.close();
 const hall=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});observe(hall);
 await hall.addInitScript(()=>{localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await ready(hall);await hall.waitForFunction(()=>window.__auroraDebug?.room==="hall");const indoor=await state(hall);assert(indoor.meshes.every(m=>!m.enabled));await hall.close();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("COURTYARD_FACADE_MOBILE_ROTATION_AND_INDOOR_DISABLED_PASS");
}finally{await browser.close();}
