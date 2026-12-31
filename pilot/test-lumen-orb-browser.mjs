import assert from "node:assert/strict";
import {chromium} from "playwright";
import {LESSONS} from "./src/lesson-engine.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
import {mkdir,writeFile} from "node:fs/promises";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4218",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-lumen-orb";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await context.newPage(),errors=[],external=[],results=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const mastery={version:1,records:Object.fromEntries(LESSONS.filter(l=>/^y1_magia_(0[1-9]|10)$/.test(l.id)).map(l=>[l.id,{stage:l.stages.length,step:0,mistakes:0}]))};
const ready=async room=>{await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===room&&d.frameCount>8&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&!d.paused;},room,{timeout:90000});await waitMovementReady(p);};
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug;return {orb:d.getLumenVisual().orb,lights:d.scene.lights.filter(l=>l.isEnabled()).length,position:d.player.position.asArray(),room:d.room,actor:d.getNearbyActor()};});
const idle=()=>p.waitForFunction(()=>!window.__auroraDebug.getCastPresentation()?.active,null,{timeout:15000});
const orb=active=>p.waitForFunction(active=>{const o=window.__auroraDebug.getLumenVisual().orb;return o.active===active&&o.visible===active;},active,{timeout:15000});
const select=async id=>{await p.locator("#quickSpellToggle").tap();await p.locator('[data-quick-spell="'+id+'"]').tap();};
try{
 // A distinct pre-learning context proves no sustained magical orb on arrival,
 // including after a real attempt to use the public Lumen hotkey.
 const before=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),fresh=await before.newPage();
 try{
  fresh.on("pageerror",e=>errors.push(e.message));fresh.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
  await fresh.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:-5}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:0,registration:0,spellUnlocked:false,litLanterns:[],actionDay:1,actionBlockIndex:0,arrivalDayClosed:false}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
  await fresh.goto(url,{waitUntil:"domcontentloaded"});await fresh.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="court"&&d.frameCount>8&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal&&!d.paused;},null,{timeout:90000});await waitMovementReady(fresh);
  const locked=()=>fresh.evaluate(()=>{const d=window.__auroraDebug,s=d.getLumenVisual();return {orb:s.orb,castVisible:s.visible,plays:s.plays,guide:document.querySelector("#worldGuide")?.textContent,guideHidden:document.querySelector("#worldGuide")?.hidden,unlocked:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")||"{}").spellUnlocked};});
  let q=await locked();assert.equal(q.unlocked,false);assert.equal(q.orb.visibleCount,0);assert.equal(q.orb.active,false);assert.equal(q.castVisible,false);assert.equal(q.plays,0);results.push({stage:"before-learning",...q});
  await fresh.locator("#renderCanvas").focus();await fresh.keyboard.press("1");await fresh.waitForTimeout(350);q=await locked();assert.equal(q.unlocked,false);assert.equal(q.orb.visibleCount,0);assert.equal(q.orb.active,false);assert.equal(q.castVisible,false);assert.equal(q.plays,0);results.push({stage:"before-learning-hotkey-blocked",...q});
  await fresh.screenshot({path:out+"/arrival-no-orb.png"});console.log("LUMEN_PRE_LEARNING_NO_ORB_NO_CAST_PASS");
 }finally{await before.close();}
 await p.addInitScript(mastery=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:-5}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,lessonProgress:mastery}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},mastery);
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready("court");
 await p.locator("#magic").tap();await orb(true);await idle();const a=await read();assert(a.lights<=3);assert.equal(a.orb.newLights,0);assert.equal(a.orb.visibleCount,3);assert.equal(new Set(a.orb.positions.map(p=>p.join(","))).size,3);results.push(a);
 await p.keyboard.down("w");try{await p.waitForFunction(z=>window.__auroraDebug.player.position.z<z-.7,a.position[2],{timeout:18000});}finally{await p.keyboard.up("w");}
 const b=await read();assert(b.orb.active&&b.orb.visible&&b.lights<=3);assert(Math.hypot(b.orb.position[0]-b.position[0],b.orb.position[2]-b.position[2])<=.85);assert.equal(b.orb.visibleCount,3);results.push(b);
 await select("clarus");await p.locator("#magic").tap();await idle();assert((await read()).orb.active);results.push(await read());
 await select("lumen");await p.locator("#magic").tap();await orb(false);await idle();results.push(await read());
 await p.locator("#magic").tap();await orb(true);await idle();
 process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";await p.setViewportSize({width:1920,height:1080});await premiumCapture(p,"lumen-orbe-real");
 await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>{const d=window.__auroraDebug.getCameraModeStatus();return d.mode==="near"&&!d.transition;},null,{timeout:20000});await premiumCapture(p,"lumen-tres-orbes-terceira-pessoa");assert.equal((await read()).orb.visibleCount,3);
 await p.keyboard.press("c");await p.waitForFunction(()=>{const d=window.__auroraDebug.getCameraModeStatus();return d.mode==="classic"&&!d.transition;},null,{timeout:20000});await p.setViewportSize({width:844,height:390});
 await p.keyboard.down("w");try{await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="portal",null,{timeout:30000});}finally{await p.keyboard.up("w");}
 await p.locator("#touchInteract").tap();await ready("hall");await orb(false);results.push(await read());
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("LUMEN_REAL_ORBIT_MOVEMENT_SWITCH_CLARUS_MANUAL_STOP_BRIGHT_HALL_AUTO_STOP_THREE_LIGHTS_PASS");
}finally{await writeFile(out+"/result.json",JSON.stringify({results,errors,external},null,2));await context.close();await browser.close();}
