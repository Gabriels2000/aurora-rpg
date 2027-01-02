import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {chromium} from "playwright";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM?{executablePath:process.env.AURORA_CHROMIUM}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage","--disable-background-timer-throttling","--disable-renderer-backgrounding"]});
const viewport={width:1280,height:720};
const context=await browser.newContext({viewport,acceptDownloads:true});
const page=await context.newPage(),errors=[];
page.on("pageerror",e=>errors.push(e.message));
await page.addInitScript(()=>{
  if(localStorage.getItem("aurora-rpg-save-v1"))return;
  localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],selectedHouse:"Aurora",registration:5,actionDay:2,actionBlockIndex:8}));
  localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,cutsceneCompleted:true,inventory:[],studentCoins:12}));
  localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:20.3,z:-50.5}));
});
async function ready(p){await p.waitForFunction(()=>window.__auroraDebug?.room==="hall"&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraDebug.getSectorStatus().loaded,undefined,{timeout:90000,polling:100})}
async function moveX(key,target,greater){
  await page.keyboard.down(key);
  try{await page.waitForFunction(({target,greater})=>greater?window.__auroraDebug.player.position.x>target:window.__auroraDebug.player.position.x<target,{target,greater},{timeout:18000,polling:100});}
  finally{await page.keyboard.up(key);}
}
async function fixture(x,z){
  await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,1.8,z);d.saveProgress();}, {x,z});
}
try{
  await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page);
  await page.waitForFunction(()=>window.__auroraDebug.getWingDoorStatus().length===4);
  await moveX("a",25,true);
  await page.waitForFunction(()=>window.__auroraDebug.getWingDoorStatus().find(d=>d.id==="door-clubs").fraction>.9,undefined,{timeout:10000,polling:100});
  await moveX("d",19,false);
  await page.waitForFunction(()=>window.__auroraDebug.getWingDoorStatus().find(d=>d.id==="door-clubs").fraction<.02,undefined,{timeout:10000,polling:100});
  console.log("G0_PUBLIC_DOOR_ACTUAL_WALK_OPEN_CLOSE_PASS");
  // Old saved doorway positions must stay safe, including an immediately
  // restored character centered in a closed leaf’s threshold.
  await fixture(23.85,-50.5);await page.reload({waitUntil:"domcontentloaded"});await ready(page);
  await page.waitForFunction(()=>window.__auroraDebug.getWingDoorStatus().find(d=>d.id==="door-clubs").fraction===1,undefined,{timeout:10000,polling:100});
  await moveX("a",25,true);
  console.log("G0_LEGACY_THRESHOLD_SAVE_WALK_PASS");
  await fixture(35.7,-50.5);
  await page.waitForFunction(()=>document.querySelector("#miniMapCoords").textContent.includes("Clubes"),undefined,{timeout:12000,polling:100});
  const materialAndBudget=await page.evaluate(()=>{const d=window.__auroraDebug,materials=d.scene.materials;const m=name=>materials.find(x=>x.name===name);return {clothUntextured:!!m("Tecido ocre")&&!m("Tecido ocre").diffuseTexture,stoneShared:!!m("Cantaria")?.diffuseTexture&&m("Cantaria").diffuseTexture===m("Pedra clara")?.diffuseTexture,stats:d.telemetry(),position:[d.player.position.x,d.player.position.z]};});
  assert(materialAndBudget.clothUntextured&&materialAndBudget.stoneShared,"trophy/stone materials not corrected");
  assert(materialAndBudget.stats.drawCalls<=150&&materialAndBudget.stats.activeLights<=3&&materialAndBudget.stats.estimatedSceneResourceMiB<=105,"budget exceeded "+JSON.stringify(materialAndBudget));
  console.log("G0_EXPANDED_RUNTIME_BUDGET_PASS",JSON.stringify(materialAndBudget));
  if(process.env.AURORA_CAPTURE_DIR){
    await page.screenshot({path:process.env.AURORA_CAPTURE_DIR+"/expanded-clubs-runtime.png"});
    await fixture(-33.2,-50.5);await page.waitForTimeout(400);
    await page.screenshot({path:process.env.AURORA_CAPTURE_DIR+"/expanded-trophy-runtime.png"});
    await fixture(35.7,-50.5);
  }
  await page.locator("#journeyButton").click();
  const downloadPromise=page.waitForEvent("download",{timeout:10000});
  await page.locator("#exportSave").click();const download=await downloadPromise,file=await download.path();
  const data=JSON.parse(await readFile(file,"utf8"));
  assert.equal(data.format,"Aurora.1");assert.equal(data.records.length,5);assert.equal(data.records[0].room,"hall");assert.equal(data.records[0].x,35.7);
  const second=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  second.on("pageerror",e=>errors.push(e.message));
  second.on("dialog",d=>d.accept());
  await second.goto(url,{waitUntil:"domcontentloaded"});await second.waitForFunction(()=>window.__auroraAssetStatus?.().protagonistLoaded);
  await second.locator("#journeyButton").click();
  await Promise.all([second.waitForEvent("domcontentloaded"),second.locator("#saveFile").setInputFiles(file)]);
  await ready(second);
  const restored=await second.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,registration:window.__auroraDebug.registration}));
  assert(Math.abs(restored.x-35.7)<.1&&Math.abs(restored.z+50.5)<.1&&restored.registration===5,"bad portable restore "+JSON.stringify(restored));
  console.log("G0_EXPANDED_PORTABLE_RESTORE_PASS",JSON.stringify(restored));
  assert.deepEqual(errors,[]);
}finally{await browser.close()}
