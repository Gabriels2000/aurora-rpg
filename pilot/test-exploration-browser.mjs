import {readVisibleOverview} from "./test-paged-ui-helpers.mjs";
// Focused user-facing regression: run a local preview on port 4173 first.
// AURORA_CHROMIUM_PATH may target an installed Chromium on restricted runners.
// AURORA_EXPLORATION_ENGINE=webkit exercises the same mobile interaction in WebKit.
import assert from "node:assert/strict";
import { chromium, webkit } from "playwright";
import { discoveries, ECONOMY_KEY } from "./src/exploration.js";

const url="http://127.0.0.1:4173";
const useWebKit=process.env.AURORA_EXPLORATION_ENGINE==="webkit";
const executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=useWebKit ? await webkit.launch({headless:true}) :
  await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),
    args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const errors=[],external=[];
function inspect(page){
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
  page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});
}
async function ready(page,room){
  await page.waitForFunction(r=>{
    const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;
    return a?.courtyardLoaded&&a?.protagonistLoaded&&!a?.fatal&&d?.room===r&&d.frameCount>3;
  },room,{timeout:90000,polling:100});
}
async function moveTo(page,id,x,z){
  await page.evaluate(({x,z})=>{
    const d=window.__auroraDebug;
    d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,1.05,z);
  },{x,z});
  await page.waitForFunction(id=>window.__auroraDebug?.getNearbyActor()===id,id,{timeout:30000,polling:100});
}
async function textIncludes(page,text){
  await page.waitForFunction(text=>document.querySelector("#dialogText")?.textContent.includes(text),text,{timeout:30000,polling:100});
}
const desktop=await browser.newContext({viewport:{width:1280,height:720},acceptDownloads:true});
try {
  const page=await desktop.newPage();inspect(page);
  await page.addInitScript(()=>{
    if(localStorage.getItem("aurora-pilot-v1"))return;
    localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:27.6,z:-46.6}));
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:1,actionBlockIndex:2}));
    localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"field_notebook",name:"Caderno de campo",quantity:1}]}));
  });
  await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,"hall");
  const [chest,seal]=discoveries;
  await moveTo(page,chest.id,chest.x,chest.z);
  await page.keyboard.press("e");
  await textIncludes(page,chest.item.name);
  await page.locator("#dialogClose").click();
  await page.keyboard.press("e");await textIncludes(page,"já registrou");await page.locator("#dialogClose").click();
  await moveTo(page,seal.id,seal.x,seal.z);
  await page.keyboard.press("e");await textIncludes(page,"Use Lumen");await page.locator("#dialogClose").click();
  await page.keyboard.press("1");await textIncludes(page,seal.item.name);await page.locator("#dialogClose").click();
  const inventory=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)),ECONOMY_KEY);
  assert.equal(inventory.studentCoins,8);
  assert.equal(inventory.inventory.length,3);
  for(const d of discoveries)assert.equal(inventory.inventory.filter(i=>i.id===d.item.id&&i.quantity===1).length,1);
  await page.reload({waitUntil:"domcontentloaded"});await ready(page,"hall");
  await moveTo(page,seal.id,seal.x,seal.z);
  await page.keyboard.press("1");await textIncludes(page,"já registrou");await page.locator("#dialogClose").click();
  await page.keyboard.press("g");await page.locator("#book").waitFor({state:"visible"});
  const grim=await readVisibleOverview(page);
  for(const d of discoveries)assert(grim.includes(d.item.name));
  assert(grim.includes("2 / 2"));
  await page.locator("#bookClose").click();
  // Transfer from courtyard; the same inventory also survives a hall save once
  // the independent expanded-hall coordinate validator is integrated.
  await moveTo(page,"exit",0,-10.8);await page.keyboard.press("e");await ready(page,"court");
  await page.locator("#journeyButton").click();
  const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").click()]);
  const path=await download.path();
  // A separate fresh touch context is a different device's browser storage.
  const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",acceptDownloads:true});
  try{
    const target=await mobile.newPage();inspect(target);target.on("dialog",d=>d.accept());
    await target.goto(url,{waitUntil:"domcontentloaded"});await ready(target,"court");
    await target.locator("#journeyButton").tap();
    await Promise.all([target.waitForEvent("domcontentloaded"),target.locator("#saveFile").setInputFiles(path)]);
    await ready(target,"court");
    await target.waitForFunction(()=>window.__auroraDebug?.getQuestStep()===6);
    await target.locator("#compass").tap();
    const transferred=await readVisibleOverview(target);
    for(const d of discoveries)assert(transferred.includes(d.item.name));
    assert(transferred.includes("2 / 2"));
    await target.locator("#bookClose").tap();
    await moveTo(target,"portal",0,-10.8);await target.locator("#touchInteract").tap();await ready(target,"hall");
    await moveTo(target,chest.id,chest.x,chest.z);await target.locator("#touchInteract").tap();await textIncludes(target,"já registrou");
    assert.equal((await target.evaluate(key=>JSON.parse(localStorage.getItem(key)).inventory,ECONOMY_KEY)).length,3);
  }finally{await mobile.close();}
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log("EXPLORATION_KEYBOARD_TOUCH_GRIMOIRE_RELOAD_AND_PORTABLE_BACKUP_PASS",useWebKit?"WebKit":"Chromium");
} finally {await desktop.close();await browser.close();}
