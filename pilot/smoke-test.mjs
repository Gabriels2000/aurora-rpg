import {readVisibleOverview,revealGrimoireText} from "./test-paged-ui-helpers.mjs";
import {finishArrivalLumen} from "./arrival-lumen-test-actions.mjs";
import {ARRIVAL_EXTENSION_BOUNDS} from "./src/arrival-court-plan.js";
import { chromium, webkit } from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling","--disable-renderer-backgrounding","--disable-backgrounding-occluded-windows"]});
const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[],externalRequests=[];
page.on("request",r=>{if(new URL(r.url()).origin!=="http://127.0.0.1:4173")externalRequests.push(r.url())});
page.on("pageerror",e=>errors.push("pageerror "+e.message));page.on("console",m=>{if(m.type()==="error")errors.push("console "+m.text())});page.on("requestfailed",r=>errors.push("request "+r.url()));page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url())});
// Lantern centers are intentionally solid (see the unchanged collision
// assertions below). Choose a real walkable approach and assert the line
// from the capsule toward the actual pedestal, rather than teleport inside.
async function placeAtValidLanternApproach(page,x,z){
 const result=await page.evaluate(({x,z})=>{
   const d=window.__auroraDebug,blocked=(x,z)=>d.getCollisionProbe(x,z).blocked;
   for(const radius of [1.10,1.25,1.50,1.75,2.00])for(let i=0;i<16;i++){
     const a=i*Math.PI/8,px=x+radius*Math.cos(a),pz=z+radius*Math.sin(a);
     if(blocked(px,pz))continue;
     const reach=Math.max(0,radius-.96),steps=Math.max(1,Math.ceil(reach/.10));let clear=true;
     for(let j=1;j<=steps;j++){const t=reach*j/steps/radius;if(blocked(px+(x-px)*t,pz+(z-pz)*t)){clear=false;break;}}
     if(!clear)continue;
     d.player.position.set(px,0,pz);d.collider.position.set(px,.86,pz);d.camera.target.set(px,1.05,pz);
     return {x:px,z:pz,blocked:blocked(px,pz),distance:Math.hypot(px-x,pz-z),clear};
   }
   return null;
 },{x,z});
 if(!result||result.blocked||!result.clear||result.distance>2.4)throw Error("No legitimate lantern approach: "+JSON.stringify({x,z,result}));
}
async function completeCeremonyThroughPortal(page){
 const approach=async (id,x,z)=>{
   await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,1.05,z)}, {x,z});
   await page.waitForFunction(id=>window.__auroraDebug?.getNearbyActor()===id,id,{timeout:20000});
   await page.keyboard.press("e");
 };
  // The journal permits walking, but explicit world actions remain guarded.
  // Close it before the real portal interaction. Do not skip ceremony.
 if(await page.locator("body").evaluate(el=>el.classList.contains("story-journal-open")))
   await page.locator("#storyToggle").click();
 await waitMovementReady(page);
 const permitted=await page.evaluate(()=>window.__auroraDebug.getCeremonyStatus().allowed);
 if(!permitted)throw Error("Ceremony prerequisite failed before portal interaction");
 await approach("portal",0,-10.8);
 await page.waitForFunction(()=>window.__auroraDebug?.getCeremonyStatus().active&&!document.querySelector("#sceneTransition")?.classList.contains("is-active"),undefined,{timeout:30000});
 await waitMovementReady(page);await approach("ceremony-basin",0,-.25);
 for(let i=0;i<3;i++)await page.locator("[data-ceremony-answer]").first().click({timeout:20000});
 await page.locator('#houseChoices [data-house="Aurora"]').click();
 await page.waitForFunction(()=>window.__auroraDebug.getQuestStep()===6&&window.__auroraDebug.getCeremonyStatus().active&&getComputedStyle(document.querySelector("#storyDialog")).display==="block",undefined,{timeout:30000});
}
async function frames(n){await page.waitForFunction(v=>window.__auroraDebug&&window.__auroraDebug.frameCount>=v,n,{timeout:90000,polling:100})}
try{
 await page.goto("http://127.0.0.1:4173",{waitUntil:"domcontentloaded"});
 const localIcon=await page.request.get("http://127.0.0.1:4173/favicon.ico");const iconBytes=await localIcon.body();if(localIcon.status()!==200||iconBytes.length<22||iconBytes.readUInt16LE(2)!==1)throw Error("Local icon HTTP/ICO gate failed: "+localIcon.status());console.log("LOCAL_FAVICON_HTTP_200",iconBytes.length);
 await page.waitForFunction(()=>window.__auroraDebug&&document.querySelector("#status"),undefined,{timeout:45000,polling:100});
 for (const name of ["aurora_academy_courtyard.glb","aurora_protagonist_rig.glb"]) { const r=await page.request.get("http://127.0.0.1:4173/assets/"+name); const b=await r.body(); if(r.status()!==200||b.length<20||b.subarray(0,4).toString()!=="glTF") throw Error(name+" HTTP/GLB check failed: "+r.status()); console.log("GLB_HTTP_200",name,b.length); }
 await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.();return a&&a.courtyardLoaded&&a.protagonistLoaded&&a.metadataLoaded&&!a.fatal&&["academy","cart","noticeboard","lantern3","east-wall","west-wall"].every(id=>a.colliderIds.includes(id))},undefined,{timeout:90000,polling:100});await frames(3);
 // Assert the imported rig's visible front tracks actual movement, not its backward axis.
 const movementFacingChecks = [];
 for (const [key, expected] of [["d", 1], ["a", -1], ["w", -1], ["s", 1]]) {
   await page.keyboard.down(key);
   await page.waitForFunction(({key, expected}) => {
     const m = window.__auroraDebug?.lastMovement;
     return m && m.keys.includes(key) && (key === "d" || key === "a" ? m.input.right === expected : m.input.down === expected) &&
       Math.hypot(m.displacement?.x || 0, m.displacement?.z || 0) > 0.001;
   }, {key, expected}, {timeout:10000,polling:50});
   await page.waitForFunction(() => {
     const d = window.__auroraDebug;
     return Number.isFinite(d?.facingDot) && d.facingDot > 0 &&
       Number.isFinite(d?.facingAlignment) && d.facingAlignment > 0.9;
   }, undefined, {timeout:10000,polling:50});
   const facing = await page.evaluate(() => ({dot:window.__auroraDebug.facingDot, alignment:window.__auroraDebug.facingAlignment,
     displacement:window.__auroraDebug.lastMovement.displacement}));
   // Sample the Walk clip while the same real movement key remains held.
   if (!Number.isFinite(facing.dot) || facing.dot <= 0 || !Number.isFinite(facing.alignment) || facing.alignment <= 0.9)
     throw new Error("PROTAGONIST_FORWARD_DOT_ASSERT_FAILED " + key + ": " + JSON.stringify(facing));
   const walkPlaying = await page.evaluate(() => window.__auroraAnimations?.Walk?.isPlaying === true);
   if (!walkPlaying) throw new Error("PROTAGONIST_WALK_ANIMATION_NOT_PLAYING " + key);
   await page.keyboard.up(key);
   await page.waitForFunction(() => window.__auroraAnimations?.Idle?.isPlaying === true &&
     window.__auroraAnimations?.Walk?.isPlaying === false, undefined, {timeout:10000,polling:50});
   movementFacingChecks.push({key, dot:+facing.dot.toFixed(4), alignment:+facing.alignment.toFixed(4), walk:"PASS", idleRestore:"PASS"});
 }
 console.log("PROTAGONIST_VISUAL_FACE_MOVEMENT_PASS", JSON.stringify(movementFacingChecks));

 await page.waitForFunction(()=>document.querySelector("#scheduleChip")?.textContent==="Dia 1 · 08:00 · Pátio",undefined,{timeout:15000,polling:100});
 await page.waitForFunction(()=>window.__auroraMiniMapStatus?.().renderCount>0,undefined,{timeout:15000,polling:100});
 const mapInitial=await page.evaluate(()=>window.__auroraMiniMapStatus?.());
 if(!mapInitial?.ready||mapInitial.anchorCount!==9)throw Error("Courtyard mini-map did not initialize with nine anchors: "+JSON.stringify(mapInitial));
 await page.locator("#miniMapPanel").click();
 await page.waitForFunction(()=>document.getElementById("castleMap").open&&document.querySelector('#castleMap [data-map-sector="court"]').getAttribute("aria-pressed")==="true");
 await page.locator("#atlasSectorPicker").selectOption("garden");
 await page.waitForFunction(()=>document.getElementById("atlasLegend").textContent.includes("Acesso ainda bloqueado"));
 await page.locator("#atlasPlus").click();await page.locator("#atlasReset").click();
 await page.locator("#atlasSectorPicker").selectOption("hall");
 const atlas=await page.evaluate(()=>({open:document.getElementById("castleMap").open,floors:new Set([...document.querySelectorAll("[data-map-sector]")].map(e=>e.dataset.mapSector).filter(id=>id==="hall"||/^academic-floor-[2-8]$/.test(id))).size,canvas:document.getElementById("atlasCanvas").width}));
 if(!atlas.open||atlas.floors!==8||atlas.canvas<260)throw Error("Expanded castle atlas invalid: "+JSON.stringify(atlas));
 await page.locator("#closeCastleMap").click();
 console.log("EXPANDED_CASTLE_ATLAS_PASS",JSON.stringify(atlas));
 await page.locator("#todayToggle").click();await page.locator("[data-today-scope=rest]").click();
 const todayInitial=await page.evaluate(()=>({visible:!document.querySelector("#todayPanel").hidden,expanded:document.querySelector("#todayToggle").getAttribute("aria-expanded"),day:document.querySelector("#todayDay").textContent,classes:[...document.querySelectorAll("#todayClasses li")].map(x=>x.textContent),agenda:document.querySelectorAll("#todayAgenda li").length,mission:document.querySelector("#todayMissionTitle").textContent,secondary:document.querySelector("#todaySideQuest").textContent}));
 if(!todayInitial.visible||todayInitial.expanded!=="true"||!todayInitial.day.startsWith("Segunda")||todayInitial.classes.length!==3||todayInitial.agenda!==13||todayInitial.mission!=="Chegue ao portal"||!todayInitial.secondary.includes("Missões secundárias"))throw Error("Today tab/agenda content failed: "+JSON.stringify(todayInitial));
 if(!await page.locator("#endDayButton").isDisabled())throw Error("Arrival can be ended before required objectives");
 await page.locator("#todayClose").click();
 if(await page.locator("#todayPanel").isVisible())throw Error("Today panel close button failed");
 console.log("MINIMAP_AND_TODAY_PANEL_PASS",JSON.stringify({map:mapInitial,today:todayInitial}));

 // Full first-year playable event flow: reuse the existing WebGL page to avoid a second simultaneous SwiftShader context.
 await page.waitForFunction(() => window.__auroraDebug && window.__auroraSchoolEvents && document.querySelector("#schoolEventPanel"), undefined, { timeout: 90000, polling: 100 });
 await page.waitForFunction(() => document.querySelectorAll("#schoolEventList .school-event-card").length === 1, undefined, { timeout: 10000 });
 if(await page.locator("#storyPanel").evaluate(e=>e.classList.contains("is-collapsed")))await page.locator("#storyToggle").click();if(await page.locator("#storyAdditionalDetails").getAttribute("open")===null)await page.locator("#storyAdditionalDetails > summary").click();const initialEventPanel = await page.locator("#schoolEventPanel").innerText();await page.locator("#storyToggle").click();
 if (!initialEventPanel.includes("Cerimônia de ingresso") || !initialEventPanel.includes("EM ANDAMENTO")) throw new Error("First-year event UI did not start visibly: " + initialEventPanel);
 async function moveToActor(id, x, z, learnLumen=false) {
   await page.evaluate(({x,z}) => {
     const d = window.__auroraDebug;
     d.player.position.set(x,0,z); d.collider.position.set(x,0.86,z); d.camera.target.set(x,1.05,z);
   }, {x,z});
   await page.waitForFunction(expected => window.__auroraDebug?.getNearbyActor() === expected, id, { timeout: 10000, polling: 100 });
   await page.keyboard.press("e");
   if(learnLumen)await finishArrivalLumen(page,{touch:false});
   await page.locator("#dialogClose").click();
 }
 await moveToActor("portal", 0, -10.8);
 await moveToActor("elowen", 0, .15);
 await moveToActor("mural", 8.6, -.2);
 await moveToActor("elowen", 0, .15,true);
 const firstLightStarted = await page.evaluate(() => window.__auroraSchoolEvents.getState().events.year1_first_light?.status);
 if (firstLightStarted !== "active") throw new Error("Learning Lumen did not start the First Light event");
 for (const [id,x,z] of [["lantern1",-6.8,-4.7],["lantern2",6.8,-4.7],["lantern3",3.8,7.4]]) {
   await placeAtValidLanternApproach(page,x,z);
   await page.waitForFunction(expected => window.__auroraDebug?.getNearbyLantern() === expected, id, { timeout: 10000, polling: 100 });
   await page.keyboard.press("1");
   await page.locator("#dialogClose").click();
 }
 await completeCeremonyThroughPortal(page);
 // The ceremony's actual acknowledgement and preparation deliberately hide
 // the journal. Finish those real steps before expanding the visible title
 // shelf. The second smoke scenario below still tests mid-preparation reload.
 await page.locator("#dialogClose").click();
 const prep=page.locator("#aurora-after-courtyard");await prep.waitFor({state:"visible",timeout:10000});
 await prep.locator("button").click();
 if(!await prep.locator(".ac-letter").isVisible())throw Error("Event ceremony letter missing");
 for(let i=0;i<3;i++)await prep.locator("button").click();
 await prep.locator(".ac-wallet").waitFor({state:"visible"});
 await prep.locator("button",{hasText:"Confirmar compra"}).click();
 await prep.locator("button",{hasText:"Seguir ao térreo da Academia"}).click();
 await page.waitForFunction(()=>window.__auroraDebug.room==="hall"&&!document.querySelector("#sceneTransition").classList.contains("is-active"),undefined,{timeout:30000});
 await page.locator("#storyToggle").waitFor({state:"visible",timeout:10000});
 if(await page.locator("#storyPanel").evaluate(e=>e.classList.contains("is-collapsed")))await page.locator("#storyToggle").click();
 if(await page.locator("#storyAdditionalDetails").getAttribute("open")===null)await page.locator("#storyAdditionalDetails > summary").click();
 if(!await page.locator("#schoolEventPanel").isVisible())throw Error("Completed event panel is not visible");
 const completedEvents = await page.evaluate(() => ({
   state: window.__auroraSchoolEvents.getState(),
   panel: document.querySelector("#schoolEventPanel")?.innerText
 }));
 if (completedEvents.state.events.year1_arrival_ceremony?.status !== "completed" ||
     completedEvents.state.events.year1_first_light?.status !== "completed" ||
     completedEvents.state.earnedTitles.length !== 2 ||
     !completedEvents.state.earnedTitles.includes("Primeiro Dia na Aurora") ||
     !completedEvents.state.earnedTitles.includes("Guardião da Primeira Luz") ||
     !completedEvents.panel.includes("CONCLUÍDO") ||
     !completedEvents.panel.includes("Título conquistado: Guardião da Primeira Luz")) {
   throw new Error("Year-one event completion/title/UI failed: " + JSON.stringify(completedEvents));
 }
 const repeatedRewardBlocked = await page.evaluate(() => {
   try { window.__auroraSchoolEvents.finish("year1_first_light"); return false; }
   catch { return window.__auroraSchoolEvents.getState().earnedTitles.length === 2; }
 });
 if (!repeatedRewardBlocked) throw new Error("Completed event granted or allowed a repeated reward");
 await page.setViewportSize({ width: 1600, height: 900 });
 await page.locator("#schoolEventList").evaluate(element => { element.style.maxHeight = "340px"; element.scrollTop = 0; });
 await page.waitForTimeout(150);
 await page.screenshot({ path: "../artifacts/aurora-year1-events.png", fullPage: false });
 await page.locator("#storyToggle").click();
 await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
 await page.waitForFunction(() => window.__auroraSchoolEvents && window.__auroraSchoolEvents.getState().events.year1_arrival_ceremony?.status === "completed" && window.__auroraSchoolEvents.getState().events.year1_first_light?.status === "completed", undefined, { timeout: 90000, polling: 100 });
 const restoredEvents = await page.evaluate(() => ({
   titles: window.__auroraSchoolEvents.getState().earnedTitles,
   arrival: window.__auroraSchoolEvents.getState().events.year1_arrival_ceremony.status,
   firstLight: window.__auroraSchoolEvents.getState().events.year1_first_light.status
 }));
 if (restoredEvents.titles.length !== 2 || restoredEvents.arrival !== "completed" || restoredEvents.firstLight !== "completed") throw new Error("Event save/restore failed: " + JSON.stringify(restoredEvents));
 console.log("YEAR1_PLAYABLE_EVENTS_PASS", JSON.stringify({ completedEvents, restoredEvents, repeatedRewardBlocked, screenshot: "../artifacts/aurora-year1-events.png" }));
 // Restore a clean first-arrival save for the remaining camera, collision and cutscene smoke checks.
 await page.evaluate(() => {
   const d = window.__auroraDebug;
   d.player.position.set(0,0,10); d.collider.position.set(0,0.86,10); d.camera.target.set(0,1.05,10);
   d.setStoryStateForTest({ questStep: 0, spellUnlocked: false, litLanterns: [], selectedHouse: null });
   for (const key of ["aurora-rpg-save-v1","aurora.schoolEvents.v1","aurora-pilot-v1","aurora-rpg-vitals-v1","aurora-rpg-economy-v1"]) localStorage.removeItem(key);
   // Legacy open courtyard test fixture: fresh portal spawn is tested by the separate real-walk gate.
   localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:10}));
 });
 await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
 await page.waitForFunction(() => window.__auroraDebug && window.__auroraAssetStatus?.().courtyardLoaded && window.__auroraAssetStatus?.().protagonistLoaded, undefined, { timeout: 90000, polling: 100 });
 await page.waitForFunction(() => document.querySelector("#scheduleChip")?.textContent === "Dia 1 · 08:00 · Pátio", undefined, { timeout: 15000, polling: 100 });
 await page.waitForFunction(() => window.__auroraMiniMapStatus?.().renderCount > 0, undefined, { timeout: 15000, polling: 100 });
 const canonData=await page.evaluate(async()=>{const [schedule,schoolEvents,glossary]=await Promise.all([fetch("/data/schedule.json").then(r=>r.json()),fetch("/data/school-events-year1.json").then(r=>r.json()),fetch("/data/year1/glossary.json").then(r=>r.json())]);const visual=window.__auroraVisualStatus?.();const narrativeIds=["year1_arrival_ceremony","year1_first_light"];const narrativeEvents=narrativeIds.map(id=>schoolEvents.events.find(e=>e.id===id));const runtimeEvents=narrativeIds.map(id=>schedule.year1RuntimeEvents?.find(e=>e.id===id));return {eventCount:schedule.specialEvents.length,specialEventsRemainPlanned:schedule.specialEvents.every(e=>e.planned===true&&e.implementationStatus==="PLANNED"&&e.playable===false),narrativeEventsImplemented:narrativeEvents.length===2&&narrativeEvents.every(e=>e?.implementationStatus==="IMPLEMENTED"),narrativeRuntimeRegistered:runtimeEvents.length===2&&runtimeEvents.every(e=>e?.implementationStatus==="IMPLEMENTED"),narrativeIds:narrativeEvents.map(e=>e?.id),lumen:glossary.spells.find(s=>s.name==="Lumen")?.internalClip,particleSystems:visual?.particleSystems||[],palette:visual?.palette,audio:visual?.audio,scheduleChip:document.querySelector("#scheduleChip")?.textContent};});
 if(canonData.eventCount!==10||!canonData.specialEventsRemainPlanned||!canonData.narrativeEventsImplemented||!canonData.narrativeRuntimeRegistered||canonData.lumen!=="CastLume"||!canonData.particleSystems.includes("autumn-golden-leaves")||!canonData.particleSystems.includes("warm-fireflies")||canonData.palette!=="autumn-twilight-moss"||canonData.audio!==false)throw Error("Canonical data/visual system mismatch: "+JSON.stringify(canonData));
 console.log("CANON_DATA_AND_AUTUMN_VISUAL_PASS",JSON.stringify(canonData));
 const collisionChecks=await page.evaluate(()=>{const probes={benchWest:[-8,7],benchEast:[8,7],pineWest:[-11,9],pineEast:[11,9],lantern1:[-6.8,-4.7],lantern2:[6.8,-4.7],elowen:[0,-1.5],academy:[0,-14],cart:[-9,2.5],noticeboard:[8.6,1],lantern3:[3.8,7.4],"east-wall":[17.7,0],"west-wall":[-17.7,0]};return Object.fromEntries(Object.entries(probes).map(([id,[x,z]])=>{const p=window.__auroraDebug.getCollisionProbe(x,z);return [id,p.blocked&&p.obstacleId===id]}));});
 if(Object.values(collisionChecks).some(pass=>!pass))throw Error("Collision metadata/probe mismatch: "+JSON.stringify(collisionChecks));
 await page.waitForFunction(()=>Number((document.querySelector("#fps")?.textContent||"").replace(/[^0-9]/g,""))>0,undefined,{timeout:15000,polling:100});
 const startup=await page.evaluate(()=>({cameraButton:Boolean(document.querySelector("#cameraRotate")),assetCredit:document.querySelector("#assetCredit")?.textContent,fps:document.querySelector("#fps")?.textContent,build:document.querySelector("#buildCommit")?.textContent,statusClass:document.querySelector("#status")?.className,audio:document.querySelectorAll("audio").length+Array.from(document.querySelectorAll("button[aria-label]:not(#ambientSettingsOpen)")).filter(b=>/(?:^|[^\p{L}])(?:som|áudio|audio|música|music|voz|voice|sound)(?:$|[^\p{L}])/iu.test(b.getAttribute("aria-label")??"")).length,ambient:window.__auroraDebug.getAmbientStatus(),ambientControl:document.querySelectorAll("#ambientSettingsOpen").length,interactVisible:getComputedStyle(document.querySelector("#touchInteract")).display!=="none",fallbackVisible:window.__auroraDebug.player.getChildMeshes().some(m=>m.name.startsWith("player-")&&m.visibility>0),activeLights:window.__auroraDebug.scene.lights.filter(light=>light.isEnabled()).length,telemetry:window.__auroraDebug.telemetry()}));
 const gpuProfiles=await page.evaluate(()=>({
   intelUhd620:window.__auroraDetectIntegratedGpu?.("ANGLE (Intel(R) UHD Graphics 620 Direct3D11)"),
   intelHd620:window.__auroraDetectIntegratedGpu?.("Intel(R) HD Graphics 620"),
   dedicated:window.__auroraDetectIntegratedGpu?.("NVIDIA GeForce RTX 3060")
 }));
 if(!gpuProfiles.intelUhd620||!gpuProfiles.intelHd620||gpuProfiles.dedicated)throw Error("Integrated GPU profile detection failed: "+JSON.stringify(gpuProfiles));
 if((startup.telemetry.softwareRendererDetected||startup.telemetry.rendererInfoUnavailable)&&startup.telemetry.qualityPreset!=="low")throw Error("Software/unknown renderer did not start on the low-cost preset: "+JSON.stringify(startup.telemetry));

 if(!startup.fps||startup.fps.includes("—"))throw Error("FPS did not leave placeholder after first rendered frame");
 if(!startup.cameraButton||startup.assetCredit!=="Texturas: Poly Haven (CC0)")throw Error("Camera control or Poly Haven credit missing");
  if(startup.activeLights!==2)throw Error("Runtime must start with only sky + sun; one lantern may add the third light: "+startup.activeLights);
 const assetBudget=await page.evaluate(()=>window.__auroraAssetStatus?.());
 if(!assetBudget||assetBudget.courtyardTriangles<40000||assetBudget.courtyardTriangles>60000||assetBudget.courtyardDrawCalls>25||assetBudget.courtyardStaticMeshesFrozen<=0||assetBudget.courtyardStaticMaterialsFrozen<=0)throw Error("Courtyard geometry/draw-call/static-freeze budget failed: "+JSON.stringify(assetBudget));
 const visualMeta=await page.evaluate(async()=>{const r=await fetch("/assets/courtyard_meta.json");return r.json();});
 if(!visualMeta.geometryBudget||visualMeta.geometryBudget.actualTriangles<40000||visualMeta.geometryBudget.actualTriangles>60000||visualMeta.geometryBudget.actualDrawGroups>25||visualMeta.bake?.ambientOcclusion!=="Cycles AO multiplied into baseColor textures")throw Error("Courtyard metadata/AO bake gate failed: "+JSON.stringify(visualMeta));
 if(!startup.build||startup.build.includes("__AURORA_BUILD_SHA__"))throw Error("Build SHA stamp was not replaced");
 if(startup.statusClass.includes("is-error")||await page.evaluate(()=>window.__auroraHasFatalError?.()))throw Error("Unexpected fatal status on successful startup");
 if(startup.interactVisible||startup.fallbackVisible)throw Error("Interaction/fallback visibility invalid: "+JSON.stringify(startup));
 await page.setViewportSize({ width: 390, height: 844 });
 const storyFixture = await page.evaluate(() => window.__auroraDebug.setStoryStateForTest({
   questStep: 5, spellUnlocked: true,
   litLanterns: ["lantern1", "lantern2", "lantern3"], selectedHouse: null
 }));
 if (storyFixture.questStep !== 5 || storyFixture.selectedHouse !== null) throw Error("Story fixture failed: " + JSON.stringify(storyFixture));
 const deviceProfiles = await page.evaluate(() => ({
   ipad: window.__auroraDetectTouchDevice({ userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15)", platform: "MacIntel", maxTouchPoints: 5, coarsePointer: false }),
   androidTablet: window.__auroraDetectTouchDevice({ userAgent: "Mozilla/5.0 (Linux; Android 14; SM-X620)", platform: "Linux armv8l", maxTouchPoints: 5, coarsePointer: true }),
   windowsTouchLaptop: window.__auroraDetectTouchDevice({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", platform: "Win32", maxTouchPoints: 10, coarsePointer: false }),
   desktop: window.__auroraDetectTouchDevice({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)", platform: "Win32", maxTouchPoints: 0, coarsePointer: false })
 }));
 if (!deviceProfiles.ipad || !deviceProfiles.androidTablet || deviceProfiles.windowsTouchLaptop || deviceProfiles.desktop) throw Error("Device profile detection failed: " + JSON.stringify(deviceProfiles));
 // Verify the journal can be expanded, then verify it is closed before
 // sending a world action, as the current HUD intentionally captures input.
 if (await page.locator("#storyPanel").evaluate(el => el.classList.contains("is-collapsed"))) await page.locator("#storyToggle").click();
 if(!await page.locator("body").evaluate(el=>el.classList.contains("story-journal-open")))throw Error("Mission journal did not expand");
 await page.locator("#storyToggle").click();
 if(await page.locator("body").evaluate(el=>el.classList.contains("story-journal-open")))throw Error("Mission journal did not close");
 await completeCeremonyThroughPortal(page);
 await page.locator("#dialogClose").click();
 await page.locator("#aurora-after-courtyard").waitFor({ state: "visible", timeout: 10000 });
 await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
 await page.waitForFunction(() => { const a = window.__auroraAssetStatus?.(); return a && a.courtyardLoaded && a.protagonistLoaded; }, undefined, { timeout: 90000, polling: 100 });
 await page.locator("#aurora-after-courtyard").waitFor({ state: "visible", timeout: 10000 });
 if (await page.locator("#aurora-corner-hud").isVisible()) throw Error("HUD should be hidden during the cutscene");
 await page.locator("#aurora-after-courtyard button").click();
 if (!(await page.locator("#aurora-after-courtyard .ac-letter").isVisible())) throw Error("Cutscene letter was not displayed");
 for (let i = 0; i < 2; i++) await page.locator("#aurora-after-courtyard button").click();
 await page.locator("#aurora-after-courtyard button").click();
 await page.locator("#aurora-after-courtyard .ac-wallet").waitFor({ state: "visible" });
 await page.locator("#aurora-after-courtyard button", { hasText: "Confirmar compra" }).click();
 await page.locator("#aurora-after-courtyard button", { hasText: "Seguir ao térreo da Academia" }).click();
  await page.waitForFunction(()=>window.__auroraDebug.room==="hall"&&!document.querySelector("#sceneTransition").classList.contains("is-active"),undefined,{timeout:30000});
  {const arrived=await page.evaluate(()=>({pos:JSON.parse(localStorage.getItem("aurora-pilot-v1")),story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))}));
  if(arrived.pos.room!=="hall"||arrived.story.postCeremonyArrivalPending||arrived.story.registration!==0)throw Error("POST_CEREMONY_SAFE_DIRECT_ARRIVAL "+JSON.stringify(arrived));}
 if (!(await page.locator("#aurora-corner-hud").isVisible())) throw Error("HUD did not return after the cutscene");
 const economyResult = await page.evaluate(() => JSON.parse(localStorage.getItem("aurora-rpg-economy-v1") || "null"));
 if (!economyResult || economyResult.studentCoins !== 4 || !economyResult.cutsceneCompleted ||
     !["field_notebook", "ink_and_quill", "beginner_rune_kit", "ingredient_pouch"].every(id => economyResult.inventory.some(item => item.id === id))) {
   throw Error("Cutscene purchase/economy persistence failed: " + JSON.stringify(economyResult));
 }
 await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
 await page.waitForFunction(() => window.__auroraAssetStatus?.().courtyardLoaded && window.__auroraAssetStatus?.().protagonistLoaded, undefined, { timeout: 90000, polling: 100 });
 await page.waitForTimeout(250);
 const restoredCutscene = await page.evaluate(() => ({
   save: JSON.parse(localStorage.getItem("aurora-rpg-economy-v1") || "null"),
   overlay: Boolean(document.querySelector("#aurora-after-courtyard")),
   hudVisible: Boolean(document.querySelector("#aurora-corner-hud") && !document.querySelector("#aurora-corner-hud").hidden)
 }));
 if (!restoredCutscene.save?.cutsceneCompleted || restoredCutscene.overlay || !restoredCutscene.hudVisible) {
   throw new Error("After-courtyard completion did not restore safely: " + JSON.stringify(restoredCutscene));
 }
 console.log("AFTER_COURTYARD_SAVE_RESTORE_PASS", JSON.stringify({ cutsceneCompleted: restoredCutscene.save.cutsceneCompleted, overlay: restoredCutscene.overlay, hudVisible: restoredCutscene.hudVisible }));
 const hudResult = await page.evaluate(() => {
   const root = document.querySelector("#aurora-corner-hud"), hud = window.__auroraDebug?.cornerHud;
   if (!root || !hud) return { missing: true };
   const dpad = document.querySelector("#touch");
   const rect = root.getBoundingClientRect(), dpadRect = dpad.getBoundingClientRect();
   const initial = { name: root.querySelector(".ch-name").textContent, hp: root.querySelector(".ch-hp-value").textContent,
     value: root.querySelector('[role="progressbar"]').getAttribute("aria-valuenow"),
     house: root.querySelector(".ch-house").textContent,
     verticalGap: Math.round(dpadRect.top - rect.bottom), visible: getComputedStyle(root).display !== "none" };
   window.__auroraPlayerVitals.damage(24);
   const updated = root.querySelector(".ch-hp-value").textContent;
   hud.setVisible(false);
   const hidden = getComputedStyle(root).display === "none";
   hud.setVisible(true);
   const restored = getComputedStyle(root).display !== "none";
   return { ...initial, updated, hidden, restored, persisted: JSON.parse(localStorage.getItem("aurora-rpg-vitals-v1") || "null")?.hp };
 });
 if (hudResult.missing || hudResult.name !== "Gabriel" || hudResult.hp !== "100/100" ||
     hudResult.value !== "100" || hudResult.house !== "Aurora" || hudResult.verticalGap < 0 ||
     !hudResult.visible || hudResult.updated !== "76/100" || !hudResult.hidden ||
     !hudResult.restored || hudResult.persisted !== 76) {
   throw Error("Integrated mobile corner HUD/vitals contract failed: " + JSON.stringify(hudResult));
 }
 console.log("AFTER_COURTYARD_CUTSCENE_PASS", JSON.stringify({ studentCoins: economyResult.studentCoins, inventory: economyResult.inventory.map(item => item.id) }));
 console.log("CORNER_HUD_MODULE_PASS", JSON.stringify(hudResult));
 await page.setViewportSize({ width: 1280, height: 720 });
 await page.addInitScript(() => {
   if (!sessionStorage.getItem("__aurora-smoke-reset")) {
     for (const key of ["aurora-rpg-save-v1", "aurora-rpg-vitals-v1", "aurora-rpg-economy-v1", "aurora-pilot-v1"]) localStorage.removeItem(key);
     // Direction/legacy-save regression uses the original open courtyard. The
     // fresh spawn/auto-arrival objective has its own actual-walk browser gate.
     localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:10}));
     sessionStorage.setItem("__aurora-smoke-reset", "1");
   }
 });
 await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
 await page.waitForFunction(() => window.__auroraDebug && window.__auroraAssetStatus?.().courtyardLoaded && window.__auroraAssetStatus?.().protagonistLoaded, undefined, { timeout: 90000, polling: 100 });

 
 if(externalRequests.length)throw Error("External requests detected (CDN forbidden): "+externalRequests.join(", "));
 const meshoptFree=await page.evaluate(async()=>{for(const name of ["aurora_academy_courtyard.glb","aurora_protagonist_rig.glb"]){const r=await fetch("/assets/"+name);const b=await r.arrayBuffer();const v=new DataView(b);const n=v.getUint32(12,true);const j=JSON.parse(new TextDecoder().decode(b.slice(20,20+n)));if((j.extensionsUsed||[]).includes("EXT_meshopt_compression")||(j.extensionsRequired||[]).includes("EXT_meshopt_compression"))return false;}return true});if(!meshoptFree)throw Error("A published GLB still requires EXT_meshopt_compression");
 const anim=await page.evaluate(()=>Object.fromEntries(Object.entries(window.__auroraAnimations||{}).map(([k,v])=>[k,Boolean(v)])));if(!anim.Idle||!anim.Walk||!anim.CastLume)throw Error("Idle/Walk/CastLume animation group missing: "+JSON.stringify(anim));
 if(startup.audio||startup.ambientControl!==1||startup.ambient?.enabled!==false||startup.ambient?.contextCount!==0||startup.ambient?.activeSources!==0)throw Error("Only default-silent contextual ambience is allowed: "+JSON.stringify(startup));
 await page.locator("#technicalHudToggle").click();
 for(const [value,label] of [["low","Baixa"],["balanced","Equilibrada"],["high","Alta"]]){
  await page.locator("#quality").selectOption(value);
  const qualityState = await page.evaluate(() => ({ value: document.querySelector("#quality")?.value, status: document.querySelector("#qualityStatus")?.textContent, renderer: window.__auroraDebug.telemetry().effectiveDpr }));
  console.log("QUALITY_SELECTION", JSON.stringify({ requested: value, expected: label, state: qualityState }));
  await page.waitForFunction(expected=>document.querySelector("#qualityStatus")?.textContent===expected,label,{timeout:5000});
  const effectiveDpr=await page.evaluate(()=>window.__auroraDebug.telemetry().effectiveDpr);
  const dprCap={low:1.0,balanced:1.25,high:1.5}[value];
  if(!Number.isFinite(effectiveDpr)||effectiveDpr>dprCap+0.01)throw Error("DPR cap exceeded for "+value+": "+effectiveDpr+" > "+dprCap);
 }
 await page.locator("#quality").selectOption("auto");
 const autoDpr=await page.evaluate(()=>window.__auroraDebug.telemetry().effectiveDpr);
 if(!Number.isFinite(autoDpr)||autoDpr>1.25+0.01)throw Error("Auto DPR cap exceeded: "+autoDpr+" > 1.25");
 await page.locator("#technicalHudToggle").click();
 const env=await page.evaluate(()=>({renderer:document.querySelector("#renderCanvas")?.getContext("webgl2")?.getParameter(0x1F01)||"unknown",frame:window.__auroraDebug.frameCount}));console.log("ENV",JSON.stringify(env));
 const basis=await page.evaluate(()=>{const f=window.__auroraDebug.camera.target.subtract(window.__auroraDebug.camera.position);f.y=0;f.normalize();return {forward:{x:f.x,z:f.z},right:{x:f.z,z:-f.x}}});
 const alphaBefore=await page.evaluate(()=>window.__auroraDebug.camera.alpha);await page.locator("#technicalHudToggle").click();await page.locator("#cameraRotate").click();await page.locator("#technicalHudToggle").click();await waitMovementReady(page);const alphaAfter=await page.evaluate(()=>window.__auroraDebug.camera.alpha);if(Math.abs(Math.atan2(Math.sin(alphaAfter-alphaBefore-Math.PI/2),Math.cos(alphaAfter-alphaBefore-Math.PI/2)))>0.01)throw Error("Camera rotate button failed to rotate exactly 90 degrees on one click: "+JSON.stringify({alphaBefore,alphaAfter}));for(let i=0;i<3;i++){await page.locator("#technicalHudToggle").click();await page.locator("#cameraRotate").click();await page.locator("#technicalHudToggle").click();await waitMovementReady(page);}const alphaRestored=await page.evaluate(()=>window.__auroraDebug.camera.alpha);if(Math.abs(Math.atan2(Math.sin(alphaRestored-alphaBefore),Math.cos(alphaRestored-alphaBefore)))>0.01)throw Error("Camera rotate button did not complete a full four-step cycle: "+JSON.stringify({alphaBefore,alphaRestored}));
 const expected={w:basis.forward,s:{x:-basis.forward.x,z:-basis.forward.z},ArrowUp:basis.forward,ArrowDown:{x:-basis.forward.x,z:-basis.forward.z},d:basis.right,ArrowRight:basis.right,a:{x:-basis.right.x,z:-basis.right.z},ArrowLeft:{x:-basis.right.x,z:-basis.right.z}};
 const report=[];
 for(const key of ["w","a","s","d","ArrowUp","ArrowLeft","ArrowDown","ArrowRight"]){
  const b=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,a:window.__auroraDebug.camera.alpha,b:window.__auroraDebug.camera.beta,f:window.__auroraDebug.frameCount,camera:window.__auroraDebug.cameraFollowStatus()}));
  await page.keyboard.down(key);let f;
  try{
   await page.waitForFunction(({start,k})=>{let d=window.__auroraDebug;return d&&d.frameCount>=start+4&&d.keys.has(k)&&d.lastMovement?.keys?.includes(k)},{start:b.f,k:key.toLowerCase()},{timeout:90000,polling:100});
   await page.waitForFunction(()=>Number.isFinite(window.__auroraDebug?.facingAlignment)&&window.__auroraDebug.facingAlignment>0.9,undefined,{timeout:10000,polling:50});
   f=await page.evaluate(()=>window.__auroraDebug.frameCount);
   
  }finally{await page.keyboard.up(key)}
  await frames(f+2);const a=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,a:window.__auroraDebug.camera.alpha,b:window.__auroraDebug.camera.beta,f:window.__auroraDebug.frameCount,camera:window.__auroraDebug.cameraFollowStatus()}));
  const dx=a.x-b.x,dz=a.z-b.z,dot=dx*expected[key].x+dz*expected[key].z;
  const alignment=await page.evaluate(()=>window.__auroraDebug.facingAlignment);
  const yawError=Math.acos(Math.max(-1,Math.min(1,alignment)));
  const cameraDx=a.camera.target.x-b.camera.target.x,cameraDz=a.camera.target.z-b.camera.target.z,cameraDot=cameraDx*expected[key].x+cameraDz*expected[key].z;const pass=dot>.08&&cameraDot>.01&&a.camera.lag<1.5&&Math.abs(a.a-b.a)<1e-8&&Math.abs(a.b-b.b)<1e-8;const row={key,result:pass&&yawError<0.35?"PASS":"FAIL",dx:+dx.toFixed(3),dz:+dz.toFixed(3),expectedDot:+dot.toFixed(3),facingDot:+alignment.toFixed(4),facingError:+yawError.toFixed(3),cameraDot:+cameraDot.toFixed(3),cameraLag:+a.camera.lag.toFixed(3)};report.push(row);console.log("DIRECTION",JSON.stringify(row));if(!pass||yawError>=0.35)throw Error("Direction/facing failed "+key);if(key==="w")await page.screenshot({path:"../artifacts/aurora-protagonist-walking.png"});if(key==="s")await page.screenshot({path:"../artifacts/aurora-protagonist-south.png"})
 }
 await page.locator("#storyToggle").click();
  const journalBefore=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
  await page.keyboard.down("w");
  try{
    await page.waitForFunction(before=>document.body.classList.contains("story-journal-open")&&Math.hypot(window.__auroraDebug.player.position.x-before.x,window.__auroraDebug.player.position.z-before.z)>.08,journalBefore,{timeout:20000});
  }finally{await page.keyboard.up("w");}
  await page.locator("#storyToggle").click();
  console.log("MISSION_JOURNAL_NONMODAL_WALK_PASS");
  const boundsStart=await page.evaluate(()=>{
   const d=window.__auroraDebug;d.player.position.set(19.2,0,15.2);d.collider.position.set(19.2,0.86,15.2);d.camera.target.set(0,1.05,0);return d.frameCount;
 });
 await frames(boundsStart+90);
 const cameraBounds=await page.evaluate(()=>{
   const d=window.__auroraDebug,status=d.cameraFollowStatus();
   const ok=status.target.x<=status.bounds.maxX+0.001&&status.target.x>=status.bounds.minX-0.001&&status.target.z<=status.bounds.maxZ+0.001&&status.target.z>=status.bounds.minZ-0.001&&status.target.x>17.5&&status.target.z>14.5&&status.lag<1.5;
   d.player.position.set(0,0,10);d.collider.position.set(0,0.86,10);d.camera.target.set(0,1.05,10);
   return {ok,target:status.target,lag:status.lag,bounds:status.bounds};
 });
 if(!cameraBounds.ok)throw Error("Camera follow/map bounds failed: "+JSON.stringify(cameraBounds));
 const metaBounds=await page.evaluate(async()=>{const r=await fetch("/assets/courtyard_meta.json");return (await r.json()).bounds;});
 // Original baked courtyard still owns its 3 unchanged sides. The independently
 // collidable southern landscape expands only maxZ; assert the exact effective bounds.
 const expectedCourtBounds={...metaBounds,maxZ:ARRIVAL_EXTENSION_BOUNDS.maxZ};
 if(Object.keys(expectedCourtBounds).some(key=>Math.abs(cameraBounds.bounds[key]-expectedCourtBounds[key])>0.001))throw Error("Camera bounds differ from original courtyard plus physical south extension: "+JSON.stringify({camera:cameraBounds.bounds,meta:metaBounds,expected:expectedCourtBounds}));
 const pos=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
 await page.evaluate(()=>{window.__auroraDebug.saveProgress();window.__auroraDebug.saveStory()});
 await page.waitForFunction(({x,z})=>{let s=JSON.parse(localStorage.getItem("aurora-pilot-v1")||"null");return s&&Math.abs(s.x-x)<.02&&Math.abs(s.z-z)<.02},pos,{timeout:15000,polling:100});
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-pilot-v1")||"null"));await page.reload({waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraDebug&&document.querySelector("#status"),undefined,{timeout:45000,polling:100});await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.();return a&&a.courtyardLoaded&&a.protagonistLoaded&&a.metadataLoaded&&!a.fatal},undefined,{timeout:90000,polling:100});await frames(12);
 await page.waitForFunction(()=>Number((document.querySelector("#fps")?.textContent||"").replace(/[^0-9]/g,""))>0,undefined,{timeout:90000,polling:100});
 const restored=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
 if(Math.abs(restored.x-saved.x)>.05||Math.abs(restored.z-saved.z)>.05)throw Error("Autosave restore failed");

 // Complete the playable first-arrival quest, not only engine startup and movement.
 async function moveStoryActor(x,z,id){
  await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,0.86,z);d.camera.target.set(x,1.05,z);},{x,z});
  const start=await page.evaluate(()=>window.__auroraDebug.frameCount);await frames(start+5);
  await page.waitForFunction(expected=>window.__auroraDebug.getNearbyActor()===expected,id,{timeout:10000,polling:100});
 }
 async function interactStoryActor(x,z,id){
  await moveStoryActor(x,z,id);await page.keyboard.press("e");
  await page.waitForFunction(()=>getComputedStyle(document.querySelector("#storyDialog")).display==="block",undefined,{timeout:5000});
  await page.locator("#dialogClose").click();
  await page.waitForFunction(()=>getComputedStyle(document.querySelector("#storyDialog")).display==="none",undefined,{timeout:5000});
 }
 async function castAtLantern(x,z,id){
  await placeAtValidLanternApproach(page,x,z);
  const start=await page.evaluate(()=>window.__auroraDebug.frameCount);await frames(start+5);
  await page.waitForFunction(expected=>window.__auroraDebug.getNearbyLantern()===expected,id,{timeout:10000,polling:100});
  await page.keyboard.press("1");
  await page.waitForFunction(()=>getComputedStyle(document.querySelector("#storyDialog")).display==="block",undefined,{timeout:5000});
  await page.locator("#dialogClose").click();
  await page.waitForFunction(expected=>{const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1")||"null");return s?.litLanterns?.includes(expected)},id,{timeout:5000});
  const activeLights=await page.evaluate(()=>window.__auroraDebug.scene.lights.filter(light=>light.isEnabled()).length);
  if(activeLights>3)throw Error("Lighting a lantern exceeded the three-light ceiling: "+activeLights);
 }
 if(await page.evaluate(()=>window.__auroraDebug.getQuestStep())!==0)throw Error("Fresh browser context did not start at first-year quest step 0");
 await interactStoryActor(0,-10.8,"portal");
 if(await page.evaluate(()=>window.__auroraDebug.getQuestStep())!==1)throw Error("Portal interaction did not advance first-year quest");
 await interactStoryActor(0,.15,"elowen");
 if(await page.evaluate(()=>window.__auroraDebug.getQuestStep())!==2)throw Error("First Elowen conversation did not advance quest");
 await interactStoryActor(8.6,-.2,"mural");
 if(await page.evaluate(()=>window.__auroraDebug.getQuestStep())!==3)throw Error("Notice board interaction did not advance quest");
 await moveStoryActor(0,.15,"elowen");await page.keyboard.press("e");await finishArrivalLumen(page,{touch:false});await page.locator("#dialogClose").click();
 const spellState=await page.evaluate(()=>({step:window.__auroraDebug.getQuestStep(),save:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")||"null")}));
 if(spellState.step!==4||!spellState.save?.spellUnlocked)throw Error("Elowen did not unlock Lumen: "+JSON.stringify(spellState));
 const lumenVisual=await page.evaluate(()=>window.__auroraDebug.getLumenVisual());
 if(!lumenVisual.learning||lumenVisual.plays!==1)throw Error("Learning Lumen did not trigger its animation: "+JSON.stringify(lumenVisual));
 console.log("LUMEN_LEARNING_ANIMATION_PASS",JSON.stringify(lumenVisual));
 await castAtLantern(-6.8,-4.7,"lantern1");
 await castAtLantern(6.8,-4.7,"lantern2");
 await castAtLantern(3.8,7.4,"lantern3");
 if(await page.evaluate(()=>window.__auroraDebug.getQuestStep())!==5)throw Error("Lighting all three lanterns did not unlock house selection");
 await completeCeremonyThroughPortal(page);
 await page.waitForFunction(()=>window.__auroraDebug.getQuestStep()===6,undefined,{timeout:5000});
 const journeySave=await page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")||"null"));
 if(journeySave?.selectedHouse!=="Aurora"||journeySave.litLanterns?.length!==3||!journeySave.spellUnlocked)throw Error("First-year journey did not persist its complete state: "+JSON.stringify(journeySave));
 await page.locator("#dialogClose").click();
 await page.locator("#aurora-after-courtyard").waitFor({ state: "visible", timeout: 10000 });
 await page.locator("#aurora-after-courtyard button").click();
 for (let i = 0; i < 2; i++) await page.locator("#aurora-after-courtyard button").click();
 await page.locator("#aurora-after-courtyard button").click();
 await page.locator("#aurora-after-courtyard .ac-wallet").waitFor({ state: "visible" });
 await page.locator("#aurora-after-courtyard button", { hasText: "Confirmar compra" }).click();
 await page.locator("#aurora-after-courtyard button", { hasText: "Seguir ao térreo da Academia" }).click();
  await page.waitForFunction(()=>window.__auroraDebug.room==="hall"&&!document.querySelector("#sceneTransition").classList.contains("is-active"),undefined,{timeout:30000});
  {const arrived=await page.evaluate(()=>({pos:JSON.parse(localStorage.getItem("aurora-pilot-v1")),story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1"))}));
  if(arrived.pos.room!=="hall"||arrived.story.postCeremonyArrivalPending||arrived.story.registration!==0)throw Error("POST_CEREMONY_SAFE_DIRECT_ARRIVAL "+JSON.stringify(arrived));}
 console.log("FIRST_YEAR_JOURNEY_PASS",JSON.stringify({questStep:6,spell:"Lumen",litLanterns:journeySave.litLanterns,selectedHouse:journeySave.selectedHouse,persisted:true,cutsceneCompleted:true}));
 await page.reload({waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>window.__auroraDebug&&window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraAssetStatus?.().metadataLoaded&&!window.__auroraAssetStatus?.().fatal,undefined,{timeout:90000,polling:100});
 const restoredJourney=await page.evaluate(()=>({step:window.__auroraDebug.getQuestStep(),save:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")||"null")}));
 if(restoredJourney.step!==6||restoredJourney.save?.selectedHouse!=="Aurora"||restoredJourney.save?.litLanterns?.length!==3||!restoredJourney.save?.spellUnlocked)throw Error("First-year story progress did not restore after reload: "+JSON.stringify(restoredJourney));
 console.log("FIRST_YEAR_JOURNEY_RESTORE_PASS",JSON.stringify(restoredJourney));
 // Place test fixtures at interaction radii. Production transitions use safe entrance spawns.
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
  if(await page.evaluate(()=>window.__auroraDebug.room)!=="hall")throw Error("POST_CEREMONY_RELOAD_NOT_HALL");
  await arrive(0,-10.8,"exit");
  await page.keyboard.press("e");
  await page.waitForFunction(()=>window.__auroraDebug.room==="court"&&!document.querySelector("#sceneTransition").classList.contains("is-active"));
  await arrive(9.5,10.85,"garden-gate");
 await page.keyboard.press("e");
 await page.waitForFunction(()=>document.querySelector("#dialogText").textContent.includes("Conclua a matrícula"));
 if(await page.evaluate(()=>window.__auroraDebug.room)!=="court")throw Error("Garden gate bypassed matriculation");
 await page.locator("#dialogClose").click();
 await arrive(0,-10.8,"portal");
 await page.keyboard.press("e");
 await page.waitForFunction(()=>window.__auroraDebug.room==="hall");
 await waitMovementReady(page);
 await page.keyboard.down("w");
 await page.waitForFunction(()=>window.__auroraDebug.player.position.z < -48,undefined,{timeout:20000,polling:50}).catch(async error=>{
   const state=await page.evaluate(()=>({position:window.__auroraDebug.player.position.asArray(),paused:window.__auroraDebug.paused,dialogOpen:window.__auroraDebug.dialogOpen,lastMovement:window.__auroraDebug.lastMovement}));
   throw new Error("G0 corridor traversal timed out: "+JSON.stringify(state)+"; "+error.message);
 });
 await page.keyboard.up("w");
 const g0 = await page.evaluate(() => ({join:window.__auroraDebug.getHallProbe(0,-32),gallery:window.__auroraDebug.getHallProbe(0,-50),exit:window.__auroraDebug.getHallProbe(0,-10.8),northWall:window.__auroraDebug.getHallProbe(0,-56.8),position:window.__auroraDebug.player.position.asArray()}));
 if(g0.join.blocked||g0.gallery.blocked||g0.exit.blocked||!g0.northWall.blocked||g0.gallery.bounds.minZ!==-61.5||g0.position[2]>-48)throw Error("Expanded G0 central gallery traversal failed: "+JSON.stringify(g0));
 const wings=await page.evaluate(()=>{
   const probe=(x,z)=>window.__auroraDebug.getHallProbe(x,z).blocked;
   const path=(from,to,z)=>{const step=from<to?0.25:-0.25;for(let x=from;step>0?x<=to:x>=to;x+=step)if(probe(x,z))return false;return true;};
   return {
     eastNorth:path(13.1,35.7,-50.5),eastSouth:path(13.1,35.7,-39.5),
     westNorth:path(-13.1,-35.7,-50.5),westSouth:path(-13.1,-35.7,-39.5),
     eastCenter:!probe(22.175,-45.25),westCenter:!probe(-22.175,-45.25),
     eastDividerBlocked:probe(14.35,-45.25),westDividerBlocked:probe(-14.35,-45.25),
     eastBenchBlocked:probe(27.6,-45.25),westBenchBlocked:probe(-27.6,-45.25),
     eastNorthBoundaryBlocked:probe(22.175,-60.7),westNorthBoundaryBlocked:probe(-22.175,-60.7),
     eastSouthBoundaryBlocked:probe(22.175,-30.1),westSouthBoundaryBlocked:probe(-22.175,-30.1),
     // Lote 7 enlarged the two lateral galleries. The former outer boundary
     // is now a legitimate interior path; the actual new exterior must block.
     eastFormerEdgeClear:!probe(37.3,-45.25),westFormerEdgeClear:!probe(-37.3,-45.25),
     eastNewAisle:path(37.3,50,-45.25),westNewAisle:path(-37.3,-50,-45.25),
     eastOuterBlocked:probe(51.2,-45.25),westOuterBlocked:probe(-51.2,-45.25),
     bounds:window.__auroraDebug.getHallProbe(22.175,-45.25).bounds
   };
 });
 if(!wings.eastNorth||!wings.eastSouth||!wings.westNorth||!wings.westSouth||
    !wings.eastCenter||!wings.westCenter||!wings.eastDividerBlocked||!wings.westDividerBlocked||
    !wings.eastBenchBlocked||!wings.westBenchBlocked||!wings.eastFormerEdgeClear||!wings.westFormerEdgeClear||!wings.eastNewAisle||!wings.westNewAisle||!wings.eastOuterBlocked||!wings.westOuterBlocked||
    !wings.eastNorthBoundaryBlocked||!wings.westNorthBoundaryBlocked||!wings.eastSouthBoundaryBlocked||!wings.westSouthBoundaryBlocked||wings.bounds.minX!==-52.3||wings.bounds.maxX!==52.3)
   throw Error("G0 four-passage/wings collision traversal failed: "+JSON.stringify(wings));
 async function walkHallAxis(key,axis,target,greater){
    await waitMovementReady(page);
    await page.keyboard.down(key);
    try{await page.waitForFunction(({axis,target,greater})=>{const p=window.__auroraDebug.player.position;return greater?p[axis]>target:p[axis]<target;},{axis,target,greater},{timeout:15000,polling:50});}
    catch(error){const state=await page.evaluate(()=>({position:window.__auroraDebug.player.position.asArray(),lastMovement:window.__auroraDebug.lastMovement,lastFrame:window.__auroraDebug.lastFrame,lastKeyEvent:window.__auroraDebug.lastKeyEvent,transition:document.querySelector("#sceneTransition")?.className,focused:document.activeElement?.id}));throw new Error("Keyboard traversal failed "+key+" "+axis+" "+target+": "+JSON.stringify(state)+"; "+error.message);}
    finally{await page.keyboard.up(key);}
  }
  await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(13,0,-50.5);d.collider.position.set(13,.86,-50.5);d.camera.target.set(13,1.05,-50.5);});
  await walkHallAxis("a","x",16,true);
  await walkHallAxis("s","z",-39.5,true);
  await page.screenshot({path:"../artifacts/aurora-g0-east-wing.png"});
  await walkHallAxis("d","x",12.5,false);
  await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(-13,0,-39.5);d.collider.position.set(-13,.86,-39.5);d.camera.target.set(-13,1.05,-39.5);});
  await walkHallAxis("d","x",-16,false);
  await walkHallAxis("w","z",-50.5,false);
  await page.screenshot({path:"../artifacts/aurora-g0-west-wing.png"});
  await walkHallAxis("a","x",-12.5,true);
  const keyboardWings=await page.evaluate(()=>({position:window.__auroraDebug.player.position.asArray(),room:window.__auroraDebug.room}));
  if(keyboardWings.room!=="hall"||Math.abs(keyboardWings.position[0])>13)throw Error("WASD did not traverse all four G0 passages: "+JSON.stringify(keyboardWings));
 // Exercise the newly walkable portion with actual WASD, preserving all
 // previous four-passage traversal assertions and checking both extensions.
 for(const sign of [1,-1]){
   await page.evaluate(sign=>{const d=window.__auroraDebug;d.player.position.set(sign*35.7,0,-45.25);d.collider.position.set(sign*35.7,.86,-45.25);d.camera.target.set(sign*35.7,1.05,-45.25);},sign);
   await walkHallAxis(sign===1?"a":"d","x",sign*42,sign===1);
   await walkHallAxis(sign===1?"d":"a","x",sign*36,sign===-1);
 }
 // Public hinged room doors open on approach from either side and close behind.
 await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(20.3,0,-50.5);d.collider.position.set(20.3,.86,-50.5);d.camera.target.set(20.3,1.05,-50.5);});
 await walkHallAxis("a","x",25,true);
 await page.waitForFunction(()=>window.__auroraDebug.getWingDoorStatus().find(door=>door.id==="door-clubs")?.fraction>.9,undefined,{timeout:10000,polling:100});
 await walkHallAxis("d","x",19,false);
 await page.waitForFunction(()=>window.__auroraDebug.getWingDoorStatus().find(door=>door.id==="door-clubs")?.fraction<.02,undefined,{timeout:10000,polling:100});
 console.log("G0_PUBLIC_DOOR_AUTO_OPEN_CROSS_CLOSE_PASS");

  await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(22.175,0,-45.25);d.collider.position.set(22.175,.86,-45.25);d.camera.target.set(22.175,1.05,-45.25);if(!d.saveProgress())throw Error("Could not save east-wing position");});
 await page.reload({waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>window.__auroraDebug?.room==="hall"&&Math.abs(window.__auroraDebug.player.position.x-22.175)<.1&&Math.abs(window.__auroraDebug.player.position.z+45.25)<.1,undefined,{timeout:90000,polling:100});
 await page.screenshot({path:"../artifacts/review/terreo-leste.png"});
 await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(-22.175,0,-45.25);d.collider.position.set(-22.175,.86,-45.25);d.camera.target.set(-22.175,1.05,-45.25);});
 await page.screenshot({path:"../artifacts/review/terreo-oeste.png"});
 const hallMetrics=await page.evaluate(()=>window.__auroraDebug.telemetry());
 if(!Number.isFinite(hallMetrics.fps)||!Number.isFinite(hallMetrics.drawCalls)||hallMetrics.estimatedSceneResourceMiB<=0)throw Error("G0 performance telemetry incomplete: "+JSON.stringify(hallMetrics));
 if(hallMetrics.drawCalls>150||hallMetrics.activeLights>3||hallMetrics.estimatedSceneResourceMiB>105)throw Error("G0 runtime budget exceeded (150 draw calls / 3 lights / 105 MiB estimate): "+JSON.stringify(hallMetrics));
 console.log("GROUND_FLOOR_G0_FOUR_PASSAGES_WASD_WINGS_SAVE_RELOAD_AND_METRICS_PASS",JSON.stringify({central:g0,wings,metrics:hallMetrics}));
 // Every newly separated room has a working label and at least one new interaction.
 for(const [x,z,id,label,line] of [
   [-25.7,-50.5,"trophy","Galeria da Taça das Casas","placas de honra"],
   [-26.6,-37.6,"portrait","Galeria de Retratos e Estátuas","guardiã"],
   [26.1,-51.4,"monitor","Galeria de Clubes","Monitora"],
   [26.1,-39.0,"student","Salão de Convivência","Estudante"],
   [0,-53.2,"grand-stairs","Grande escadaria","sete andares"]
 ]){
   await arrive(x,z,id);
   await page.waitForFunction(label=>document.querySelector("#roomNotice").textContent===label,label,{timeout:12000});
   await page.keyboard.press("e");
   await page.waitForFunction(line=>document.querySelector("#dialogText").textContent.includes(line),line,{timeout:12000});
   await page.locator("#dialogClose").click();
 }
 console.log("G0_ROOM_NAMES_PORTRAITS_NPCS_AND_STAIR_LOCK_PASS");
 await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(0,0,-10.8);d.collider.position.set(0,.86,-10.8);d.camera.target.set(0,1.05,-10.8);});
 await page.screenshot({path:"../artifacts/review/recepcao.png"});
 await visitStop(0,-15.7,"veyr",1);
 await visitStop(-7,-18.4,"register",2);
 await visitStop(7,-18.4,"director",3);
 await visitStop(0,-24.6,"seal",4);
 await page.reload({waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraDebug.room==="hall"&&window.__auroraDebug.registration===4);
 await page.screenshot({path:"../artifacts/review/salao.png"});
 await visitStop(0,-15.7,"veyr",5);
 await visitStop(0,-15.7,"veyr",5);
 // Optional discoveries use actual interaction/magic controls, never direct reward injection.
 await arrive(27.6,-46.6,"discovery-archivists-chest");
 await page.keyboard.press("e");
 await page.waitForFunction(()=>document.querySelector("#dialogText").textContent.includes("Folha dos primeiros arquitetos"));
 await page.locator("#dialogClose").click();
 await page.keyboard.press("e");
 await page.waitForFunction(()=>document.querySelector("#dialogText").textContent.includes("já registrou"));
 await page.locator("#dialogClose").click();
 await arrive(-27.6,-36.2,"discovery-guardian-seal");
 await page.keyboard.press("e");
 await page.waitForFunction(()=>document.querySelector("#dialogText").textContent.includes("Use Lumen"));
 await page.locator("#dialogClose").click();
 await page.locator("#magic").click();
 await page.waitForFunction(()=>document.querySelector("#dialogText").textContent.includes("Anotação da guardiã"));
 await page.locator("#dialogClose").click();
 const discoveries=await page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-economy-v1")).inventory.filter(i=>["aurora_page_first_architects","aurora_page_guardian_secret"].includes(i.id)));
 if(discoveries.length!==2||discoveries.some(i=>i.quantity!==1)||new Set(discoveries.map(i=>i.id)).size!==2)throw Error("Exploration one-time inventory reward failed: "+JSON.stringify(discoveries));
 console.log("EXPLORATION_CHEST_AND_LUMEN_SECRET_PASS");
 // End the introduction only once, then verify persistence through the same device transfer below.
 await page.locator("#todayToggle").click();await page.locator("[data-today-scope=rest]").click();
 if(!await page.locator("#endDayButton").isEnabled())throw Error("Completed arrival cannot be ended");
 await page.locator("#endDayButton").click();
 await page.waitForFunction(()=>document.querySelector("#scheduleChip")?.textContent.includes("Dia 2 · 07:00"));
 if(!await page.locator("#endDayButton").isDisabled())throw Error("Unimplemented future day can be skipped");
 const ended=await page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
 if(ended.actionDay!==2||ended.actionBlockIndex!==0||ended.arrivalDayClosed!==true||ended.registration!==5)throw Error("Day closure failed to save: "+JSON.stringify(ended));
 await page.waitForFunction(()=>!document.querySelector("#sceneTransition").classList.contains("is-active"));
 await page.locator("#todayClose").click();
 console.log("SCHOOL_DAY_END_ONCE_PASS");
 // Export from the expanded Clubs room beyond the old ±31 bounds.
 await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(35.7,0,-50.5);d.collider.position.set(35.7,.86,-50.5);d.camera.target.set(35.7,1.05,-50.5);if(!d.saveProgress())throw Error("Expanded wing save failed");});
 await page.locator("#journeyButton").click();
 const [wingDownload]=await Promise.all([page.waitForEvent("download",{timeout:10000}),page.locator("#exportSave").click()]);
 await page.locator("#journey form button").click();
 await arrive(0,-10.8,"exit");
 await page.keyboard.press("e");
 await page.waitForFunction(()=>window.__auroraDebug.room==="court");
 await page.waitForFunction(()=>{const s=window.__auroraDebug.getSectorStatus();return !s.loaded&&s.unloadCount===1&&s.childMeshes===0;});
 const disposed=await page.evaluate(()=>window.__auroraDebug.getSectorStatus());
 if(disposed.loaded||disposed.activeSectorId!==null||disposed.unloadCount!==1||disposed.childMeshes!==0||disposed.lastDisposal?.id!=="ground-floor-main"||!disposed.lastDisposal?.disposed||disposed.lastDisposal.rootChildrenBefore<=0||disposed.lastDisposal.remainingChildren!==0)throw Error("Ground-floor sector was not fully disposed on exit: "+JSON.stringify(disposed));
 const courtMetrics=await page.evaluate(()=>window.__auroraDebug.telemetry());
 console.log("GROUND_FLOOR_REGISTRATION_RESTORE_AND_DISPOSE_PASS",JSON.stringify({disposed,courtMetrics}));
 await page.locator("#journeyButton").click();
 const [download]=await Promise.all([page.waitForEvent("download",{timeout:10000}),page.locator("#exportSave").click()]);
 await page.locator("#journey form button").click();
 const second=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try {
   await second.goto("http://127.0.0.1:4173",{waitUntil:"domcontentloaded"});
   await second.waitForFunction(()=>window.__auroraAssetStatus?.().protagonistLoaded);
   await second.locator("#journeyButton").click();
   await second.locator("#saveFile").setInputFiles({name:"broken.json",mimeType:"application/json",buffer:Buffer.from("{}")});
   await second.waitForFunction(()=>document.querySelector("#saveReport").textContent.includes("incompatível"));
   if(await second.evaluate(()=>window.__auroraDebug.getQuestStep()!==0))throw Error("Corrupt save changed game");
   second.on("dialog",d=>d.accept());
   await Promise.all([second.waitForEvent("domcontentloaded"),second.locator("#saveFile").setInputFiles(await download.path())]);
   await second.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraDebug.registration===5&&window.__auroraDebug.getQuestStep()===6);
   await second.locator("#compass").click();
   const journal=await readVisibleOverview(second);
   const restoredDay=await second.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
   if(restoredDay.actionDay!==2||restoredDay.actionBlockIndex!==0||!restoredDay.arrivalDayClosed)throw Error("Day closure not restored from portable save");
   for(const name of ["Selo de matrícula","Lumen","Casa Aurora","3 de 3","Folha dos primeiros arquitetos","Anotação da guardiã","2 / 2 páginas"]) if(!journal.includes(name))throw Error("Grimório missing "+name);
   await second.screenshot({path:"../artifacts/review/grimorio.png"});
   if(await second.locator("#book [role=tab]").count()!==8)throw Error("Grimoire chapter tabs missing");
   await second.locator('[data-grim-tab="spells"]').click();
   if(!(await revealGrimoireText(second,"Lanternas acesas · 3 de 3")).includes("Lanternas acesas · 3 de 3"))throw Error("Learned Lumen disappeared from spell tab");
   await second.locator('[data-grim-tab="relics"]').click();
   await revealGrimoireText(second,"Folha dos primeiros arquitetos");
   const architects=second.locator("#grimPanel .grim-card").filter({hasText:"Folha dos primeiros arquitetos"});
   await architects.locator("details summary").click();
   if(!(await second.locator("#grimPanel details[open]").innerText()).includes("três mãos distintas"))throw Error("Discovery detail did not open");
   console.log("GRIMOIRE_CHAPTER_TABS_AND_DISCOVERY_DETAILS_PASS");
   await second.locator("#bookClose").click();
   console.log("GRIMOIRE_RESTORED_PASS");
   await second.locator("#journeyButton").click();
   await Promise.all([second.waitForEvent("domcontentloaded"),second.locator("#undoSave").click()]);
   await second.waitForFunction(()=>window.__auroraDebug?.getQuestStep()===0);
   console.log("CROSS_DEVICE_BACKUP_RESTORE_UNDO_PASS");
   await second.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded,undefined,{timeout:90000,polling:100});
   await second.locator("#journeyButton").click();
   await Promise.all([second.waitForEvent("domcontentloaded"),second.locator("#saveFile").setInputFiles(await wingDownload.path())]);
   await second.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&d?.room==="hall"&&d.registration===5&&d.getQuestStep()===6&&Math.abs(d.player.position.x-35.7)<.1&&Math.abs(d.player.position.z+50.5)<.1&&d.getSectorStatus().loaded},undefined,{timeout:90000,polling:100});
   await second.locator("#journeyButton").click();
   await Promise.all([second.waitForEvent("domcontentloaded"),second.locator("#undoSave").click()]);
   await second.waitForFunction(()=>window.__auroraDebug?.getQuestStep()===0&&window.__auroraDebug?.room==="court");
   console.log("CROSS_DEVICE_G0_WING_LOCATION_AND_UNDO_PASS");
 }finally {await second.close();await page.bringToFront();}
 // Actual garden gate interaction, navigation, collision, portable save and disposal.
 await arrive(9.5,10.85,"garden-gate");
 await page.keyboard.press("e");
 await page.waitForFunction(()=>window.__auroraDebug.room==="garden"&&window.__auroraDebug.getSectorStatus().activeSectorId==="garden-greenhouses");
 const gardenProbe=await page.evaluate(()=>{const d=window.__auroraDebug,p=(x,z)=>d.getGardenProbe(x,z).blocked;for(let x=-19;x<=19;x+=.2)if(p(x,4.5))return false;return p(7.5,0)&&p(-7.5,6.2)&&p(17.65,-3.8)&&!p(15,-2.1);});
 if(!gardenProbe)throw Error("Garden geometry/collision route failed");
 // Walk the two bridge spans with actual input, not coordinate injection across them.
 await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(4.8,0,4.5);d.collider.position.set(4.8,.86,4.5);d.camera.target.set(4.8,2.25,4.5);});
 await walkHallAxis("a","x",10.5,true);
 await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(-4.8,0,4.5);d.collider.position.set(-4.8,.86,4.5);d.camera.target.set(-4.8,2.25,4.5);});
 await walkHallAxis("d","x",-10.5,false);
 await page.evaluate(()=>{const d=window.__auroraDebug;d.player.position.set(15,0,3.4);d.collider.position.set(15,.86,3.4);d.camera.target.set(15,2.25,3.4);});
 await walkHallAxis("w","z",-1.1,false);
 await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="greenhouse-3");
 await page.keyboard.press("e");
 await page.waitForFunction(()=>document.querySelector("#dialogText").textContent.includes("Coleções"));
 await page.locator("#dialogClose").click();
 await page.screenshot({path:"../artifacts/review/estufas.png"});
 const gardenPos=await page.evaluate(()=>{const d=window.__auroraDebug;d.saveStory();return {x:d.player.position.x,z:d.player.position.z};});
 await page.locator("#journeyButton").click();
 const [gardenDownload]=await Promise.all([page.waitForEvent("download",{timeout:10000}),page.locator("#exportSave").click()]);
 await page.locator("#journey form button").click();
 await page.reload({waitUntil:"domcontentloaded"});
 await page.waitForFunction(({x,z})=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraDebug.room==="garden"&&window.__auroraDebug.getSectorStatus().activeSectorId==="garden-greenhouses"&&Math.abs(window.__auroraDebug.player.position.x-x)<.1&&Math.abs(window.__auroraDebug.player.position.z-z)<.1,gardenPos,{timeout:90000,polling:100});
 const gardenDevice=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 try{
   await gardenDevice.goto("http://127.0.0.1:4173",{waitUntil:"domcontentloaded"});
   await gardenDevice.waitForFunction(()=>window.__auroraAssetStatus?.().protagonistLoaded);
   gardenDevice.on("dialog",d=>d.accept());
   await gardenDevice.locator("#journeyButton").click();
   await Promise.all([gardenDevice.waitForEvent("domcontentloaded"),gardenDevice.locator("#saveFile").setInputFiles(await gardenDownload.path())]);
   await gardenDevice.waitForFunction(({x,z})=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraDebug.room==="garden"&&window.__auroraDebug.getSectorStatus().activeSectorId==="garden-greenhouses"&&Math.abs(window.__auroraDebug.player.position.x-x)<.1&&Math.abs(window.__auroraDebug.player.position.z-z)<.1,gardenPos,{timeout:90000,polling:100});
 }finally{await gardenDevice.close();await page.bringToFront();}
 await arrive(0,6.2,"garden-return");
 await page.keyboard.press("e");
 await page.waitForFunction(()=>window.__auroraDebug.room==="court"&&window.__auroraDebug.getSectorStatus().lastGardenDisposal?.remainingChildren===0);
 console.log("GARDEN_GATE_BRIDGES_ESTUFAS_PORTABLE_RESTORE_AND_DISPOSAL_PASS");

 // Reload completion is not render-loop readiness: wait for 12 actual scene frames
  // before measuring a sustained FPS window, avoiding startup/first-frame noise.
  await page.bringToFront();
  const readyFrame=await page.evaluate(()=>window.__auroraDebug.frameCount);
  await frames(readyFrame+12);
  await page.waitForFunction(()=>Number((document.querySelector("#fps")?.textContent||"").replace(/[^0-9]/g,""))>0,undefined,{timeout:90000,polling:100});
  const fpsWindowStart=await page.evaluate(()=>{
    const probe={count:0,start:performance.now(),lastAt:0,deltas:[]};
    window.__auroraRafProbe=probe;
    const tick=now=>{probe.count++;if(probe.lastAt)probe.deltas.push(now-probe.lastAt);probe.lastAt=now;requestAnimationFrame(tick)};
    requestAnimationFrame(tick);
    return {frameCount:window.__auroraDebug.frameCount,frameTimeSampleTotal:window.__auroraDebug.frameTimeSampleTotal,at:performance.now()};
  });
  await page.waitForTimeout(3000);
  const fpsWindowEnd=await page.evaluate(()=>({frameCount:window.__auroraDebug.frameCount,at:performance.now(),
    lastFrameAt:window.__auroraDebug.lastFrameAt,visibilityState:document.visibilityState,focused:document.hasFocus(),
    frameTimeSamples:window.__auroraDebug.frameTimeSamples,frameTimeSampleTotal:window.__auroraDebug.frameTimeSampleTotal,rafProbe:{...window.__auroraRafProbe,deltas:[...window.__auroraRafProbe.deltas]}}));
  const telemetry=await page.evaluate(()=>window.__auroraDebug.telemetry());
  const fpsAverage=(fpsWindowEnd.frameCount-fpsWindowStart.frameCount)/Math.max(0.001,(fpsWindowEnd.at-fpsWindowStart.at)/1000);
  const frameSampleCount=fpsWindowEnd.frameTimeSampleTotal-fpsWindowStart.frameTimeSampleTotal;
  const frameTimes=fpsWindowEnd.frameTimeSamples.slice(-Math.min(frameSampleCount,fpsWindowEnd.frameTimeSamples.length)).filter(value=>Number.isFinite(value)&&value>0).sort((a,b)=>a-b);
  const frameTimeMedianMs=frameTimes.length?(frameTimes.length%2?frameTimes[(frameTimes.length-1)/2]:(frameTimes[frameTimes.length/2-1]+frameTimes[frameTimes.length/2])/2):0;
  const rafDeltas=fpsWindowEnd.rafProbe.deltas.filter(value=>Number.isFinite(value)&&value>0).sort((a,b)=>a-b);
  const rafMedianMs=rafDeltas.length?(rafDeltas.length%2?rafDeltas[(rafDeltas.length-1)/2]:(rafDeltas[rafDeltas.length/2-1]+rafDeltas[rafDeltas.length/2])/2):0;
  if(!Number.isFinite(fpsAverage)||fpsAverage<3.5||!Number.isFinite(frameTimeMedianMs)||frameTimeMedianMs<=0||
     fpsWindowEnd.rafProbe.count<12||!telemetry.activeTriangles||telemetry.drawCalls===null||fpsWindowEnd.visibilityState!=="visible")
    throw Error("Runtime telemetry incomplete: "+JSON.stringify({fpsAverage,requiredFpsAverage:3.5,frameTimeMedianMs,frameTimes,
      rafCount:fpsWindowEnd.rafProbe.count,rafMedianMs,rafDeltas:rafDeltas.slice(-12),
      fpsWindowStart,fpsWindowEnd:{...fpsWindowEnd,frameTimeSamples:frameTimes},fpsLabel:await page.locator("#fps").textContent(),telemetry}));
  console.log("DESKTOP_TELEMETRY",JSON.stringify({fpsAverage:+fpsAverage.toFixed(2),frameTimeMedianMs:+frameTimeMedianMs.toFixed(2),
    frameTimeSampleCount:frameTimes.length,rafCount:fpsWindowEnd.rafProbe.count,rafMedianMs:+rafMedianMs.toFixed(2),
    frames:fpsWindowEnd.frameCount-fpsWindowStart.frameCount,...telemetry}));
  await page.screenshot({path:"../artifacts/aurora-browser-smoke.png"});
 await page.close(); // Release desktop WebGL context before starting the mobile browser pass.
 const mobilePage=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1});
 mobilePage.on("pageerror",e=>errors.push("mobile pageerror "+e.message));
 mobilePage.on("console",m=>{if(m.type()==="error")errors.push("mobile console "+m.text())});
 mobilePage.on("requestfailed",r=>errors.push("mobile request "+r.url()));
 mobilePage.on("response",r=>{if(r.status()>=400)errors.push("mobile HTTP "+r.status()+" "+r.url())});
 mobilePage.on("request",r=>{if(new URL(r.url()).origin!=="http://127.0.0.1:4173")externalRequests.push(r.url())});
 await mobilePage.goto("http://127.0.0.1:4173",{waitUntil:"domcontentloaded"});
 await mobilePage.waitForFunction(()=>window.__auroraDebug&&document.querySelector("#status"),undefined,{timeout:45000,polling:100});
 await mobilePage.waitForFunction(()=>window.__auroraDebug.frameCount>=12,undefined,{timeout:90000,polling:100});
 await mobilePage.waitForFunction(()=>Number((document.querySelector("#fps")?.textContent||"").replace(/[^0-9]/g,""))>0,undefined,{timeout:90000,polling:100});
 await mobilePage.waitForFunction(()=>{const a=window.__auroraAssetStatus?.();return a&&a.courtyardLoaded&&a.protagonistLoaded&&a.metadataLoaded&&!a.fatal},undefined,{timeout:90000,polling:100});
 for(const name of ["aurora_academy_courtyard.glb","aurora_protagonist_rig.glb"]){const r=await mobilePage.request.get("http://127.0.0.1:4173/assets/"+name);if(r.status()!==200)throw Error("Mobile GLB HTTP failure "+name);}
 // Keep a touch contact down through capture. Check the deformed face against
 // both the resolved motion and the camera so a reversed model cannot pass.
 await mobilePage.screenshot({path:"../artifacts/aurora-arrival.png"});
 const touchSession = await mobilePage.context().newCDPSession(mobilePage);
 const stick = mobilePage.locator("#touch"), stickRect = await stick.boundingBox();
 if(!stickRect)throw Error("Virtual joystick hit target missing");
 const cx=stickRect.x+stickRect.width/2, cy=stickRect.y+stickRect.height/2;
 await touchSession.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:cx,y:cy,id:1}]});
 await touchSession.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:cx,y:cy-42,id:1}]});
 try{
   await mobilePage.waitForFunction(()=>window.__auroraDebug.input.down < -0.75 && window.__auroraDebug.lastMovement.input.down < -0.75 && window.__auroraDebug.facingAlignment>0.96,{},{timeout:15000,polling:40});
   const sample=await mobilePage.evaluate(()=>({input:window.__auroraDebug.input,joystick:window.__auroraDebug.lastFrame.joystick,alignment:window.__auroraDebug.facingAlignment,walk:window.__auroraAnimations?.Walk?.isPlaying}));
   if(!sample.walk||sample.input.down>=-.75)throw Error("Virtual joystick failed to drive Walk: "+JSON.stringify(sample));
   const activePointerIds=await mobilePage.evaluate(()=>window.__auroraDebug.activePointers.map(([id])=>id));
   if(activePointerIds.length!==1)throw Error("Virtual joystick did not retain exactly one active pointer: "+JSON.stringify(activePointerIds));
   await mobilePage.evaluate(()=>window.dispatchEvent(new Event("blur")));
   await mobilePage.waitForFunction(()=>window.__auroraDebug.activePointers.length===0&&window.__auroraDebug.input.right===0&&window.__auroraDebug.input.down===0,undefined,{timeout:5000,polling:40});
   const blurRelease=await mobilePage.evaluate(id=>({captured:document.querySelector("#touch").hasPointerCapture(id),active:window.__auroraDebug.activePointers.length}),activePointerIds[0]);
   if(blurRelease.captured||blurRelease.active!==0)throw Error("Joystick pointer capture survived window blur: "+JSON.stringify(blurRelease));
   await mobilePage.screenshot({path:"../artifacts/aurora-protagonist-joystick-forward.png"});
   console.log("VIRTUAL_JOYSTICK_FORWARD_PASS",JSON.stringify(sample));
 }finally{await touchSession.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
 await mobilePage.waitForFunction(()=>window.__auroraDebug.input.down===0&&window.__auroraDebug.input.right===0);
 await mobilePage.locator("#storyToggle").click();
 const journalTouchBefore=await mobilePage.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
 const hit=await mobilePage.evaluate(({x,y})=>Boolean(document.elementFromPoint(x,y)?.closest("#touch")),{x:cx,y:cy});
 if(!hit)throw Error("MISSION_JOURNAL_TOUCH_CONTROL_OBSCURED");
 await touchSession.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:cx,y:cy,id:2}]});
 try{
   await touchSession.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:cx,y:cy+42,id:2}]});
   await mobilePage.waitForFunction(before=>document.body.classList.contains("story-journal-open")&&Math.hypot(window.__auroraDebug.player.position.x-before.x,window.__auroraDebug.player.position.z-before.z)>.08,journalTouchBefore,{timeout:20000});
 }finally{await touchSession.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
 await mobilePage.locator("#storyToggle").click();
 console.log("MISSION_JOURNAL_TOUCH_WALK_PASS");
 await touchSession.detach();
 const storyMobile=await mobilePage.evaluate(()=>({collapsed:document.querySelector("#storyPanel")?.classList.contains("is-collapsed"),summary:document.querySelector("#storySummary")?.textContent,schedule:document.querySelector("#scheduleChip")?.textContent,scheduleVisible:getComputedStyle(document.querySelector("#scheduleChip")).display!=="none",qualityStatus:getComputedStyle(document.querySelector("#qualityStatus")).display}));
 const miniMapMobile=await mobilePage.locator("#miniMapPanel").boundingBox();
 const mobileHudGeometry=await mobilePage.evaluate(()=>{
   const box=id=>{const r=document.querySelector(id).getBoundingClientRect();return {left:r.left,right:r.right,top:r.top,bottom:r.bottom,width:r.width,height:r.height}};
   return {map:box("#miniMapPanel"),mission:box("#storyPanel"),controls:box("#hud>div:nth-child(2)"),
     graphics:box("#hud>div:nth-child(2) label.chip"),interact:box("#touchInteract"),card:box("#aurora-corner-hud"),
     crest:box("#aurora-corner-hud .ch-crest")};
 });
 if(!miniMapMobile||miniMapMobile.width>160||miniMapMobile.x+miniMapMobile.width>390||miniMapMobile.y<0)throw Error("Mobile mini-map is outside its safe layout: "+JSON.stringify(miniMapMobile));
 if(mobileHudGeometry.map.top < mobileHudGeometry.mission.bottom + 8)throw Error("MOBILE_MAP_MISSION_OVERLAP: "+JSON.stringify(mobileHudGeometry));
 if(mobileHudGeometry.graphics.right > 390 || mobileHudGeometry.controls.right > 390)throw Error("MOBILE_GRAPHICS_CLIPPED: "+JSON.stringify(mobileHudGeometry));
 await mobilePage.locator("#miniMapPanel").click();
 const atlasPhone=await mobilePage.locator("#castleMap").boundingBox();
 if(!atlasPhone||atlasPhone.width>390||atlasPhone.x<0)throw Error("MOBILE_ATLAS_CLIPPED: "+JSON.stringify(atlasPhone));
 await mobilePage.locator("#closeCastleMap").click();
 console.log("MOBILE_EXPANDED_ATLAS_PASS",JSON.stringify(atlasPhone));
 if(mobileHudGeometry.interact.top < mobileHudGeometry.crest.bottom && mobileHudGeometry.interact.bottom > mobileHudGeometry.crest.top && mobileHudGeometry.interact.left < mobileHudGeometry.crest.right && mobileHudGeometry.interact.right > mobileHudGeometry.crest.left)throw Error("MOBILE_INTERACT_CREST_OVERLAP: "+JSON.stringify(mobileHudGeometry));
 await mobilePage.locator("#todayToggle").click();await mobilePage.locator("[data-today-scope=rest]").click();
 const todayMobile=await mobilePage.evaluate(()=>({visible:!document.querySelector("#todayPanel").hidden,day:document.querySelector("#todayDay").textContent,classes:document.querySelectorAll("#todayClasses li").length}));
 if(!todayMobile.visible||!todayMobile.day.startsWith("Segunda")||todayMobile.classes!==3)throw Error("Mobile Hoje panel failed: "+JSON.stringify(todayMobile));
 await mobilePage.locator("#todayClose").click();
if(!storyMobile.collapsed||!storyMobile.summary?.startsWith("Chegue ao portal")||storyMobile.schedule!=="Dia 1 · 08:00 · Pátio"||!storyMobile.scheduleVisible||storyMobile.qualityStatus!=="none")throw Error("Mobile HUD/story compact layout failed: "+JSON.stringify(storyMobile));await mobilePage.locator("#storyToggle").click();if(await mobilePage.locator("#storyPanel").evaluate(el=>el.classList.contains("is-collapsed")))throw Error("Story expand button failed");await mobilePage.locator("#storyToggle").click();
 const mobileStatus=await mobilePage.evaluate(()=>{const el=document.querySelector("#status");el.classList.add("is-error");const s=getComputedStyle(el);const css=Array.from(document.styleSheets).flatMap(sheet=>{try{return Array.from(sheet.cssRules).map(rule=>rule.cssText)}catch{return []}}).join("\\n");const viewport=document.querySelector('meta[name="viewport"]')?.content||"";const touch=getComputedStyle(document.querySelector("#touch"));const result={display:s.display,position:s.position,zIndex:s.zIndex,bottom:s.bottom,build:document.querySelector("#buildCommit")?.textContent,safeArea:viewport.includes("viewport-fit=cover")&&["top","bottom","left","right"].every(side=>css.includes("safe-area-inset-"+side)),touchVisible:touch.display==="grid",touchBottom:parseFloat(touch.bottom)};el.classList.remove("is-error");return result});
 if(mobileStatus.display!=="block"||mobileStatus.position!=="fixed"||mobileStatus.zIndex!=="60")throw Error("Fatal status is not visible on mobile");
 if(!mobileStatus.safeArea||!mobileStatus.touchVisible||!(mobileStatus.touchBottom>0))throw Error("Mobile safe-area/controls assertion failed: "+JSON.stringify(mobileStatus));
 if(!mobileStatus.build||mobileStatus.build.includes("__AURORA_BUILD_SHA__"))throw Error("Mobile build SHA stamp was not replaced");
 if(await mobilePage.evaluate(()=>window.__auroraHasFatalError?.()))throw Error("Mobile fatal error after GLB load");
 await mobilePage.screenshot({path:"../artifacts/aurora-browser-smoke-mobile.png"});
 await mobilePage.setViewportSize({width:844,height:390});
 await mobilePage.waitForFunction(()=>innerWidth===844&&innerHeight===390&&document.querySelector('#renderCanvas').clientWidth===844);
 const land=await mobilePage.evaluate(()=>{const box=s=>{const e=document.querySelector(s),r=e.getBoundingClientRect(),c=getComputedStyle(e);return {l:r.left,r:r.right,t:r.top,b:r.bottom,visible:c.display!=='none'&&c.visibility!=='hidden'&&r.width>0&&r.height>0}};return Object.fromEntries(Object.entries({hud:'#hud',mission:'#storyPanel',map:'#miniMapPanel',today:'#todayToggle',save:'#journeyButton',actions:'#actions',interact:'#touchInteract',crest:'#aurora-corner-hud',joystick:'#touch'}).map(([k,v])=>[k,box(v)]));});
 const overlapsLand=(a,b)=>a.visible&&b.visible&&a.r>b.l&&a.l<b.r&&a.b>b.t&&a.t<b.b;
 for(const [k,b] of Object.entries(land))if(b.visible&&(b.l<0||b.t<0||b.r>844||b.b>390))throw Error('LANDSCAPE_HUD_CLIPPED '+k+' '+JSON.stringify(land));
 for(const [a,b] of [['map','mission'],['map','save'],['map','today'],['save','today'],['joystick','actions'],['crest','joystick'],['crest','interact'],['actions','interact']])if(overlapsLand(land[a],land[b]))throw Error('LANDSCAPE_HUD_OVERLAP '+a+' '+b+' '+JSON.stringify(land));
 if(!land.map.visible||!land.joystick.visible||!land.mission.visible)throw Error('LANDSCAPE_HUD_MISSING');
 await mobilePage.locator('#storyToggle').click(); if(await mobilePage.locator('#storyPanel').evaluate(e=>e.classList.contains('is-collapsed')))throw Error('LANDSCAPE_STORY_TOGGLE'); await mobilePage.locator('#storyToggle').click();
 await mobilePage.screenshot({path:'../artifacts/aurora-browser-smoke-landscape.png'}); console.log('MOBILE_LANDSCAPE_LAYOUT_PASS',JSON.stringify(land));
 await mobilePage.close();
 if(externalRequests.length)throw Error("External requests detected (CDN forbidden): "+externalRequests.join(", "));
 if(errors.length)throw Error(errors.join(" | "));
 console.log("SMOKE_PASS",JSON.stringify({directions:report,collisions:collisionChecks,autosave:"PASS",quality:"PASS",fpsAverage,telemetry,meshoptFree:"PASS",glbHttp200:"PASS",safeArea:"PASS",desktop:"PASS",mobile:"PASS",errors:errors.length}));
}finally{await browser.close()}

// Safari-engine pass: real WebKit browser, not Chromium mobile emulation.
// Optional installed official headless WebKit path, like Chromium above.
// CI uses its normal stock browser; all assertions are unchanged.
const safariBrowser = await webkit.launch({ headless: true, ...(process.env.AURORA_WEBKIT_PATH?{executablePath:process.env.AURORA_WEBKIT_PATH}:{}) });
try {
  const safariPage = await safariBrowser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  const safariErrors = [];
  safariPage.on("pageerror", error => safariErrors.push(error.message));
  safariPage.on("console", message => { if (message.type() === "error") safariErrors.push(message.text()); });
  await safariPage.goto("http://127.0.0.1:4173", { waitUntil: "domcontentloaded" });
  await safariPage.waitForFunction(() => window.__auroraAssetStatus && document.querySelector("#storyPanel"), undefined, { timeout: 45000, polling: 100 });
  await safariPage.waitForFunction(() => { const a = window.__auroraAssetStatus?.(); return a && (a.fatal || (a.courtyardLoaded && a.protagonistLoaded && a.metadataLoaded)); }, undefined, { timeout: 90000, polling: 100 });
  await safariPage.waitForFunction(() => document.querySelector("#scheduleChip")?.textContent === "Dia 1 · 08:00 · Pátio", undefined, { timeout: 15000, polling: 100 });
  const safariResult = await safariPage.evaluate(() => ({ assets: window.__auroraAssetStatus(), status: document.querySelector("#status")?.textContent, storyCollapsed: document.querySelector("#storyPanel")?.classList.contains("is-collapsed"), scheduleChip: document.querySelector("#scheduleChip")?.textContent, scheduleVisible: getComputedStyle(document.querySelector("#scheduleChip")).display !== "none", visual: window.__auroraVisualStatus?.(), safeAreaViewport: document.querySelector("meta[name=viewport]")?.content.includes("viewport-fit=cover"), webgl: Boolean(document.querySelector("#renderCanvas")?.getContext("webgl2") || document.querySelector("#renderCanvas")?.getContext("webgl")) }));
  if (safariResult.assets.fatal || !safariResult.assets.courtyardLoaded || !safariResult.assets.protagonistLoaded) throw new Error("WebKit GLB load failed: " + JSON.stringify(safariResult));
  if (!safariResult.storyCollapsed || !safariResult.scheduleVisible || safariResult.scheduleChip !== "Dia 1 · 08:00 · Pátio" || !safariResult.safeAreaViewport || !safariResult.visual?.particleSystems?.includes("autumn-golden-leaves") || !safariResult.visual?.particleSystems?.includes("warm-fireflies")) throw new Error("WebKit mobile layout/schedule/autumn particles failed: " + JSON.stringify(safariResult));
  if (safariErrors.length) throw new Error("WebKit console errors: " + safariErrors.join(" | "));
   const mobileInputLayout=await safariPage.evaluate(()=>{const root=document.querySelector("#touch"),css=getComputedStyle(root),ring=root.querySelector("#joystickRing"),knob=root.querySelector("#joystickKnob");return {display:css.display,zIndex:Number(css.zIndex),pointerEvents:css.pointerEvents,touchAction:css.touchAction,userSelect:css.userSelect,ring:Boolean(ring),knob:Boolean(knob),bounds:root.getBoundingClientRect().toJSON()};});
   if(mobileInputLayout.display!=="grid"||mobileInputLayout.zIndex<70||mobileInputLayout.pointerEvents!=="auto"||mobileInputLayout.touchAction!=="none"||!mobileInputLayout.ring||!mobileInputLayout.knob)throw new Error("Virtual joystick mobile layout failed: "+JSON.stringify(mobileInputLayout));
   const joystickPointer=[];
   await safariPage.evaluate(()=>{const d=window.__auroraDebug;d.setPaused(false);d.player.position.set(0,0,0);d.collider.position.set(0,.86,0);d.camera.target.set(0,1.05,0);});
   const stick=safariPage.locator("#touch"),rect=await stick.boundingBox();
   if(!rect)throw new Error("WebKit virtual joystick has no hit target");
   const center={x:rect.x+rect.width/2,y:rect.y+rect.height/2};
   const before=await safariPage.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,paused:window.__auroraDebug.paused,dialogOpen:window.__auroraDebug.dialogOpen}));
   await safariPage.bringToFront();
   const inputFrame=await safariPage.evaluate(()=>window.__auroraDebug.frameCount);
   await safariPage.mouse.move(center.x,center.y);await safariPage.mouse.down();await safariPage.mouse.move(center.x,center.y-42,{steps:5});
   // WebKit software rendering can stall. Wait for actual consumed input and
   // real movement instead of assuming a fixed wall-clock hold produced a frame.
   await safariPage.waitForFunction(({inputFrame,before})=>{
     const d=window.__auroraDebug;
     return d.frameCount>inputFrame&&d.lastFrame?.input?.down<-.65&&Math.hypot(d.player.position.x-before.x,d.player.position.z-before.z)>=.12;
   },{inputFrame,before},{timeout:18000,polling:100});
   const held=await safariPage.evaluate(()=>({input:window.__auroraDebug.input,x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,last:window.__auroraDebug.lastPointerEvent,paused:window.__auroraDebug.paused,dialogOpen:window.__auroraDebug.dialogOpen,lastMovement:window.__auroraDebug.lastMovement}));
   await safariPage.mouse.up();
   const moved=Math.hypot(held.x-before.x,held.z-before.z);
   if(held.input.down>=-.65||moved<.12)throw new Error("WebKit joystick pointer did not move protagonist: "+JSON.stringify({before,held,moved}));
   await safariPage.waitForFunction(()=>window.__auroraDebug.input.down===0&&window.__auroraDebug.input.right===0);
   joystickPointer.push({input:held.input,moved:+moved.toFixed(3),released:true});
   console.log("WEBKIT_VIRTUAL_JOYSTICK_POINTER_PASS",JSON.stringify({mobileInputLayout,joystickPointer}));
console.log("WEBKIT_SAFARI_ENGINE_PASS", JSON.stringify(safariResult));
  const diagnosticPage = await safariBrowser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
  await diagnosticPage.route("**/assets/aurora_protagonist_rig.glb", route => route.request().method() === "HEAD" ? route.fulfill({ status: 503, headers: { "content-type": "text/plain" }, body: "" }) : route.continue());
  await diagnosticPage.goto("http://127.0.0.1:4173", { waitUntil: "domcontentloaded" });
  await diagnosticPage.waitForFunction(() => window.__auroraHasFatalError?.(), undefined, { timeout: 45000, polling: 100 });
  const diagnosticText = await diagnosticPage.locator("#status").textContent();
  if (!diagnosticText.includes("URL: /assets/aurora_protagonist_rig.glb") || !diagnosticText.includes("HTTP: 503") || !diagnosticText.includes("Content-Type: text/plain")) throw new Error("WebKit error diagnostic omitted URL/status/content-type: " + diagnosticText);
  console.log("WEBKIT_ERROR_DIAGNOSTICS_PASS", diagnosticText);
  await diagnosticPage.close();
} finally { await safariBrowser.close(); }
