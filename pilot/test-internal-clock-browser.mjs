import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173", executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const page=await context.newPage(), errors=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
const get=()=>page.evaluate(()=>{const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {day:s.actionDay,block:s.actionBlockIndex,minute:s.actionMinute??0};});
async function ready(){await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().metadataLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraDebug?.frameCount>5&&document.querySelector("#scheduleChip")?.textContent.includes("Dia 1"));}
try{
 await page.addInitScript(()=>{if(!localStorage.getItem("aurora-pilot-v1"))localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:10}));});
 await ready();await page.waitForFunction(()=>window.__auroraDebug?.saveStory()===true&&!!localStorage.getItem("aurora-rpg-save-v1"),undefined,{timeout:30000,polling:100});assert.deepEqual(await get(),{day:1,block:2,minute:0});
 await page.evaluate(()=>{const real=Date.now;Date.now=()=>real()+24*60*60*1000*700;});
 await page.waitForTimeout(1500);assert.deepEqual(await get(),{day:1,block:2,minute:0});
 // Use measured, actual physical travel instead of fixed wall time. On a
 // slow software renderer 3 simulation seconds can take much longer in real time.
 const cdp=await context.newCDPSession(page);
 const stick=await page.locator("#touch").boundingBox();
 const cx=stick.x+stick.width/2,cy=stick.y+stick.height/2;
 const point=(x,y)=>({x,y,id:1});
 const send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
 for(let i=0;i<25&&(await get()).minute===0;i++){
   const start=await page.evaluate(()=>window.__auroraDebug.player.position.asArray());
   await send("touchStart",[point(cx,cy)]);
   try{
     await send("touchMove",[point(cx+(i%2?-1:1)*stick.width*.33,cy)]);
     await page.waitForFunction(start=>{const p=window.__auroraDebug.player.position;return Math.hypot(p.x-start[0],p.z-start[2])>.85;},start,{timeout:30000,polling:100});
   }finally{await send("touchEnd",[]);}
   await page.waitForFunction(()=>window.__auroraDebug.input.right===0&&window.__auroraDebug.input.down===0);
 }
 await cdp.detach();
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).actionMinute>0,undefined,{timeout:20000});
 const before=await get();assert.equal(before.block,2);assert.equal(before.day,1);
 await page.locator("#journeyButton").tap();await page.locator("#journey[open]").waitFor();const position=await page.evaluate(()=>window.__auroraDebug.player.position.asArray());await page.keyboard.down("ArrowRight");await page.waitForTimeout(3500);await page.keyboard.up("ArrowRight");
 assert.deepEqual(await get(),before);assert.deepEqual(await page.evaluate(()=>window.__auroraDebug.player.position.asArray()),position);await page.locator("#journey form button").tap();
 await page.reload({waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().metadataLoaded&&window.__auroraDebug?.frameCount>5);
 assert.deepEqual(await get(),before);assert.deepEqual(errors,[]);
 console.log("INTERNAL_CLOCK_BROWSER_MOVEMENT_REAL_DATE_IGNORE_MENU_PAUSE_RELOAD_PASS",before);
}finally{await browser.close();}
