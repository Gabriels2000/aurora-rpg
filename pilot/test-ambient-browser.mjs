// Real UI and actual device browser audio APIs. Simulated visibility override
// tests the browser event contract; physical playback/battery not certified.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
const url=process.env.AURORA_LESSON_URL||"http://127.0.0.1:4173";
const exe=process.env.AURORA_CHROMIUM_PATH,isWebKit=process.env.AURORA_LESSON_ENGINE==="webkit";
const browser=isWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1"});
const p=await context.newPage(),errors=[];
p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text()+" @ "+m.location().url);});p.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))errors.push("External request "+r.url());});
const state=()=>p.evaluate(()=>window.__auroraDebug.getAmbientStatus());
const ready=room=>p.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.protagonistLoaded&&a?.courtyardLoaded&&!a.fatal&&d?.room===r&&!d.paused&&(r==="court"||d.getSectorStatus().loaded);},room,{timeout:90000});
const within=(key,value)=>p.waitForFunction(([k,v])=>window.__auroraDebug.getAmbientStatus()?.[k]===v,[key,value],{timeout:15000});
async function open(){
 await waitMovementReady(p);if(!await p.locator("#technicalHud").evaluate(el=>el.open))await p.locator("#technicalHudToggle").tap();
 await p.locator("#ambientSettingsOpen").tap();await p.locator("#ambientSettings[open]").waitFor();
 const size=await p.locator("#ambientSettings").boundingBox();const viewport=p.viewportSize();assert(size.x>=0&&size.y>=0&&size.x+size.width<=viewport.width+1&&size.y+size.height<=viewport.height+1,JSON.stringify(size));
 for(const id of ["ambientEnable","ambientMute","ambientSettingsClose"])assert((await p.locator("#"+id).boundingBox()).height>=44);
}
try{
 await p.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;
 localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));
 localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));
 localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready("hall");
 assert.equal((await state()).contextCount,0);assert.equal((await state()).enabled,false);assert.equal((await state()).volume,30);assert.equal((await state()).desiredEnabled,false);assert.equal((await state()).crossfadeSeconds,1.2);
 await open();await p.locator("#ambientVolume").fill("45");assert.equal((await state()).contextCount,0);assert.equal((await state()).volume,45);
 await p.locator("#ambientEnable").tap();await within("contextState","running");await within("profile","hall");assert.equal((await state()).contextCount,1);assert((await state()).activeSources<=3);
 await p.locator("#ambientMute").tap();await within("activeSources",0);assert((await state()).muted);await p.locator("#ambientMute").tap();await within("contextState","running");assert.equal((await state()).contextCount,1);
 await p.locator("#ambientSettingsClose").tap();await waitMovementReady(p);
 await p.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(0,0,-10.8);d.collider.position.set(0,.86,-10.8);d.camera.target.set(0,2.25,-10.8);});
 await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="exit");await p.locator("#touchInteract").tap();await ready("court");await within("profile","outdoor");assert((await state()).activeSources<=6);await p.waitForFunction(()=>window.__auroraDebug.getAmbientStatus().activeSources<=3);assert.equal((await state()).contextCount,1);
 await p.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"));});await within("contextState","suspended");assert.equal((await state()).activeSources,0);
 await p.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>false});document.dispatchEvent(new Event("visibilitychange"));});await within("contextState","running");assert.equal((await state()).contextCount,1);
 await p.setViewportSize({width:844,height:390});await open();await p.locator("#ambientMute").tap();await within("activeSources",0);assert((await state()).desiredEnabled&&(await state()).muted);await p.locator("#ambientSettingsClose").tap();
 const before=await p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
 await p.reload({waitUntil:"domcontentloaded"});await ready("court");assert.equal((await state()).enabled,false);assert.equal((await state()).contextCount,0);assert.equal((await state()).volume,45);assert((await state()).desiredEnabled&&(await state()).muted);
 // Saved ON+MUTE survive refresh, but never start a context until an explicit
 // unmute gesture. Merely activating the previously muted session is silent.
 await open();await p.locator("#ambientEnable").tap();assert((await state()).enabled&&(await state()).muted);assert.equal((await state()).contextCount,0);
 await p.locator("#ambientMute").tap();await within("contextState","running");assert.equal((await state()).contextCount,1);assert(!(await state()).muted);
 await p.locator("#ambientEnable").tap();await within("contextState","suspended");assert.equal((await state()).activeSources,0);assert(!(await state()).desiredEnabled);
 await p.locator("#ambientSettingsClose").tap();
 const after=await p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));delete before.updatedAt;delete after.updatedAt;assert.deepEqual(after,before);assert(!Object.keys(after).some(k=>/ambient|audio|volume/i.test(k)));
 assert.deepEqual(errors,[]);console.log("AMBIENT_BROWSER_EXPLICIT_GESTURE_ONE_CONTEXT_SECTOR_CROSSFADE_MUTE_VISIBILITY_LAYOUT_SAVE_INDEPENDENCE_PASS",isWebKit?"WebKit":"Chromium");
}finally{await context.close();await browser.close();}
