// This integration test uses saved coordinates permitted by real orientation;
// actual walking/collision routes are independently covered by garden/Corujal tests.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {grantAcademicAccess,emptyAcademicAccess} from "./src/academic-access.js";
import {waitMovementReady} from "./movement-ready.mjs";
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173",exe=process.env.AURORA_CHROMIUM_PATH,isWebKit=process.env.AURORA_LESSON_ENGINE==="webkit";
const browser=isWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const grant=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"});
assert(grant.changed);
const seed=({room,x,z,story})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x,z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));};
const errors=[];function watch(p){p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))errors.push(r.url());});}
async function open(room,x,z,story=base){
 const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await ctx.newPage();watch(p);await p.addInitScript(seed,{room,x,z,story});await p.goto(url,{waitUntil:"domcontentloaded"});
 await p.waitForFunction(r=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room===r&&d.getSectorStatus().loaded&&!d.paused;},room,{timeout:90000});
 await waitMovementReady(p);return {ctx,p};
}
const status=p=>p.evaluate(()=>window.__auroraDebug.getAmbientStatus());
async function enable(p){
 assert.equal((await status(p)).contextCount,0);
 // Premium settings retains the same ambient opener inside technical controls.
 if(!await p.locator("#ambientSettingsOpen").isVisible()){
  const settings=p.locator("#technicalHudToggle");await settings.tap();
 }
 await p.locator("#ambientSettingsOpen").tap();await p.locator("#ambientEnable").tap();
 await p.waitForFunction(()=>window.__auroraDebug.getAmbientStatus().contextState==="running");
 await p.locator("#ambientSettingsClose").tap();if(await p.locator("dialog[open]").count())await p.keyboard.press("Escape");
}
async function profile(p,group,kind,included){
 await p.waitForFunction(([g,k,yes])=>{const a=window.__auroraDebug.getAmbientStatus();return a.profile===g&&a.activeLayers.includes(k)===yes&&a.activeSources<=6;},[group,kind,included],{timeout:20000});
 assert.equal((await status(p)).contextCount,1);
}
async function reposition(p,x,y,z){await waitMovementReady(p);await p.evaluate(({x,y,z})=>{const d=window.__auroraDebug;d.player.position.set(x,y,z);d.collider.position.set(x,y+.86,z);d.camera.target.set(x,y+2.25,z);},{x,y,z});}
try{
 const garden=await open("garden",0,-51.05);try{
  await enable(garden.p);await profile(garden.p,"lake","water",true);assert(!(await status(garden.p)).activeLayers.includes("owls"));
  await reposition(garden.p,0,0,-36.3);await profile(garden.p,"reserve","owls",false);
  await reposition(garden.p,-15,0,5.2);await profile(garden.p,"garden","water",false);
 }finally{await garden.ctx.close();}
 const tower=await open("messenger-tower",7,-9,{...base,academicAccess:grant.progress});try{
  await tower.p.waitForFunction(()=>window.__auroraDebug.getCorujalStatus()?.visual?.activeOwls>0);
  await enable(tower.p);await profile(tower.p,"messengerPerches","owls",true);
  assert(!(await status(tower.p)).activeLayers.includes("water"));
  await reposition(tower.p,-7,0,7);await profile(tower.p,"messengerVestibule","owls",false);
  assert.equal(await tower.p.evaluate(()=>window.__auroraDebug.getCorujalStatus().visual.activeOwls),0);
 }finally{await tower.ctx.close();}
 assert.deepEqual(errors,[]);console.log("AMBIENT_ACTUAL_LAKE_SHORE_RESERVE_VISIBLE_OWL_PERCH_AND_VESTIBULE_PROFILE_PASS",isWebKit?"WebKit":"Chromium");
}finally{await browser.close();}
