import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/",out=process.env.AURORA_CAPTURE_DIR||"cloister-evidence";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const errors=[],external=[],samples=[];
const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,acceptDownloads:true});
const p=await ctx.newPage();p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
async function ready(room){await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===room&&d.frameCount>5&&!d.paused&&!d.dialogOpen&&!document.querySelector("#sceneTransition.is-active,dialog[open]")&&document.getElementById("todayPanel").hidden;},room,{timeout:90000,polling:100});const f=await p.evaluate(()=>window.__auroraDebug.frameCount);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,f);}
async function fixture(id,x,z){await p.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z);},{x,z});if(id)await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:30000,polling:100});}
async function interact(id,x,z){await fixture(id,x,z);await p.locator("#touchInteract").tap();}
async function speak(text){await p.waitForFunction(text=>document.getElementById("dialogText").textContent.includes(text),text,{timeout:20000});await p.locator("#dialogClose").tap();}
async function snapshot(label){const s=await p.evaluate(()=>{const d=window.__auroraDebug;return {room:d.room,position:d.player.position.asArray(),cloister:d.getCloisterStatus(),arrival:d.getArrivalExtensionStatus(),sector:d.getSectorStatus(),temporus:d.getTemporusStatus(),population:d.getPopulationStatus(),telemetry:d.telemetry(),asset:window.__auroraAssetStatus(),map:window.__auroraMiniMapStatus()};});samples.push({label,...s});assert(s.asset.courtyardTriangles<=60000&&s.asset.courtyardDrawCalls<=25);assert(s.telemetry.activeLights<=3&&s.telemetry.estimatedSceneResourceMiB<=105&&s.telemetry.drawCalls<=150);assert(s.arrival.triangles<=12000&&s.arrival.groups<=6);assert.equal(s.map.anchorCount,9);console.log("CLOISTER_SAMPLE",label,s.room,s.cloister.active,s.cloister.authorized,s.telemetry.drawCalls,s.telemetry.activeLights,s.telemetry.estimatedSceneResourceMiB);return s;}
async function shot(name){await p.screenshot({path:out+"/"+name+".png",timeout:45000});}
async function touchDrive(x,z,{blocked=false}={}){
 await ready("cloister");const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox(),sx=r.x+r.width/2,sy=r.y+r.height/2;
 const v=await p.evaluate(({x,z})=>{const d=window.__auroraDebug,c=d.camera,px=d.player.position.x,pz=d.player.position.z,dx=x-px,dz=z-pz,n=Math.hypot(dx,dz),fx=c.target.x-c.position.x,fz=c.target.z-c.position.z,f=Math.hypot(fx,fz);return {rx:(dx*fz-dz*fx)/(n*f),ry:-(dx*fx+dz*fz)/(n*f)};},{x,z});
 const dispatch=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});await dispatch("touchStart",[{x:sx,y:sy,id:1}]);try{await dispatch("touchMove",[{x:sx+v.rx*r.width*.38,y:sy+v.ry*r.width*.38,id:1}]);await p.waitForFunction(()=>Math.hypot(window.__auroraDebug.input.right,window.__auroraDebug.input.down)>.4,undefined,{timeout:15000});
 if(blocked)await p.waitForFunction(()=>window.__auroraDebug.lastMovement?.blocked?.z===true||window.__auroraDebug.lastMovement?.blocked?.x===true,undefined,{timeout:30000});
 else await p.waitForFunction(({x,z})=>Math.hypot(window.__auroraDebug.player.position.x-x,window.__auroraDebug.player.position.z-z)<.6,{x,z},{timeout:70000,polling:100});
 }finally{await dispatch("touchEnd",[]);await cdp.detach();}
}
try{
 await p.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:-10.5,z:40.5}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,temporusBonded:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready("court");let s=await snapshot("before-orientation");assert(!s.cloister.authorized&&!s.cloister.active&&s.arrival.active===2);
 await interact("cloister-gate",-10.5,40.5);await shot("01-cloister-gate-locked");await speak("Portão do Claustro selado");assert.equal((await snapshot("locked")).room,"court");
 await p.locator("#miniMapPanel").tap();await p.locator("#atlasSectorPicker").selectOption("cloister");assert((await p.locator("#atlasLegend").innerText()).includes("selado"));await p.locator("#closeCastleMap").tap();
 // Actual existing canonical orientation interaction, not a fabricated unlock.
 await interact("portal",0,-10.8);await ready("hall");await interact("grand-stairs",0,-53.2);await p.locator('[data-academic-sector="academic-floor-2"]').tap();await ready("academic-floor-2");
 await interact("academic-info-orientacao_academica",-11.25,-8.6);await p.waitForFunction(()=>document.getElementById("dialogText").textContent.includes("O Portão do Claustro dos Arcos"));await speak("Autorização de circulação concedida");assert.deepEqual(await p.evaluate(()=>window.__auroraDebug.getAcademicAccess().events),["orientation-first-year"]);
 await interact("academic-return",-2.25,5.6);await ready("hall");await interact("exit",0,-12.1);await ready("court");
 await interact("cloister-gate",-10.5,40.5);await ready("cloister");s=await snapshot("cloister-entered");assert(s.cloister.authorized&&s.cloister.active&&s.sector.activeSectorId==="cloister"&&s.arrival.active===0&&s.cloister.stats.triangles<14000&&s.cloister.stats.batches===7);
 assert(s.temporus.bonded&&s.temporus.mode==="follow"&&s.temporus.room==="cloister");assert(s.population?.routes===4);
 await shot("02-cloister-entrance-landscape");
 await touchDrive(0,5.2);await snapshot("central-walk");await touchDrive(0,0,{blocked:true});s=await snapshot("fountain-collision");assert(s.position[2]>2.2&&s.position[2]<3.1);
 await touchDrive(-3.6,2.8);await touchDrive(-3.6,-2.8);await shot("03-fountain-side-route");
 await interact("cloister-monument",0,-2.8);await speak("Quatro pequenas lâminas");
 await fixture("cloister-reading",-14.6,-4.4);await shot("04-reading-gallery");await p.locator("#touchInteract").tap();await speak("anotações abertas");
 // Meet an actual visible citizen under the gallery; this is a real grimoire
 // contact, not a fabricated friendship, reward, class or authorization.
 await fixture(null,-14.6,2.4);await p.waitForFunction(()=>window.__auroraDebug.getNearbyActor()?.startsWith("school-citizen-"),undefined,{timeout:30000});
 const contact=await p.evaluate(()=>window.__auroraDebug.getNearbyActor().replace("school-citizen-",""));
 await p.locator("#touchInteract").tap();await speak("Pessoa conhecida registrada no grimório");
 assert(await p.evaluate(id=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress.contacts.met.includes(id),contact));
 await fixture("cloister-reading",-14.6,-4.4);
 await p.locator("#miniMapPanel").tap();assert((await p.locator("#castleMapLocation").innerText()).includes("Galeria de leitura"));assert.equal(await p.locator('[data-map-sector="cloister"]').getAttribute("aria-pressed"),"true");await shot("05-atlas-claustro");await p.locator("#closeCastleMap").tap();
 // Real portable backup and reload retain position plus legitimacy.
 await p.locator("#journeyButton").tap();const [save]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const file=await save.path(),data=JSON.parse(await readFile(file,"utf8"));assert.equal(data.format,"Aurora.1");assert.equal(data.records[0].room,"cloister");assert.deepEqual(data.records[1].academicAccess.events,["orientation-first-year"]);await p.locator("#journey form button").tap();
 const original=await snapshot("saved");await p.reload({waitUntil:"domcontentloaded"});await ready("cloister");const restored=await snapshot("restored");assert(Math.hypot(original.position[0]-restored.position[0],original.position[2]-restored.position[2])<.1);
 await p.setViewportSize({width:390,height:844});await shot("06-portrait-return");await interact("cloister-return",0,12.5);await ready("court");s=await snapshot("returned");assert(!s.cloister.active&&s.cloister.lastDisposal.disposedMeshes===7&&s.arrival.active===2);assert(Math.hypot(s.position[0]+10.5,s.position[2]-40.5)<.1);
 assert.equal(await p.evaluate(()=>window.__auroraDebug.scene.meshes.filter(m=>m.name.startsWith("Claustro |")).length),0);
 // Import actual save in the same browser to avoid concurrent GPU contexts;
 // after return, the recovery copy must remain the real terrace state.
 await p.locator("#journeyButton").tap();await Promise.all([p.waitForEvent("domcontentloaded"),p.locator("#saveFile").setInputFiles(file)]);await ready("cloister");assert.equal((await snapshot("portable-import")).room,"cloister");await p.locator("#journeyButton").tap();assert(await p.locator("#undoSave").isVisible());await Promise.all([p.waitForEvent("domcontentloaded"),p.locator("#undoSave").tap()]);await ready("court");assert.equal((await snapshot("recovery-return")).room,"court");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("CLOISTER_LOCKED_REAL_ORIENTATION_TOUCH_COLLISION_ATLAS_TEMPORUS_PORTABLE_RECOVERY_RETURN_PASS");
}finally{await writeFile(out+"/metrics.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
