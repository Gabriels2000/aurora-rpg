// Local preview on port 4173. AURORA_CHROMIUM_PATH is an optional installed browser.
import assert from "node:assert/strict";
import { chromium,webkit } from "playwright";
const url="http://127.0.0.1:4173", key="aurora-rpg-save-v1";
const isWebKit=process.env.AURORA_SCHOOL_DAY_ENGINE==="webkit";
const executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=isWebKit?await webkit.launch({headless:true}):
  await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const errors=[],external=[];
function inspect(page){
  page.on("pageerror",e=>errors.push(e.message));
  page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
  page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
  page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});
}
const ready=(page,room)=>page.waitForFunction(room=>{
  const a=window.__auroraAssetStatus?.();
  return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&window.__auroraDebug?.room===room&&document.querySelector("#todayAgenda li");
},room,{timeout:90000,polling:100});
const snapshot=page=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
async function arrive(page,id,x,z){
  await page.evaluate(({x,z})=>{
    const d=window.__auroraDebug;d.player.position.set(x,0,z);
    d.collider.position.set(x,.86,z);d.camera.target.set(x,1.05,z);
  },{x,z});
  await page.waitForFunction(id=>window.__auroraDebug?.getNearbyActor()===id,id,{timeout:30000,polling:100});
}
const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,userAgent:"Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1",acceptDownloads:true});
try{
  const page=await mobile.newPage();inspect(page);
  await page.addInitScript(()=>{
    if(localStorage.getItem("aurora-pilot-v1"))return;
    localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-15.7}));
    localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:4,actionDay:1,actionBlockIndex:11}));
    localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));
  });
  await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,"hall");
  await page.locator("#todayToggle").tap();await page.locator("[data-today-scope=rest]").tap();
  assert(await page.locator("#endDayButton").isDisabled());
  assert((await page.locator("#endDayStatus").innerText()).includes("matrícula"));
  await page.locator("#todayClose").tap();
  // Repeated non-progress conversations (including Escape with no dialog) do not change day/time.
  await arrive(page,"trophy",-25.7,-50.5);
  for(let i=0;i<2;i++){
    await page.locator("#touchInteract").tap();await page.locator("#dialogClose").tap();
  }
  await page.keyboard.press("Escape");
  const unchanged=await snapshot(page);
  assert.equal(unchanged.actionDay,1);assert.equal(unchanged.actionBlockIndex,11);
  // Actual last registration objective unlocks end-day.
  await arrive(page,"veyr",0,-15.7);
  await page.locator("#touchInteract").tap();await page.locator("#dialogClose").tap();
  assert.equal((await snapshot(page)).registration,5);
  assert.equal((await snapshot(page)).actionBlockIndex,12);
  await page.locator("#todayToggle").tap();await page.locator("[data-today-scope=rest]").tap();assert(await page.locator("#endDayButton").isEnabled());
  await page.locator("#endDayButton").tap();
  await page.waitForFunction(()=>document.querySelector("#scheduleChip").textContent.includes("Dia 2 · 07:00"));
  assert(await page.locator("#endDayButton").isDisabled());
  const dayStatus=await page.locator("#endDayStatus").innerText();assert(dayStatus.includes("aulas-piloto disponíveis")&&dayStatus.includes("demais permanecem planejadas"));
  const closed=await snapshot(page);
  assert.equal(closed.actionDay,2);assert.equal(closed.actionBlockIndex,0);assert.equal(closed.arrivalDayClosed,true);
  await page.waitForFunction(()=>!document.querySelector("#sceneTransition").classList.contains("is-active"));
  await page.locator("#todayClose").tap();
  await page.reload({waitUntil:"domcontentloaded"});await ready(page,"hall");
  await page.locator("#todayToggle").tap();await page.locator("[data-today-scope=rest]").tap();assert(await page.locator("#endDayButton").isDisabled());
  assert.equal((await snapshot(page)).actionDay,2);
  await page.locator("#todayClose").tap();
  await page.locator("#journeyButton").tap();
  const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);
  const file=await download.path();
  const desktop=await browser.newContext({viewport:{width:1280,height:720}});
  try{
    const target=await desktop.newPage();inspect(target);target.on("dialog",d=>d.accept());
    await target.goto(url,{waitUntil:"domcontentloaded"});await ready(target,"court");
    await target.locator("#journeyButton").click();
    await Promise.all([target.waitForEvent("domcontentloaded"),target.locator("#saveFile").setInputFiles(file)]);
    await ready(target,"hall");
    const restored=await snapshot(target);
    assert.equal(restored.actionDay,2);assert.equal(restored.actionBlockIndex,0);assert.equal(restored.arrivalDayClosed,true);assert.equal(restored.registration,5);
    await target.locator("#todayToggle").click();await target.locator("[data-today-scope=rest]").click();assert(await target.locator("#endDayButton").isDisabled());
    assert((await target.locator("#todayDay").innerText()).includes("Terça · Dia 2"));
  }finally{await desktop.close();}
  assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
  console.log("SCHOOL_DAY_TOUCH_REQUIRED_OBJECTIVES_NO_SKIP_RELOAD_PORTABLE_PASS",isWebKit?"WebKit":"Chromium");
}finally{await mobile.close();await browser.close();}
