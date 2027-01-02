import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
const engine=process.env.AURORA_ENGINE==="webkit"?webkit:chromium;
const browser=await engine.launch({headless:true,...(engine===chromium?{args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"],...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{})}:{})});
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const page=await context.newPage(),errors=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
const ready=async p=>p.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.metadataLoaded&&a?.protagonistLoaded&&a?.courtyardLoaded&&!a.fatal&&d?.frameCount>8&&window.__auroraSchoolEvents},null,{timeout:90000});
const snap=p=>p.evaluate(()=>{const d=window.__auroraDebug;return {position:d.player.position.asArray(),step:d.getQuestStep(),collision:d.spawnCollision,room:d.room,events:window.__auroraSchoolEvents.getState().events.year1_arrival_ceremony,story:document.querySelector("#storySummary").textContent};});
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page);
 const initial=await snap(page);assert(Math.abs(initial.position[0])<.1&&Math.abs(initial.position[2]+7.55)<.1);assert(initial.collision.clear);assert.equal(initial.step,0);
 // Legitimate real walk, without setting game state or moving via debug.
 await page.keyboard.down("w");try{await page.waitForFunction(()=>window.__auroraDebug.getQuestStep()===1,null,{timeout:25000});}finally{await page.keyboard.up("w");}
 const arrived=await snap(page);assert.equal(arrived.room,"court");assert.equal(arrived.step,1);assert(arrived.events.completedObjectives.includes("arrive_at_portal"));assert(arrived.story.includes("Elowen"));assert(Math.hypot(arrived.position[0],arrived.position[2]+10.8)<=2.4);
 // An optional examine still displays original text and never advances twice.
 await page.keyboard.press("e");await page.locator("#dialogClose").waitFor({state:"visible"});assert((await page.locator("#dialogText").innerText()).includes("Elowen"));await page.locator("#dialogClose").tap();assert.equal((await snap(page)).step,1);
 await page.reload({waitUntil:"domcontentloaded"});await ready(page);const reloaded=await snap(page);assert.equal(reloaded.step,1);assert.equal(reloaded.room,"court");assert(reloaded.events.completedObjectives.includes("arrive_at_portal"));
 await context.close();
 const legacy=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});const old=await legacy.newPage();await old.addInitScript(()=>localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:10})));await old.goto(url,{waitUntil:"domcontentloaded"});await ready(old);const prev=await snap(old);assert(Math.abs(prev.position[2]-10)<.1);assert.equal(prev.step,0);await legacy.close();
 assert.deepEqual(errors,[]);console.log("INTUITIVE_ARRIVAL_PHYSICAL_WALK_IDEMPOTENCE_LEGACY_SAVE_PASS",{engine:engine===chromium?"Chromium":"WebKit",initial:initial.position,arrived:arrived.position,restored:reloaded.position});
}finally{await browser.close();}
