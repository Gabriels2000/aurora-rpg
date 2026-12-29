import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",exe=process.env.AURORA_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await ctx.newPage();
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,actionMinute:0,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};
const backup=(room,x,z,minute=0)=>({format:"Aurora.1",records:[{version:1,room,x,z},{...story,actionMinute:minute},wallet,null,null]});
const saved=backup("hall",0,-12.1),corrupt=JSON.stringify({...wallet,inventory:null});
let dialogs=0;p.on("dialog",async d=>{dialogs++;await d.accept()});
async function ready(room){await p.waitForFunction(r=>window.__auroraAssetStatus?.().metadataLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraDebug?.room===r,room,{timeout:90000,polling:100});}
const snap=()=>p.evaluate(()=>({room:window.__auroraDebug.room,x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")),wallet:JSON.parse(localStorage.getItem("aurora-rpg-economy-v1"))}));
const open=()=>p.locator("#journeyButton").tap();
const importFile=data=>p.locator("#saveFile").setInputFiles({name:"retry.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(data))});
try{
 await p.addInitScript(({story,corrupt,saved})=>{
   if(localStorage.getItem("aurora-pilot-v1"))return;
   localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:10}));
   localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));
   localStorage.setItem("aurora-rpg-economy-v1",corrupt);
   localStorage.setItem("aurora.beforeImport.v1",JSON.stringify(saved));
 },{story,corrupt,saved});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready("court");await open();
 await p.waitForFunction(()=>document.getElementById("saveReport").textContent.includes("incompatível"));
 const shown=await p.locator("#undoSave").isVisible();
 if(process.env.EXPECT_BROKEN){assert.equal(shown,false);console.log("REPRODUCED_VALID_PRIOR_RECOVERY_HIDDEN_WHEN_CURRENT_CORRUPT");}
 else {
   assert(shown,"valid prior recovery must remain accessible even while current save is corrupt");
   await Promise.all([p.waitForEvent("domcontentloaded"),p.locator("#undoSave").tap()]);await ready("hall");
   let after=await snap();assert(Math.abs(after.z+12.1)<.12);assert.deepEqual(after.wallet,wallet);
   const archive=await p.evaluate(()=>({prior:localStorage.getItem("aurora.beforeImport.v1"),raw:JSON.parse(localStorage.getItem("aurora.beforeImport.invalid.v1"))}));
   assert.deepEqual(JSON.parse(archive.prior),saved);assert.equal(archive.raw.raw[2],corrupt);
   console.log("VALID_PRIOR_RECOVERY_WHEN_LOCAL_CORRUPT_PASS");
   // Simulate quota failure while preserving older state: restore must not write.
   await p.evaluate(()=>{const original=Storage.prototype.setItem;window.__qaOriginalSet=original;Storage.prototype.setItem=function(k,v){if(k==="aurora.beforeImport.v1")throw new DOMException("QA quota recovery","QuotaExceededError");return original.call(this,k,v);};});
   await open();await importFile(backup("court",0,10,4));await p.waitForFunction(()=>document.getElementById("saveReport").textContent.includes("QA quota recovery"));
   after=await snap();assert.equal(after.room,"hall");assert.equal(after.story.actionMinute,0);assert.deepEqual(after.wallet,wallet);
   await p.evaluate(()=>Storage.prototype.setItem=window.__qaOriginalSet);await p.locator("#journey form button").tap();
   // Simulate one failing key after the position has already been written:
   // old raw records are restored and freeze is released so retry works.
   await p.evaluate(()=>{const original=Storage.prototype.setItem;window.__qaOriginalSet=original;let failed=false;Storage.prototype.setItem=function(k,v){if(!failed&&k==="aurora-rpg-save-v1"&&JSON.parse(v).actionMinute===4){failed=true;throw new DOMException("QA partial write","QuotaExceededError");}return original.call(this,k,v);};});
   await open();await importFile(backup("court",0,10,4));await p.waitForFunction(()=>document.getElementById("saveReport").textContent.includes("QA partial write"));
   after=await snap();assert.equal(after.room,"hall");assert.equal(after.story.actionMinute,0);assert.deepEqual(after.wallet,wallet);
   const actual=await p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-pilot-v1")));assert.equal(actual.room,"hall");
   await p.evaluate(()=>Storage.prototype.setItem=window.__qaOriginalSet);
   await Promise.all([p.waitForEvent("domcontentloaded"),importFile(backup("court",0,10,4))]);await ready("court");
   after=await snap();assert.equal(after.story.actionMinute,4);
   console.log("VALID_RECOVERY_QUOTA_ABORT_PARTIAL_WRITE_ROLLBACK_AND_RETRY_PASS");
 }
}finally{await browser.close();}
