// Run against a built local preview. Optional Chromium executable override allows
// resource-constrained runners without Playwright's downloaded binary.
import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {chromium,webkit} from "playwright";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";
const useWebKit=process.env.AURORA_ACADEMIC_ENGINE==="webkit";
const executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=useWebKit?await webkit.launch({headless:true}):await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const desktop=await browser.newContext({viewport:{width:1280,height:720},acceptDownloads:true});
const errors=[],external=[];
function inspect(p){p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});}
// The selected sector becomes visible at the first transition timeout, but
// real movement remains intentionally gated until the second timeout clears
// the overlay. Await both the live gameplay guard and a subsequent frame.
async function inputReady(p){
  await p.waitForFunction(()=>{const d=window.__auroraDebug;return d&&!d.paused&&!d.dialogOpen&&document.getElementById("todayPanel")?.hidden&&!document.getElementById("sceneTransition")?.classList.contains("is-active")&&!document.querySelector("dialog[open]");},undefined,{timeout:30000,polling:50});
  const frame=await p.evaluate(()=>window.__auroraDebug.frameCount);
  await p.waitForFunction(frame=>{const d=window.__auroraDebug;return d.frameCount>frame&&!d.paused&&!d.dialogOpen&&document.getElementById("todayPanel")?.hidden&&!document.getElementById("sceneTransition")?.classList.contains("is-active")&&!document.querySelector("dialog[open]");},frame,{timeout:30000,polling:50});
}
async function ready(p,room){
  await p.waitForFunction(r=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a?.fatal&&d?.room===r&&d.frameCount>3&&(!r.startsWith("academic-")||d.getSectorStatus().activeSectorId===r);},room,{timeout:90000,polling:100});
  await inputReady(p);
}
async function moveTo(p,id,x,z){await p.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z);},{x,z});if(id)await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:30000,polling:100});}
async function text(p,text){await p.waitForFunction(t=>document.querySelector("#dialogText").textContent.includes(t),text,{timeout:30000,polling:100});}
async function walk(p,key,axis,target,greater){
  await inputReady(p);
  const start=await p.evaluate(axis=>window.__auroraDebug.player.position[axis],axis);
  assert(greater?start<target:start>target,"Movement target must not already be satisfied before keydown");
  await p.keyboard.down(key);
  try{
    // Distinguish rejected input from a genuine walk/collision failure;
    // never reposition or retry the key to mask a gameplay regression.
    await p.waitForFunction(key=>{const v=window.__auroraDebug?.input;return key==="d"?v?.right===1:key==="a"?v?.right===-1:key==="w"?v?.down===-1:v?.down===1;},key,{timeout:5000,polling:50});
    await p.waitForFunction(({axis,target,greater})=>{const v=window.__auroraDebug.player.position[axis];return greater?v>target:v<target;},{axis,target,greater},{timeout:30000,polling:50});
  }finally{await p.keyboard.up(key);}
}
async function stairs(p,dest){await moveTo(p,"academic-stairs",0,6.7);await p.keyboard.press("e");await p.locator(`[data-academic-sector="${dest}"]`).click();await ready(p,dest);}
const page=await desktop.newPage();inspect(page);
try{
 await page.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-53.2}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,"hall");await moveTo(page,"grand-stairs",0,-53.2);await page.keyboard.press("e");
 await page.locator('[data-academic-sector="academic-floor-4"]').click();await text(page,"escadaria está selada");assert.equal(await page.evaluate(()=>window.__auroraDebug.room),"hall");
 await page.locator('[data-academic-sector="academic-floor-2"]').click();await ready(page,"academic-floor-2");
 const population=await page.evaluate(()=>window.__auroraDebug.getPopulationStatus());assert(population?.routes===17&&population.students===192&&population.faculty===36,"floor2 population integration missing or invalid: "+JSON.stringify(population));
 // Actual keyboard movement through the physical entrance into an initial room.
 await moveTo(page,null,-2.1,-8.6);await walk(page,"d","x",-11.25,false);
 await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-info-orientacao_academica",undefined,{timeout:30000});await page.keyboard.press("e");await text(page,"Autorização de circulação concedida");await page.locator("#dialogClose").click();
 const first=await page.evaluate(()=>window.__auroraDebug.getAcademicAccess());assert.deepEqual(first.events,["orientation-first-year"]);assert(first.permanent.includes("sala_de_magia_i"));assert(first.permanent.includes("biblioteca_central"));assert(!first.permanent.includes("sala_de_magia_ii"));
 // Check the locked staff doorway is a physical barrier, and the banquet is wide and reachable.
 assert(await page.evaluate(()=>window.__auroraDebug.getAcademicProbe(3.9,-8.6).blocked));
 await moveTo(page,null,0,-30);await walk(page,"w","z",-37.0,false);await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-info-grande_salao_e_refeitorio",undefined,{timeout:30000});
 await page.screenshot({path:process.env.ACADEMIC_HALL_SCREENSHOT||"../artifacts/academic-hall.png"});
 await stairs(page,"academic-floor-4");await moveTo(page,null,-2.1,-8.6);await walk(page,"d","x",-11.25,false);await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="academic-info-sala_de_magia_i",undefined,{timeout:30000});
 await page.keyboard.press("e");await text(page,"Autorização de circulação concedida para Defesa");await page.locator("#dialogClose").click();
 const granted=await page.evaluate(()=>window.__auroraDebug.getAcademicAccess());assert(granted.events.includes("defense-orientation"));assert(granted.permanent.includes("academic-floor-3"));assert(!granted.permanent.includes("sala_de_magia_ii"));
 await page.keyboard.press("e");await page.locator("#lessonDialog").waitFor({state:"visible"});assert((await page.locator("#lessonBody h3").innerText()).includes("segurança no uso da magia"));await page.locator('#lessonDialog button[aria-label="Fechar caderno de aulas"]').click();
 // The Year 2 classroom still has a real closed door, not a visual-only label.
 assert(await page.evaluate(()=>window.__auroraDebug.getAcademicProbe(3.9,-21.8).blocked));
 await page.locator("#miniMapPanel").click();await page.locator("#atlasSectorPicker").selectOption("academic-floor-8");assert((await page.locator("#atlasLegend").innerText()).includes("selado"));await page.locator("#atlasSectorPicker").selectOption("academic-floor-4");assert.equal(await page.locator('[data-academic-state="academic-floor-4"]').textContent(),"Aberto");assert.match(await page.locator('#atlasSectorPicker option:checked').textContent(),/Aberto/);await page.locator("#closeCastleMap").click();
 const position=await page.evaluate(()=>{const d=window.__auroraDebug;d.saveStory();return {x:d.player.position.x,z:d.player.position.z};});
 await page.locator("#journeyButton").click();const [save]=await Promise.all([page.waitForEvent("download",{timeout:20000}),page.locator("#exportSave").click()]);const file=await save.path();await page.locator("#journey form button").click();
 await page.reload({waitUntil:"domcontentloaded"});await ready(page,"academic-floor-4");const restored=await page.evaluate(()=>({access:window.__auroraDebug.getAcademicAccess(),x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));assert.deepEqual(restored.access,granted);assert(Math.abs(restored.x-position.x)<.1&&Math.abs(restored.z-position.z)<.1);
 const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});try{
   const m=await mobile.newPage();inspect(m);m.on("dialog",d=>d.accept());await m.goto(url,{waitUntil:"domcontentloaded"});await ready(m,"court");await m.locator("#journeyButton").tap();
   await Promise.all([m.waitForEvent("domcontentloaded"),m.locator("#saveFile").setInputFiles(file)]);await ready(m,"academic-floor-4");
   const transferred=await m.evaluate(()=>({access:window.__auroraDebug.getAcademicAccess(),x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));assert.deepEqual(transferred.access,granted);assert(Math.abs(transferred.x-position.x)<.1&&Math.abs(transferred.z-position.z)<.1);
   const tampered=JSON.parse(await readFile(file,"utf8"));tampered.records[1].academicAccess.permanent.push("sala_de_magia_ii");await m.locator("#journeyButton").tap();await m.locator("#saveFile").setInputFiles({name:"fake-permission.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(tampered))});await m.waitForFunction(()=>document.querySelector("#saveReport").textContent.includes("incompatível"));await m.locator("#journey form button").tap();assert.deepEqual(await m.evaluate(()=>window.__auroraDebug.getAcademicAccess()),granted);
   // Change only the location to coordinates inside a locked second-year room.
   // The underlying academic grants remain completely valid.
   const lockedLocation=JSON.parse(await readFile(file,"utf8"));
   lockedLocation.records[0].x=12.15;lockedLocation.records[0].z=-21.8;
   await m.locator("#journeyButton").tap();
   await m.locator("#saveFile").setInputFiles({name:"sealed-room-position.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(lockedLocation))});
   await m.waitForFunction(()=>document.querySelector("#saveReport").textContent.includes("incompatível"));
   await m.locator("#journey form button").tap();
   const unchanged=await m.evaluate(()=>({room:window.__auroraDebug.room,x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,access:window.__auroraDebug.getAcademicAccess()}));
   assert.equal(unchanged.room,"academic-floor-4");assert(Math.abs(unchanged.x-position.x)<.1&&Math.abs(unchanged.z-position.z)<.1);assert.deepEqual(unchanged.access,granted);
   console.log("ACADEMIC_PORTABLE_LOCKED_INTERIOR_REJECTION_PASS");
   await moveTo(m,"academic-return",-2.25,5.6);await m.locator("#touchInteract").tap();await ready(m,"hall");assert.equal(await m.evaluate(()=>window.__auroraDebug.getSectorStatus().lastAcademicDisposal.remainingChildren),0);
   await moveTo(m,"grand-stairs",0,-53.2);await m.locator("#touchInteract").tap();await m.locator('[data-academic-sector="academic-floor-2"]').tap();await ready(m,"academic-floor-2");assert.deepEqual(await m.evaluate(()=>window.__auroraDebug.getAcademicAccess()),granted);
 }finally{await mobile.close();}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("ACADEMIC_STAIRS_YEAR1_PERMISSION_WALK_PORTABLE_RESTORE_AND_RETURN_PASS",useWebKit?"WebKit":"Chromium");
}finally{await desktop.close();await browser.close();}
