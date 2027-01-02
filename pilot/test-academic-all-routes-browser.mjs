// Real browser route audit with canonical authorized save fixture.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {ACADEMIC_ACCESS_EVENTS,emptyAcademicAccess,grantAcademicAccess,academicStateFromSave} from "./src/academic-access.js";
import {academicSectors,academicPlan,academicArrivalPosition} from "./src/academic-sectors.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const page=await context.newPage(),errors=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
let access=emptyAcademicAccess();for(const e of ACADEMIC_ACCESS_EVENTS){const updated=grantAcademicAccess(access,{...story,prepared:true},{sectorId:e.source,actorId:e.actor});assert(updated.changed);access=updated.progress;}
story.academicAccess=access;const state=academicStateFromSave(story,wallet);
async function ready(room){await page.waitForFunction(r=>window.__auroraAssetStatus?.().metadataLoaded&&window.__auroraDebug?.room===r&&!window.__auroraDebug.paused&&(r==="hall"||window.__auroraDebug.getSectorStatus().activeSectorId===r),room,{timeout:90000});}
async function near(id,x,z){await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z)},{x,z});await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:30000});await page.locator("#touchInteract").tap();}
async function returnFrom(id){await near("academic-return",-2.25,5.6);const def=academicSectors.find(s=>s.id===id);const target=def.parent??"hall";await ready(target);assert.equal(await page.evaluate(()=>window.__auroraDebug.getSectorStatus().lastAcademicDisposal.remainingChildren),0);if(def.parent){const point=academicArrivalPosition(def.parent,id,state);const actual=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));assert(Math.hypot(actual.x-point.x,actual.z-point.z)<.1,"Annex returned to wrong stair");}}
try{
 await page.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-53.2}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet});
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready("hall");
 let count=0;for(const sector of academicSectors.filter(s=>!s.parent)){
  await near("grand-stairs",0,-53.2);await page.locator('[data-academic-sector="'+sector.id+'"]').tap();await ready(sector.id);count++;
  assert((await page.evaluate(()=>window.__auroraDebug.getSectorStatus().loaded)));
  const plan=academicPlan(sector.id,state);for(const annex of academicSectors.filter(s=>s.parent===sector.id)){
    const actor=plan.actors.find(a=>a.destination===annex.id&&a.kind==="link");assert(actor,"Missing physical annex route");
    await near(actor.id,actor.x,actor.z);await ready(annex.id);count++;await returnFrom(annex.id);
  }
  await returnFrom(sector.id);console.log("ACADEMIC_CONNECTED_ROUTE_PASS",sector.id);
 }
 assert.equal(count,academicSectors.length);assert.deepEqual(errors,[]);
 console.log("ACADEMIC_ALL_12_SECTOR_ENTRANCES_EXITS_PARENT_RETURN_PASS",count);
}finally{await browser.close();}
