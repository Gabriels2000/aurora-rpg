import assert from "node:assert/strict";
import {mkdir,readFile,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {grantAcademicAccess,emptyAcademicAccess} from "./src/academic-access.js";
import {outdoorDistricts,ARTES_ID,FUNDADORES_ID} from "./src/outdoor-districts.js";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/",out=process.env.AURORA_CAPTURE_DIR||"district-evidence";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,isMobile:true,acceptDownloads:true});
const p=await ctx.newPage(),errors=[],external=[],samples=[];p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
const base={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,temporusBonded:true};
base.academicAccess=grantAcademicAccess(emptyAcademicAccess(),{...base,prepared:true},{sectorId:"academic-floor-2",actorId:"academic-info-orientacao_academica"}).progress;
await p.addInitScript(base=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"cloister",x:0,z:12.5}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(base));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},base);
async function ready(room){await p.waitForFunction(room=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===room&&d.frameCount>5&&!d.paused&&!d.dialogOpen&&!document.querySelector("#sceneTransition.is-active,dialog[open]")&&document.getElementById("todayPanel").hidden;},room,{timeout:90000,polling:100});const f=await p.evaluate(()=>window.__auroraDebug.frameCount);await p.waitForFunction(f=>window.__auroraDebug.frameCount>f,f);}
async function fixture(id,x,z){await p.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z);},{x,z});if(id)await p.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:30000,polling:100});}
async function interact(id,x,z){await fixture(id,x,z);await p.locator("#touchInteract").tap();}
async function speak(text){await p.waitForFunction(text=>document.getElementById("dialogText").textContent.includes(text),text,{timeout:20000});await p.locator("#dialogClose").tap();}
async function snapshot(label){
 const s=await p.evaluate(()=>{const d=window.__auroraDebug;return {room:d.room,position:d.player.position.asArray(),district:d.getDistrictStatus(),cloister:d.getCloisterStatus(),sector:d.getSectorStatus(),temporus:d.getTemporusStatus(),population:d.getPopulationStatus(),telemetry:d.telemetry(),asset:window.__auroraAssetStatus(),arrival:d.getArrivalExtensionStatus()};});
 samples.push({label,...s});assert(s.asset.courtyardTriangles<=60000&&s.asset.courtyardDrawCalls<=25);assert(s.telemetry.activeLights<=3&&s.telemetry.estimatedSceneResourceMiB<=105&&s.telemetry.drawCalls<=150);assert(s.arrival.triangles<=12000&&s.arrival.groups<=6);
 if(s.district.active){assert.equal(s.sector.activeSectorId,s.district.active);assert(s.district.stats.triangles<=9000&&s.district.stats.batches===7);assert(!s.cloister.active&&s.arrival.active===0);assert(s.temporus.bonded&&s.temporus.mode==="follow"&&s.temporus.room===s.room);assert(s.population?.routes===3);}
 console.log("DISTRICT_SAMPLE",label,s.room,JSON.stringify(s.district.authorizations),s.telemetry.drawCalls,s.telemetry.activeLights,s.telemetry.estimatedSceneResourceMiB);return s;
}
async function shot(name){await p.screenshot({path:out+"/"+name+".png",timeout:45000});}
async function touchDrive(room,x,z,{blocked=false}={}){
 await ready(room);const cdp=await ctx.newCDPSession(p),r=await p.locator("#touch").boundingBox(),sx=r.x+r.width/2,sy=r.y+r.height/2;
 const v=await p.evaluate(({x,z})=>{const d=window.__auroraDebug,c=d.camera,px=d.player.position.x,pz=d.player.position.z,dx=x-px,dz=z-pz,n=Math.hypot(dx,dz),fx=c.target.x-c.position.x,fz=c.target.z-c.position.z,f=Math.hypot(fx,fz);return {rx:(dx*fz-dz*fx)/(n*f),ry:-(dx*fx+dz*fz)/(n*f)};},{x,z});
 const dispatch=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});await dispatch("touchStart",[{x:sx,y:sy,id:1}]);try{await dispatch("touchMove",[{x:sx+v.rx*r.width*.38,y:sy+v.ry*r.width*.38,id:1}]);await p.waitForFunction(()=>Math.hypot(window.__auroraDebug.input.right,window.__auroraDebug.input.down)>.4,undefined,{timeout:15000});
 if(blocked)await p.waitForFunction(()=>window.__auroraDebug.lastMovement?.blocked?.z===true||window.__auroraDebug.lastMovement?.blocked?.x===true,undefined,{timeout:30000});
 else await p.waitForFunction(({x,z})=>Math.hypot(window.__auroraDebug.player.position.x-x,window.__auroraDebug.player.position.z-z)<.6,{x,z},{timeout:70000,polling:100});
 }finally{await dispatch("touchEnd",[]);await cdp.detach();}
}
async function hallFromCloister(){await interact("cloister-return",0,12.5);await ready("court");await interact("portal",0,-10.8);await ready("hall");}
async function cloisterFromHall(){await interact("exit",0,-12.1);await ready("court");await interact("cloister-gate",-10.5,40.5);await ready("cloister");}
async function academic(dest,actor,x,z,clue){await hallFromCloister();await interact("grand-stairs",0,-53.2);await p.locator('[data-academic-sector="'+dest+'"]').tap();await ready(dest);await interact(actor,x,z);await speak(clue);await interact("academic-return",-2.25,5.6);await ready("hall");await cloisterFromHall();}
async function gate(def){await interact(def.gate.id,def.gate.x,def.gate.z);}
async function exit(def){await interact(def.ret.id,def.spawn.x,def.spawn.z);await ready("cloister");const s=await snapshot("return-"+def.id);assert(s.cloister.active&&!s.district.active&&s.district.lastDisposal.disposedMeshes===7);assert(Math.hypot(s.position[0]-def.returnSpawn.x,s.position[2]-def.returnSpawn.z)<.1);assert.equal(await p.evaluate(()=>window.__auroraDebug.scene.meshes.filter(m=>m.name.startsWith("Pátio das Artes Arcanas |")||m.name.startsWith("Pátio dos Fundadores |")).length),0);}
async function atlas(def,locked){await p.locator("#miniMapPanel").tap();await p.locator("#atlasSectorPicker").selectOption("'+def.id+'");assert.equal((await p.locator("#atlasLegend").innerText()).includes("selado"),locked);await shot("atlas-"+def.id+(locked?"-locked":""));await p.locator("#closeCastleMap").tap();}
async function exportSave(def){await p.locator("#journeyButton").tap();const [save]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const file=await save.path(),data=JSON.parse(await readFile(file,"utf8"));assert.equal(data.format,"Aurora.1");assert.equal(data.records[0].room,def.id);await p.locator("#journey form button").tap();return {file,data};}
try{
 const [art,found]=outdoorDistricts;await p.goto(url,{waitUntil:"domcontentloaded"});await ready("cloister");let s=await snapshot("initial-cloister");assert.deepEqual(s.district.authorizations,{[ARTES_ID]:false,[FUNDADORES_ID]:false});
 for(const def of outdoorDistricts){await gate(def);await speak("Portão selado");assert.equal(await p.evaluate(()=>window.__auroraDebug.room),"cloister");await atlas(def,true);}
 // Actual existing Magia I interaction unlocks only Artes Arcanas.
 await academic("academic-floor-4","academic-info-sala_de_magia_i",-11.25,-8.6,"O Pátio das Artes Arcanas");
 s=await snapshot("artes-authorized-only");assert.deepEqual(s.district.authorizations,{[ARTES_ID]:true,[FUNDADORES_ID]:false});
 await gate(art);await ready(ARTES_ID);await snapshot("artes-entry");await shot("01-artes-entrance");
 await touchDrive(ARTES_ID,0,4.8);await touchDrive(ARTES_ID,0,-2);await shot("02-artes-practice");
 await interact("artes-practice",0,-2);await speak("Nenhuma aula, conquista ou feitiço novo");
 // The integrated learned-spell presentation is a real wand animation plus
 // ephemeral contextual feedback, not a modal. Preserve the no-reward assertion.
 const beforeCast=await p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
 await p.keyboard.press("1");
 await p.locator("#quickSpellFeedback").waitFor({state:"visible"});
 assert.match(await p.locator("#quickSpellFeedback").innerText(),/Lumen.*luz na varinha.*Nenhum objeto foi alterado/);
 assert.equal(await p.evaluate(()=>window.__auroraDebug.getCastPresentation().variant),"lumen");
 assert.deepEqual(await p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).narrativeProgress),beforeCast.narrativeProgress);
 await p.waitForFunction(()=>!window.__auroraDebug.getCastPresentation()?.active);
 await fixture("artes-observation",5.4,-4.2);await touchDrive(ARTES_ID,5.4,-5.9,{blocked:true});s=await snapshot("artes-solid-pillar");assert(s.position[2]>-5.05);
 await atlas(art,false);const artSave=await exportSave(art);await p.reload({waitUntil:"domcontentloaded"});await ready(ARTES_ID);assert.equal((await snapshot("artes-reload")).room,ARTES_ID);
 await exit(art);await gate(found);await speak("Portão selado");
 // Real library orientation unlocks the second independent destination.
 await academic("academic-floor-6","academic-info-biblioteca_central",0,-37.4,"O Pátio dos Fundadores");
 s=await snapshot("both-authorized");assert.deepEqual(s.district.authorizations,{[ARTES_ID]:true,[FUNDADORES_ID]:true});
 await gate(found);await ready(FUNDADORES_ID);await snapshot("founders-entry");await shot("03-founders-entrance");
 await touchDrive(FUNDADORES_ID,-2.5,8);await touchDrive(FUNDADORES_ID,-2.5,-7.4);await shot("04-founders-memorial");
 await interact("founders-memory",0,-9.6);await speak("Três marcos representam Aurora, Brumafria e Raizalta");
 await fixture("founders-memory",0,-9.6);await touchDrive(FUNDADORES_ID,0,-12,{blocked:true});s=await snapshot("founders-solid-monolith");assert(s.position[2]>-10.68);
 await atlas(found,false);await p.setViewportSize({width:390,height:844});await shot("05-founders-portrait");
 const save=await exportSave(found);await exit(found);
 // User-facing portable import, followed by preserved prior C recovery.
 await p.locator("#journeyButton").tap();await Promise.all([p.waitForEvent("domcontentloaded"),p.locator("#saveFile").setInputFiles(save.file)]);await ready(FUNDADORES_ID);assert.equal((await snapshot("founders-imported")).room,FUNDADORES_ID);
 await p.locator("#journeyButton").tap();assert(await p.locator("#undoSave").isVisible());await Promise.all([p.waitForEvent("domcontentloaded"),p.locator("#undoSave").tap()]);await ready("cloister");assert.equal((await snapshot("founders-recovered-cloister")).room,"cloister");
 // Old valid Artes save is accepted after new sectors exist; missing
 // orientation grants are rejected by real import without changing room.
 await p.locator("#journeyButton").tap();const invalid=structuredClone(save.data);invalid.records[1].academicAccess=base.academicAccess;await p.locator("#saveFile").setInputFiles({name:"invalid-district.json",mimeType:"application/json",buffer:Buffer.from(JSON.stringify(invalid))});await p.waitForFunction(()=>document.querySelector("#saveReport").textContent.includes("incompatível"));await p.locator("#journey form button").tap();assert.equal(await p.evaluate(()=>window.__auroraDebug.room),"cloister");
 await p.locator("#journeyButton").tap();await Promise.all([p.waitForEvent("domcontentloaded"),p.locator("#saveFile").setInputFiles(artSave.file)]);await ready(ARTES_ID);await snapshot("artes-portable-import");
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("OUTDOOR_DISTRICTS_REAL_INDEPENDENT_GATE_UNLOCK_TOUCH_COLLISION_ATLAS_TEMPORUS_PORTABLE_RECOVERY_PASS");
}finally{await writeFile(out+"/metrics.json",JSON.stringify({samples,errors,external},null,2));await browser.close();}
