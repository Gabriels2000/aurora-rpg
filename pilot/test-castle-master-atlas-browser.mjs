import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
const page=await context.newPage(),errors=[],external=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
try{
 await page.addInitScript(()=>{
  if(localStorage.getItem("aurora-pilot-v1"))return;
  localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-53.2}));
  localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],housingWing:"feminina",actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));
  localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));
 });
 await page.goto(url,{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a?.fatal&&d?.room==="hall"&&d.frameCount>3&&!d.paused&&!document.querySelector("dialog[open]")&&document.getElementById("todayPanel")?.hidden;},undefined,{timeout:90000,polling:100});
 await page.locator("#miniMapPanel").tap();
 const map=page.locator("#castleMap"),overview=page.locator("#castleMasterOverview");
 await map.waitFor({state:"visible"});assert.equal(await map.locator("[data-map-sector]").count(),20);
 await overview.locator("summary").tap();assert.equal(await overview.locator("[data-master-sector]").count(),19);
 assert.match(await overview.innerText(),/52 recintos acadêmicos/);
 assert.match(await overview.innerText(),/4 acessíveis agora · 48 selados/);
 assert.match(await overview.locator('[data-master-sector="hall"]').innerText(),/Você está aqui/);
 assert.match(await overview.locator('[data-master-sector="academic-floor-8"]').innerText(),/Selado/);
 assert.match(await overview.locator('[data-master-sector="residence-brumafria"]').innerText(),/Selado/);
 assert.match(await overview.locator('[data-master-sector="residence-aurora"]').innerText(),/Aberto/);
 await page.screenshot({path:process.env.AURORA_MASTER_ATLAS_SCREENSHOT||"/tmp/castle-master-atlas-mobile.png"});
 await overview.locator('[data-master-sector="academic-floor-8"]').tap();assert.equal(await page.locator('[data-map-sector="academic-floor-8"]').getAttribute("aria-pressed"),"true");
 assert.match(await page.locator("#atlasLegend").innerText(),/selado/i);
 assert.equal(await page.evaluate(()=>window.__auroraDebug.room),"hall");
 await overview.locator("summary").tap();
 await overview.locator('[data-master-sector="academic-floor-2"]').tap();assert.equal(await page.locator('[data-map-sector="academic-floor-2"]').getAttribute("aria-pressed"),"true");
 assert.equal(await page.locator('[data-map-sector="academic-floor-2"] small').innerText(),"Aberto");
 await page.locator("#atlasPlus").tap();await page.locator("#atlasReset").tap();
 await page.locator("#closeCastleMap").tap();assert.equal(await page.evaluate(()=>window.__auroraDebug.room),"hall");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("MASTER_ATLAS_MOBILE_TOUCH_NO_TELEPORT_LEGACY_BUTTONS_PASS");
}finally{await browser.close();}
