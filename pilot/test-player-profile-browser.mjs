import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {premiumCapture} from "./premium-capture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4211",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-name";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1,acceptDownloads:true}),p=await context.newPage(),errors=[],external=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const old={version:1,questStep:0,registration:0,selectedHouse:null,spellUnlocked:false,litLanterns:[],actionDay:1,actionBlockIndex:0,arrivalDayClosed:false};
await p.addInitScript(old=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:1.5,z:8}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(old));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,cutsceneCompleted:true,studentCoins:0,inventory:[]}));},old);
const ready=async()=>{await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},null,{timeout:90000});await waitMovementReady(p);};
const name=p.locator("#aurora-corner-hud [data-role=name]"),portrait=p.locator("#aurora-corner-hud [data-role=portrait]");
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();assert.equal(await name.innerText(),"Gabriel");
 await p.waitForFunction(()=>{const i=document.querySelector("#aurora-corner-hud [data-role=portrait] img");return i?.complete&&i.naturalWidth===240&&i.naturalHeight===320},null,{timeout:10000});
 const geom=await portrait.boundingBox();assert(Math.abs(geom.width/geom.height-.75)<.04);
 await portrait.tap();await p.locator("#playerProfileDialog[open]").waitFor();await p.locator("#playerProfileName").fill("Gabriel Schmitz");await p.locator("#playerProfileSave").tap();assert.equal(await name.innerText(),"Gabriel Schmitz");
 await p.reload({waitUntil:"domcontentloaded"});await ready();assert.equal(await name.innerText(),"Gabriel Schmitz");
 await portrait.tap();await p.locator("#playerProfileName").fill("<bad>");await p.locator("#playerProfileSave").tap();assert(await p.locator("#playerProfileDialog[open]").isVisible());assert.equal(await name.innerText(),"Gabriel Schmitz");
 await p.locator("#playerProfileName").fill("Gabriel");await p.locator("#playerProfileSave").tap();assert.equal(await name.innerText(),"Gabriel");
 await p.setViewportSize({width:844,height:390});await premiumCapture(p,"gabriel-portrait-life-hud-landscape");
 await p.setViewportSize({width:390,height:844});await premiumCapture(p,"gabriel-portrait-life-hud-portrait");
 await p.locator("#journeyButton").tap();const [d]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await d.path(),"utf8"));assert.equal(data.records[1].playerName,"Gabriel");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("PLAYER_NAME_GABRIEL_REAL_TOUCH_3X4_RIG_PORTRAIT_EDIT_RELOAD_EXPORT_PASS");
}finally{await writeFile(out+"/profile-result.json",JSON.stringify({errors,external},null,2));await context.close();await browser.close();}
