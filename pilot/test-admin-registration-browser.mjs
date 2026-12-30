import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM?{executablePath:process.env.AURORA_CHROMIUM}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[];
function observe(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});}
async function ready(page){await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraAssetStatus?.().metadataLoaded,undefined,{timeout:90000,polling:100});}
try{
const page=await browser.newPage({viewport:{width:960,height:540}});observe(page);
 await page.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:0,actionDay:1,arrivalDayClosed:false}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
await ready(page);
await page.waitForFunction(()=>window.__auroraDebug?.room==='hall'&&window.__auroraDebug.frameCount>8,null,{timeout:90000});
 async function arrive(x,z,id) {
   await page.evaluate(([x,z])=>{const d=window.__auroraDebug;
     d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z);
   },[x,z]);
   await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:12000});
 }
 async function visitStop(x,z,id,count) {
   await arrive(x,z,id);
   if(id==="seal") await page.locator("#magic").click();
   else await page.keyboard.press("e");
   await page.locator("#dialogClose").click();
   if(await page.evaluate(()=>window.__auroraDebug.registration)!==count)throw Error("Registration failed at "+id);
 }
 await visitStop(0,-15.7,"veyr",1);
 await visitStop(-7,-18.4,"register",2);
 await visitStop(7,-18.4,"director",3);
 await visitStop(0,-24.6,"seal",4);
 await visitStop(0,-15.7,"veyr",5);
 await page.reload({waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>window.__auroraDebug?.room==="hall"&&window.__auroraDebug.registration===5,null,{timeout:90000});
 assert.deepEqual(errors,[]);
 console.log("REGISTRATION_FIVE_STOPS_AND_RELOAD_PASS");
}finally{await browser.close()}
