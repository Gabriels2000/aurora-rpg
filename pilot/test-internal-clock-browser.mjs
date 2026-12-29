import assert from "node:assert/strict";
import {chromium} from "playwright";
const url="http://127.0.0.1:4173", executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const page=await context.newPage(), errors=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
const get=()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {day:s.actionDay,block:s.actionBlockIndex,minute:s.actionMinute??0};});
async function ready(){await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().metadataLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraDebug?.frameCount>5&&document.querySelector("#scheduleChip")?.textContent.includes("Dia 1"));}
try{
 await ready();assert.deepEqual(await get(),{day:1,block:2,minute:0});
 await page.evaluate(()=>{const real=Date.now;Date.now=()=>real()+24*60*60*1000*700;});
 await page.waitForTimeout(1500);assert.deepEqual(await get(),{day:1,block:2,minute:0});
 // Move physically back and forth; actual sample time, not device time, drives minutes.
 for(let i=0;i<8&&(await get()).minute===0;i++){
   await page.keyboard.down(i%2?"ArrowLeft":"ArrowRight");
   await page.waitForTimeout(1200);
   await page.keyboard.up(i%2?"ArrowLeft":"ArrowRight");
   await page.waitForTimeout(200);
 }
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).actionMinute>0,undefined,{timeout:20000});
 const before=await get();assert.equal(before.block,2);assert.equal(before.day,1);
 await page.locator("#todayToggle").tap();await page.keyboard.down("ArrowRight");await page.waitForTimeout(3500);await page.keyboard.up("ArrowRight");
 assert.deepEqual(await get(),before);await page.locator("#todayClose").tap();
 await page.reload({waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().metadataLoaded&&window.__auroraDebug?.frameCount>5);
 assert.deepEqual(await get(),before);assert.deepEqual(errors,[]);
 console.log("INTERNAL_CLOCK_BROWSER_MOVEMENT_REAL_DATE_IGNORE_MENU_PAUSE_RELOAD_PASS",before);
}finally{await browser.close();}
