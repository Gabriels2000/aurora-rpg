// Sustained single-page sector transition stress. Reposition only at real
// interaction anchors, then activate the same UI/keyboard routes as the player.
// No direct scene loading, no new game systems, no physical device FPS claim.
import assert from "node:assert/strict";
import {readFile,writeFile,mkdir} from "node:fs/promises";
import {chromium} from "playwright";
import {dirname,resolve} from "node:path";
import {LESSONS,normalizeLessonProgress} from "./src/lesson-engine.js";
import {outdoorDistricts,ARTES_ID,FUNDADORES_ID} from "./src/outdoor-districts.js";
import {CORUJAL_ID,CORUJAL_LINK,CORUJAL_PARENT,corujalHeight} from "./src/corujal.js";
import {waitMovementReady} from "./movement-ready.mjs";
import {performance} from "node:perf_hooks";
import {ACADEMIC_ACCESS_EVENTS,academicStateFromSave} from "./src/academic-access.js";
import {academicSectors,academicPlan} from "./src/academic-sectors.js";
const url=(process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173").replace(/\/$/,"");
const duration=Math.max(1800,Number(process.env.AURORA_SOAK_SECONDS)||1800);
const output=resolve(process.env.AURORA_SOAK_REPORT||"../artifacts/aurora-lote7-final-soak.json");
await mkdir(dirname(output),{recursive:true});
const executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
const page=await context.newPage();
const samples=[],errors=[],external=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});
const began=performance.now();
const allSectors=true;
const mastery={version:1,records:Object.fromEntries(LESSONS.filter(l=>/^y1_magia_(0[1-9]|10)$/.test(l.id)).map(l=>[l.id,{stage:l.stages.length,step:0,mistakes:0}]))};
assert.equal(Object.keys(mastery.records).length,10);
// Coherent completed Magia fixture as in test-quick-spells-browser; no initial permissions.
assert.deepEqual(normalizeLessonProgress(mastery).records,mastery.records);
const seedStory={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,temporusBonded:true,lessonProgress:mastery};
const seedWallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]};

async function ready(room){await page.waitForFunction(room=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===room&&!d.paused&&(room==="court"||d.getSectorStatus().loaded)},room,{timeout:90000,polling:100});await waitMovementReady(page);}
async function near(id,x,z){await anchor(id,x,z);await actor(id);}
async function record(room,started,group=room){
 await ready(room);const initialFrame=await page.evaluate(()=>window.__auroraDebug.frameCount);await page.waitForFunction(frame=>window.__auroraDebug.frameCount>=frame+3&&window.__auroraDebug.scene.getActiveMeshes().length>0,initialFrame,{timeout:30000,polling:100});
 const data=await page.evaluate(()=>{const d=window.__auroraDebug,s=d.scene,t=d.telemetry(),status=d.getSectorStatus();return {room:d.room,meshCount:s.meshes.length,materialCount:s.materials.length,textureCount:s.textures.length,geometryCount:s.geometries.length,heapBytes:performance.memory?.usedJSHeapSize??null,telemetry:t,sector:status,ambient:d.getAmbientStatus(),pet:d.getTemporusStatus(),viewport:[innerWidth,innerHeight],save:JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))?.registration}});
 assert.equal(data.room,room);assert.equal(data.save,5);assert(data.telemetry.activeLights<=3);assert(data.telemetry.drawCalls===null||data.telemetry.drawCalls<=150);assert(data.telemetry.estimatedSceneResourceMiB<=105);
 for(const [key,disposal] of Object.entries(data.sector))if(key.startsWith("last")&&disposal?.disposed)assert.equal(disposal.remainingChildren??0,0,"Leaked sector children: "+key);
 assert(data.ambient.contextCount<=1&&data.ambient.activeSources<=6);assert(data.pet.bonded&&data.pet.room===room);
 (phase==="route"?routeSamples:samples).push({...data,group,seconds:((performance.now()-began)/1000).toFixed(2),loadingMs:Math.round(performance.now()-started)});
 await writeFile(output,JSON.stringify({complete:false,phase,duration,routeAudit,routeSamples,samples,errors,external,soakSeconds:soakBegan===null?0:(performance.now()-soakBegan)/1000},null,2));
 console.log("SOAK_SAMPLE",room,samples.length,data.meshCount,data.materialCount,data.textureCount,data.telemetry.estimatedSceneResourceMiB,data.telemetry.drawCalls);
}
async function hop(room,fn){const t=performance.now();await fn();await record(room,t);}
// Physical route helpers use actual UI, never scene loaders. Record anchor
// reposition separately (not evidence of walking), and route vs benchmark.
const routeAudit=[],routeSamples=[];let phase="route",soakBegan=null;
const log=(type,data={})=>{routeAudit.push({type,seconds:(performance.now()-began)/1000,...data});console.log("FINAL_SOAK",type,JSON.stringify(data));};
const pos=()=>page.evaluate(()=>{const d=window.__auroraDebug,p=d.player.position;return {room:d.room,x:p.x,y:p.y,z:p.z};});
const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
async function anchor(actor,x,z){await waitMovementReady(page);const before=await pos();await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z)},{x,z});await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor,{timeout:30000,polling:100});log("anchor-reposition",{actor,before,after:await pos()});}
async function actor(id){await waitMovementReady(page);await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:30000});await page.locator("#touchInteract").tap();}
async function closeMessage(text=""){await page.waitForFunction(t=>window.__auroraDebug.dialogOpen&&document.getElementById("dialogText").textContent.includes(t),text,{timeout:30000});await page.locator("#dialogClose").tap();await waitMovementReady(page);}
async function floor(id){await near("grand-stairs",0,-53.2);await page.locator('[data-academic-sector="'+id+'"]').tap();await ready(id);}
async function grant(id){const event=ACADEMIC_ACCESS_EVENTS.find(e=>e.id===id);assert(event);const plan=academicPlan(event.source,academicStateFromSave(await saved(),seedWallet));const a=event.source==="garden"?{id:"greenhouse-1",x:-15,z:-2.1}:plan.actors.find(a=>a.id===event.actor);assert(a,id);await near(a.id,a.x,a.z);await closeMessage();assert((await saved()).academicAccess.events.includes(id));log("real-permission",{id,actor:a.id});}
async function touchWalk(room,x,z){await ready(room);const before=await pos(),r=await page.locator("#touch").boundingBox();assert(r);const sx=r.x+r.width/2,sy=r.y+r.height/2,cdp=await context.newCDPSession(page);
 const v=await page.evaluate(({x,z})=>{const d=window.__auroraDebug,c=d.camera,dx=x-d.player.position.x,dz=z-d.player.position.z,n=Math.hypot(dx,dz),fx=c.target.x-c.position.x,fz=c.target.z-c.position.z,f=Math.hypot(fx,fz);return {u:(dx*fz-dz*fx)/(n*f),v:-(dx*fx+dz*fz)/(n*f)};},{x,z});
 assert(Math.hypot(x-before.x,z-before.z)>.48);const send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});await send("touchStart",[{x:sx,y:sy,id:1}]);try{await send("touchMove",[{x:sx+v.u*r.width*.38,y:sy+v.v*r.height*.38,id:1}]);await page.waitForFunction(()=>Math.hypot(window.__auroraDebug.input.right,window.__auroraDebug.input.down)>.35,undefined,{timeout:15000});await page.waitForFunction(({x,z})=>{const p=window.__auroraDebug.player.position;return Math.hypot(p.x-x,p.z-z)<.47;},{x,z},{timeout:120000,polling:50});}finally{await send("touchEnd",[]);await cdp.detach();}
 await page.waitForFunction(()=>window.__auroraDebug.input.right===0&&window.__auroraDebug.input.down===0);const after=await pos();assert(Math.hypot(after.x-before.x,after.z-before.z)>.15);log("actual-touch-walk",{before,after,target:{x,z}});return after;
}
async function keyWalk(room,x,z){await ready(room);const before=await pos();let keys=new Set(),frames=0,dist=Infinity,stalled=0;const t=performance.now();try{while(performance.now()-t<120000){const q=await page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,p=d.player.position,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:p.x,z:p.z,fx:f.x,fz:f.z,frame:d.frameCount};});const dx=x-q.x,dz=z-q.z,d=Math.hypot(dx,dz);if(d<=.48)break;if(d>=dist-.018){if(++stalled>65)throw Error("WASD stalled "+JSON.stringify({target:{x,z},q,d}));}else stalled=0;dist=d;const fwd=dx*q.fx+dz*q.fz,right=dx*q.fz-dz*q.fx,m=Math.max(Math.abs(fwd),Math.abs(right)),next=new Set();if(Math.abs(fwd)>=m*.44)next.add(fwd>0?"w":"s");if(Math.abs(right)>=m*.44)next.add(right>0?"d":"a");for(const key of keys)if(!next.has(key))await page.keyboard.up(key);for(const key of next)if(!keys.has(key))await page.keyboard.down(key);keys=next;await page.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,q.frame,{timeout:15000,polling:50});frames++;}}finally{for(const key of keys)await page.keyboard.up(key);}const after=await pos();assert(Math.hypot(after.x-x,after.z-z)<.65&&frames>0);assert(Math.abs(after.y-corujalHeight(after.x,after.z))<.03);log("actual-WASD-walk",{before,after,target:{x,z},frames});return after;}
async function atlas(room){await waitMovementReady(page);await page.locator("#miniMapPanel").tap();const loc=await page.locator("#castleMapLocation").innerText();assert(loc.trim());if([ARTES_ID,FUNDADORES_ID].includes(room)){await page.locator("#atlasSectorPicker").selectOption("'+room+'");assert(!(await page.locator("#atlasLegend").innerText()).includes("selado"));}if(room===CORUJAL_ID)assert(loc.includes("Corujal"));await page.locator("#closeCastleMap").tap();await waitMovementReady(page);log("atlas",{room,location:loc});}
const audio=()=>page.evaluate(()=>window.__auroraDebug.getAmbientStatus());
const audioIs=(key,value)=>page.waitForFunction(([k,v])=>window.__auroraDebug.getAmbientStatus()?.[k]===v,[key,value],{timeout:18000});
async function enableAudio(){assert.equal((await audio()).contextCount,0);assert.equal((await audio()).enabled,false);await waitMovementReady(page);if(!await page.locator("#technicalHud").evaluate(el=>el.open))await page.locator("#technicalHudToggle").tap();await page.locator("#ambientSettingsOpen").tap();await page.locator("#ambientSettings[open]").waitFor();await page.locator("#ambientEnable").tap();await audioIs("contextState","running");assert.equal((await audio()).contextCount,1);await page.locator("#ambientSettingsClose").tap();await waitMovementReady(page);log("explicit-audio-gesture",await audio());}
async function profile(expected){await audioIs("profile",expected);await page.waitForFunction(()=>window.__auroraDebug.getAmbientStatus().activeSources<=3,undefined,{timeout:18000});log("audio-sector-profile",{room:(await pos()).room,...await audio()});}
async function backgroundAudio(){await page.evaluate(()=>{Object.defineProperty(document,"hidden",{configurable:true,get:()=>true});document.dispatchEvent(new Event("visibilitychange"));});await audioIs("contextState","suspended");assert.equal((await audio()).activeSources,0);await page.evaluate(()=>{delete document.hidden;document.dispatchEvent(new Event("visibilitychange"));});await audioIs("contextState","running");log("simulated-visibility-audio-pause-resume",await audio());}
async function cast(spell,feedback){await page.locator("#quickSpellToggle").tap();assert(await page.locator('[data-quick-spell="'+spell+'"]').isVisible());await page.locator('[data-quick-spell="'+spell+'"]').tap();await page.locator("#magic").tap();await page.waitForFunction(s=>window.__auroraDebug.getCastPresentation()?.variant===s,spell,{timeout:15000});await page.waitForFunction(t=>document.getElementById("quickSpellFeedback").textContent.includes(t),feedback,{timeout:15000});await page.waitForFunction(()=>!window.__auroraDebug.getCastPresentation()?.active,undefined,{timeout:15000});log("real-cast",{spell,feedback});}
async function clock(){return page.evaluate(()=>{const d=window.__auroraDebug;d.saveStory();const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return {day:s.actionDay,block:s.actionBlockIndex,minute:s.actionMinute??0}});}
async function saveAndReload(room){const before=await pos(),time=await clock();await page.locator("#journeyButton").tap();const [dl]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);const data=JSON.parse(await readFile(await dl.path(),"utf8"));assert.equal(data.format,"Aurora.1");assert.equal(data.records[0].room,room);assert.equal(data.records[1].temporusBonded,true);assert.equal(data.records[1].actionDay,time.day);await page.locator("#journey form button").tap();await page.reload({waitUntil:"domcontentloaded"});await ready(room);const after=await pos();assert(Math.hypot(after.x-before.x,after.z-before.z)<.1&&Math.abs(after.y-before.y)<.1);assert.deepEqual(await clock(),time);assert.equal((await audio()).contextCount,0);assert.equal((await audio()).enabled,false);await enableAudio();log("portable-export-local-reload",{room,before,after,time});}
const hallReturn=()=>near("academic-return",-2.25,5.6);
async function enterCloister(){await near("exit",0,-10.8);await ready("court");await near("cloister-gate",-10.5,40.5);await ready("cloister");}
async function leaveCloister(){await near("cloister-return",0,12.5);await ready("court");await near("portal",0,-10.8);await ready("hall");}
async function district(def,walk){await hop(def.id,()=>near(def.gate.id,def.gate.x,def.gate.z));if(walk){await atlas(def.id);if(def.id===ARTES_ID){await touchWalk(def.id,0,4.8);await touchWalk(def.id,0,-2);await actor("artes-practice");await closeMessage("Nenhuma aula");}else{await touchWalk(def.id,-2.5,8);await touchWalk(def.id,-2.5,-7.4);await near("founders-memory",0,-9.6);await closeMessage("Três marcos");}}await hop("cloister",()=>near(def.ret.id,def.spawn.x,def.spawn.z));}
async function corujal(walk){await hop(CORUJAL_ID,()=>near(CORUJAL_LINK.id,CORUJAL_LINK.x,CORUJAL_LINK.z));if(walk){for(const [x,z,y] of [[-4,7,0],[0,7,1.5],[4,7,3],[7,7,3],[7,2,3],[7,-3,4.71],[7,-9,6]]){const p=await keyWalk(CORUJAL_ID,x,z);assert(Math.abs(p.y-y)<.36);}await page.waitForFunction(()=>window.__auroraDebug.getCorujalStatus().visual.activeOwls===4,undefined,{timeout:15000});await atlas(CORUJAL_ID);await record(CORUJAL_ID,performance.now());await saveAndReload(CORUJAL_ID);for(const [x,z] of [[7,-3],[7,2],[7,7],[4,7],[0,7],[-4,7],[-7,8.8]])await keyWalk(CORUJAL_ID,x,z);await actor("corujal-exit");}else await near("corujal-exit",-7,8.8);await ready(CORUJAL_PARENT);await record(CORUJAL_PARENT,performance.now());assert.equal(await page.evaluate(()=>window.__auroraDebug.getSectorStatus().lastCorujalDisposal.remainingChildren),0);}
async function fullRoute(){
 const beforeClock=await clock();await enableAudio();await profile("outdoor");
 await hop("garden",()=>near("garden-gate",9.5,10.85));await grant("botany-orientation");await anchor("garden-reserve-sign",-1.55,-31);await actor("garden-reserve-sign");await closeMessage("não colha");await touchWalk("garden",0,-36.7);await touchWalk("garden",0,-42.6);await touchWalk("garden",0,-45.2);await touchWalk("garden",0,-51.05);const bridge=await page.evaluate(()=>({location:document.querySelector("#miniMapCoords").textContent,reserve:window.__auroraDebug.getBotanicalReserveStatus(),probe:window.__auroraDebug.getGardenProbe(0,-51.05)}));assert(bridge.location.includes("Ponte")&&bridge.reserve.active===2&&!bridge.probe.blocked);await record("garden",performance.now());await touchWalk("garden",0,-60);assert((await page.locator("#miniMapCoords").innerText()).includes("Mirante"));await atlas("garden");
 await hop("court",()=>near("garden-return",0,6.2));await hop("hall",()=>near("portal",0,-10.8));await profile("hall");await backgroundAudio();
 await near("trophy",-25.7,-50.5);await closeMessage();log("NPC-context-dialogue",{actor:"trophy"});await anchor("veyr",0,-15.7);await page.locator("#compass").tap();await page.locator("#temporusSniffButton").tap();await page.waitForFunction(()=>document.querySelector("#dialogText").textContent.includes("Seraphina Veyr")&&window.__auroraDebug.getTemporusStatus().sniff?.visible===true);await closeMessage();log("Temporus-guidance",{actor:"veyr"});await actor("veyr");await closeMessage();log("NPC-dialogue",{actor:"veyr"});
 await cast("clarus","Nenhuma inscrição autorizada");await cast("lumen","Nenhum objeto foi alterado");
 await floor(CORUJAL_PARENT);assert(!(await page.evaluate(()=>window.__auroraDebug.getCorujalStatus().allowed)));await grant("orientation-first-year");assert(await page.evaluate(()=>window.__auroraDebug.getCorujalStatus().allowed));await grant("coordination-service-routes");
 await page.setViewportSize({width:844,height:390});await corujal(true);await hallReturn();await ready("hall");
 for(const [id,grants] of [["academic-floor-4",["defense-orientation"]],["academic-floor-6",["library-guidance"]],["academic-floor-7",["runes-guidance","south-tower-base"]],["academic-floor-8",["north-tower-base"]]]){await floor(id);for(const g of grants)await grant(g);await hallReturn();await ready("hall");}
 assert.equal((await saved()).academicAccess.events.length,ACADEMIC_ACCESS_EVENTS.length);
 await enterCloister();for(const def of outdoorDistricts)await district(def,true);await leaveCloister();
 await page.setViewportSize({width:390,height:844});await waitMovementReady(page);const t=await clock();assert.equal(t.day,beforeClock.day);assert(t.block>beforeClock.block||t.minute>beforeClock.minute,"Actual travel must advance internal clock");await page.locator("#journeyButton").tap();await page.locator("#journey[open]").waitFor();const p=await pos();await page.keyboard.down("ArrowRight");await page.waitForTimeout(3500);await page.keyboard.up("ArrowRight");assert.deepEqual(await pos(),p);assert.deepEqual(await clock(),t);await page.locator("#journey form button").tap();log("clock-travel-modal-pause",{beforeClock,after:t});await saveAndReload("hall");await hop("court",()=>near("exit",0,-10.8));
}

try{
 await page.addInitScript(({seedStory,seedWallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:10}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(seedStory));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(seedWallet));},{seedStory,seedWallet});
 await page.goto(url,{waitUntil:"domcontentloaded"});await record("court",began);
 await fullRoute();
 phase="benchmark";soakBegan=performance.now();
 const state=academicStateFromSave(await saved(),seedWallet);
 let cycles=0;
 do{
  await hop("garden",()=>near("garden-gate",9.5,10.85));
  await anchor("garden-lake-sign",-3.58,-43.57);await page.waitForFunction(()=>window.__auroraDebug.getBotanicalReserveStatus()?.active===2);await record("garden",performance.now(),"garden-reserve-lake");
  await hop("court",()=>near("garden-return",0,6.2));
  await hop("hall",()=>near("portal",0,-9.35));
  await hop("residence-aurora",async()=>{await near("grand-stairs",0,-53.2);await page.locator('[data-residence="aurora"]').tap()});
  await hop("hall",()=>near("residence-exit",0,7.5));
  if(allSectors){
    for(const sector of academicSectors.filter(s=>!s.parent)){
      await hop(sector.id,async()=>{await near("grand-stairs",0,-53.2);await page.locator('[data-academic-sector="'+sector.id+'"]').tap()});
      if(sector.id===CORUJAL_PARENT)await corujal(false);
      const plan=academicPlan(sector.id,state);
      for(const annex of academicSectors.filter(s=>s.parent===sector.id)){
        const actor=plan.actors.find(a=>a.destination===annex.id&&a.kind==="link");assert(actor);
        await hop(annex.id,()=>near(actor.id,actor.x,actor.z));
        await hop(sector.id,()=>near("academic-return",-2.25,5.6));
      }
      await hop("hall",()=>near("academic-return",-2.25,5.6));
    }
  }
  await enterCloister();await record("cloister",performance.now());for(const def of outdoorDistricts)await district(def,false);await leaveCloister();await record("hall",performance.now());
  await hop("court",()=>near("exit",0,-10.8));
  cycles++;
 }while((performance.now()-soakBegan)/1000<duration||cycles<4);
 assert((performance.now()-soakBegan)/1000>=1800);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 const rooms=[...new Set(samples.map(s=>s.group))];
 const stability=rooms.map(room=>{const values=samples.filter(s=>s.group===room);assert(values.length>=4,room+" missing repeated observations");const warm=values.slice(2);const keys=["meshCount","materialCount","textureCount","geometryCount"];const limits={meshCount:4,materialCount:2,textureCount:2,geometryCount:4};
  const deltas=Object.fromEntries(keys.map(key=>[key,Math.max(...warm.map(x=>x[key]))-Math.min(...warm.map(x=>x[key]))]));for(const key of keys)assert(deltas[key]<=limits[key],room+" resource growth "+key+" "+deltas[key]);return {room,samples:values.length,deltas};});
 await writeFile(output,JSON.stringify({complete:true,allSectors,minimumSeconds:duration,durationSeconds:(performance.now()-soakBegan)/1000,totalWallSeconds:(performance.now()-began)/1000,cycles,stability,routeAudit,routeSamples,samples,errors,external},null,2));
 console.log("LOTE7_FINAL_COMBINED_ROUTE_AND_1800S_SECTOR_SOAK_PASS",JSON.stringify({cycles,seconds:(performance.now()-soakBegan)/1000,stability}));
}catch(error){await writeFile(output,JSON.stringify({complete:false,phase,minimumSeconds:duration,soakSeconds:soakBegan===null?0:(performance.now()-soakBegan)/1000,routeAudit,routeSamples,samples,errors,external,failure:String(error.stack??error)},null,2));throw error;}finally{await context.close();await browser.close()}
