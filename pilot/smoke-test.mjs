import { chromium, webkit } from "playwright";
const browser=await chromium.launch({headless:true,args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling","--disable-renderer-backgrounding","--disable-backgrounding-occluded-windows"]});
const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[],externalRequests=[];
page.on("request",r=>{if(new URL(r.url()).origin!=="http://127.0.0.1:4173")externalRequests.push(r.url())});
page.on("pageerror",e=>errors.push("pageerror "+e.message));page.on("console",m=>{if(m.type()==="error")errors.push("console "+m.text())});page.on("requestfailed",r=>errors.push("request "+r.url()));page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url())});
async function frames(n){await page.waitForFunction(v=>window.__auroraDebug&&window.__auroraDebug.frameCount>=v,n,{timeout:90000,polling:100})}
try{
 await page.goto("http://127.0.0.1:4173",{waitUntil:"domcontentloaded"});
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
   await page.keyboard.up(key);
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
 if(!mapInitial?.ready||mapInitial.anchorCount!==7)throw Error("Courtyard mini-map did not initialize with six anchors: "+JSON.stringify(mapInitial));
 await page.locator("#todayToggle").click();
 const todayInitial=await page.evaluate(()=>({visible:!document.querySelector("#todayPanel").hidden,expanded:document.querySelector("#todayToggle").getAttribute("aria-expanded"),day:document.querySelector("#todayDay").textContent,classes:[...document.querySelectorAll("#todayClasses li")].map(x=>x.textContent),agenda:document.querySelectorAll("#todayAgenda li").length,mission:document.querySelector("#todayMissionTitle").textContent,secondary:document.querySelector("#todaySideQuest").textContent}));
 if(!todayInitial.visible||todayInitial.expanded!=="true"||!todayInitial.day.startsWith("Segunda")||todayInitial.classes.length!==3||todayInitial.agenda!==13||todayInitial.mission!=="Chegue ao portal"||!todayInitial.secondary.includes("Missões secundárias"))throw Error("Today tab/agenda content failed: "+JSON.stringify(todayInitial));
 await page.locator("#todayClose").click();
 if(await page.locator("#todayPanel").isVisible())throw Error("Today panel close button failed");
 console.log("MINIMAP_AND_TODAY_PANEL_PASS",JSON.stringify({map:mapInitial,today:todayInitial}));

 // Full first-year playable event flow: reuse the existing WebGL page to avoid a second simultaneous SwiftShader context.
 await page.waitForFunction(() => window.__auroraDebug && window.__auroraSchoolEvents && document.querySelector("#schoolEventPanel"), undefined, { timeout: 90000, polling: 100 });
 await page.waitForFunction(() => document.querySelectorAll("#schoolEventList .school-event-card").length === 1, undefined, { timeout: 10000 });
 const initialEventPanel = await page.locator("#schoolEventPanel").innerText();
 if (!initialEventPanel.includes("Cerimônia de ingresso") || !initialEventPanel.includes("EM ANDAMENTO")) throw new Error("First-year event UI did not start visibly: " + initialEventPanel);
 async function moveToActor(id, x, z) {
   await page.evaluate(({x,z}) => {
     const d = window.__auroraDebug;
     d.player.position.set(x,0,z); d.collider.position.set(x,0.86,z); d.camera.target.set(x,1.05,z);
   }, {x,z});
   await page.waitForFunction(expected => window.__auroraDebug?.getNearbyActor() === expected, id, { timeout: 10000, polling: 100 });
   await page.keyboard.press("e");
   await page.locator("#dialogClose").click();
 }
 await moveToActor("portal", 0, -10.8);
 await moveToActor("elowen", 0, -1.5);
 await moveToActor("mural", 8.6, 1.8);
 await moveToActor("elowen", 0, -1.5);
 const firstLightStarted = await page.evaluate(() => window.__auroraSchoolEvents.getState().events.year1_first_light?.status);
 if (firstLightStarted !== "active") throw new Error("Learning Lumen did not start the First Light event");
 for (const [id,x,z] of [["lantern1",-6.8,-4.7],["lantern2",6.8,-4.7],["lantern3",3.8,7.4]]) {
   await page.evaluate(({x,z}) => {
     const d = window.__auroraDebug;
     d.player.position.set(x,0,z); d.collider.position.set(x,0.86,z); d.camera.target.set(x,1.05,z);
   }, {x,z});
   await page.waitForFunction(expected => window.__auroraDebug?.getNearbyLantern() === expected, id, { timeout: 10000, polling: 100 });
   await page.keyboard.press("1");
   await page.locator("#dialogClose").click();
 }
 await page.locator("#houseChoices").waitFor({ state: "visible", timeout: 10000 });
 await page.locator('#houseChoices [data-house="Aurora"]').click();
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
 const startup=await page.evaluate(()=>({cameraButton:Boolean(document.querySelector("#cameraRotate")),assetCredit:document.querySelector("#assetCredit")?.textContent,fps:document.querySelector("#fps")?.textContent,build:document.querySelector("#buildCommit")?.textContent,statusClass:document.querySelector("#status")?.className,audio:document.querySelectorAll("audio,button[aria-label*=som i],button[aria-label*=audio i]").length,interactVisible:getComputedStyle(document.querySelector("#touchInteract")).display!=="none",fallbackVisible:window.__auroraDebug.player.getChildMeshes().some(m=>m.name.startsWith("player-")&&m.visibility>0),activeLights:window.__auroraDebug.scene.lights.filter(light=>light.isEnabled()).length,telemetry:window.__auroraDebug.telemetry()}));
 if(!startup.fps||startup.fps.includes("—"))throw Error("FPS did not leave placeholder after first rendered frame");
 if(!startup.cameraButton||startup.assetCredit!=="Texturas: Poly Haven (CC0)")throw Error("Camera control or Poly Haven credit missing");
  if(startup.activeLights!==5)throw Error("Runtime must use exactly five essential lights: "+startup.activeLights);
 const assetBudget=await page.evaluate(()=>window.__auroraAssetStatus?.());
 if(!assetBudget||assetBudget.courtyardTriangles<40000||assetBudget.courtyardTriangles>60000||assetBudget.courtyardDrawCalls>25)throw Error("Courtyard geometry/draw-call budget failed: "+JSON.stringify(assetBudget));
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
 if (await page.locator("#storyPanel").evaluate(el => el.classList.contains("is-collapsed"))) await page.locator("#storyToggle").click();
 await page.locator("#houseChoices").waitFor({ state: "visible", timeout: 10000 });
 await page.locator('#houseChoices [data-house="Aurora"]').click();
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
 await page.locator("#aurora-after-courtyard button", { hasText: "Voltar ao pátio" }).click();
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
 if (hudResult.missing || hudResult.name !== "Estudante" || hudResult.hp !== "100/100" ||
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
     sessionStorage.setItem("__aurora-smoke-reset", "1");
   }
 });
 await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
 await page.waitForFunction(() => window.__auroraDebug && window.__auroraAssetStatus?.().courtyardLoaded && window.__auroraAssetStatus?.().protagonistLoaded, undefined, { timeout: 90000, polling: 100 });

 
 if(externalRequests.length)throw Error("External requests detected (CDN forbidden): "+externalRequests.join(", "));
 const meshoptFree=await page.evaluate(async()=>{for(const name of ["aurora_academy_courtyard.glb","aurora_protagonist_rig.glb"]){const r=await fetch("/assets/"+name);const b=await r.arrayBuffer();const v=new DataView(b);const n=v.getUint32(12,true);const j=JSON.parse(new TextDecoder().decode(b.slice(20,20+n)));if((j.extensionsUsed||[]).includes("EXT_meshopt_compression")||(j.extensionsRequired||[]).includes("EXT_meshopt_compression"))return false;}return true});if(!meshoptFree)throw Error("A published GLB still requires EXT_meshopt_compression");
 const anim=await page.evaluate(()=>Object.fromEntries(Object.entries(window.__auroraAnimations||{}).map(([k,v])=>[k,Boolean(v)])));if(!anim.Idle||!anim.Walk||!anim.CastLume)throw Error("Idle/Walk/CastLume animation group missing: "+JSON.stringify(anim));
 if(startup.audio)throw Error("Audio UI detected; project must remain silent");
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
 const env=await page.evaluate(()=>({renderer:document.querySelector("#renderCanvas")?.getContext("webgl2")?.getParameter(0x1F01)||"unknown",frame:window.__auroraDebug.frameCount}));console.log("ENV",JSON.stringify(env));
 const basis=await page.evaluate(()=>{const f=window.__auroraDebug.camera.target.subtract(window.__auroraDebug.camera.position);f.y=0;f.normalize();return {forward:{x:f.x,z:f.z},right:{x:f.z,z:-f.x}}});
 const alphaBefore=await page.evaluate(()=>window.__auroraDebug.camera.alpha);await page.locator("#cameraRotate").click();await page.waitForTimeout(350);const alphaAfter=await page.evaluate(()=>window.__auroraDebug.camera.alpha);if(Math.abs(Math.atan2(Math.sin(alphaAfter-alphaBefore-Math.PI/2),Math.cos(alphaAfter-alphaBefore-Math.PI/2)))>0.01)throw Error("Camera rotate button failed to rotate exactly 90 degrees on one click: "+JSON.stringify({alphaBefore,alphaAfter}));for(let i=0;i<3;i++){await page.locator("#cameraRotate").click();await page.waitForTimeout(350);}const alphaRestored=await page.evaluate(()=>window.__auroraDebug.camera.alpha);if(Math.abs(Math.atan2(Math.sin(alphaRestored-alphaBefore),Math.cos(alphaRestored-alphaBefore)))>0.01)throw Error("Camera rotate button did not complete a full four-step cycle: "+JSON.stringify({alphaBefore,alphaRestored}));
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
  const cameraDx=a.camera.target.x-b.camera.target.x,cameraDz=a.camera.target.z-b.camera.target.z,cameraDot=cameraDx*expected[key].x+cameraDz*expected[key].z;const pass=dot>.08&&cameraDot>.01&&a.camera.lag<1.5&&Math.abs(a.a-b.a)<1e-8&&Math.abs(a.b-b.b)<1e-8;const row={key,result:pass&&yawError<0.35?"PASS":"FAIL",dx:+dx.toFixed(3),dz:+dz.toFixed(3),expectedDot:+dot.toFixed(3),facingDot:+alignment.toFixed(4),facingError:+yawError.toFixed(3),cameraDot:+cameraDot.toFixed(3),cameraLag:+a.camera.lag.toFixed(3)};report.push(row);console.log("DIRECTION",JSON.stringify(row));if(!pass||yawError>=0.35)throw Error("Direction/facing failed "+key)
 }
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
 if(Object.keys(metaBounds).some(key=>Math.abs(cameraBounds.bounds[key]-metaBounds[key])>0.001))throw Error("Camera bounds differ from courtyard_meta.json: "+JSON.stringify({camera:cameraBounds.bounds,meta:metaBounds}));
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
  await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,0.86,z);d.camera.target.set(x,1.05,z);},{x,z});
  const start=await page.evaluate(()=>window.__auroraDebug.frameCount);await frames(start+5);
  await page.waitForFunction(expected=>window.__auroraDebug.getNearbyLantern()===expected,id,{timeout:10000,polling:100});
  await page.keyboard.press("1");
  await page.waitForFunction(()=>getComputedStyle(document.querySelector("#storyDialog")).display==="block",undefined,{timeout:5000});
  await page.locator("#dialogClose").click();
  await page.waitForFunction(expected=>{const s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1")||"null");return s?.litLanterns?.includes(expected)},id,{timeout:5000});
 }
 if(await page.evaluate(()=>window.__auroraDebug.getQuestStep())!==0)throw Error("Fresh browser context did not start at first-year quest step 0");
 await interactStoryActor(0,-10.8,"portal");
 if(await page.evaluate(()=>window.__auroraDebug.getQuestStep())!==1)throw Error("Portal interaction did not advance first-year quest");
 await interactStoryActor(0,-1.5,"elowen");
 if(await page.evaluate(()=>window.__auroraDebug.getQuestStep())!==2)throw Error("First Elowen conversation did not advance quest");
 await interactStoryActor(8.6,1.8,"mural");
 if(await page.evaluate(()=>window.__auroraDebug.getQuestStep())!==3)throw Error("Notice board interaction did not advance quest");
 await interactStoryActor(0,-1.5,"elowen");
 const spellState=await page.evaluate(()=>({step:window.__auroraDebug.getQuestStep(),save:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")||"null")}));
 if(spellState.step!==4||!spellState.save?.spellUnlocked)throw Error("Elowen did not unlock Lumen: "+JSON.stringify(spellState));
 await castAtLantern(-6.8,-4.7,"lantern1");
 await castAtLantern(6.8,-4.7,"lantern2");
 await castAtLantern(3.8,7.4,"lantern3");
 if(await page.evaluate(()=>window.__auroraDebug.getQuestStep())!==5)throw Error("Lighting all three lanterns did not unlock house selection");
 await page.locator('#houseChoices [data-house="Aurora"]').click();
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
 await page.locator("#aurora-after-courtyard button", { hasText: "Voltar ao pátio" }).click();
 console.log("FIRST_YEAR_JOURNEY_PASS",JSON.stringify({questStep:6,spell:"Lumen",litLanterns:journeySave.litLanterns,selectedHouse:journeySave.selectedHouse,persisted:true,cutsceneCompleted:true}));
 await page.reload({waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>window.__auroraDebug&&window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraAssetStatus?.().metadataLoaded&&!window.__auroraAssetStatus?.().fatal,undefined,{timeout:90000,polling:100});
 const restoredJourney=await page.evaluate(()=>({step:window.__auroraDebug.getQuestStep(),save:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")||"null")}));
 if(restoredJourney.step!==6||restoredJourney.save?.selectedHouse!=="Aurora"||restoredJourney.save?.litLanterns?.length!==3||!restoredJourney.save?.spellUnlocked)throw Error("First-year story progress did not restore after reload: "+JSON.stringify(restoredJourney));
 console.log("FIRST_YEAR_JOURNEY_RESTORE_PASS",JSON.stringify(restoredJourney));
 // Place test fixtures at interaction radii. Production transitions preserve coordinates.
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
 await arrive(0,-10.8,"portal");
 await page.keyboard.press("e");
 await page.waitForFunction(()=>window.__auroraDebug.room==="hall");
 await page.waitForTimeout(450);
 await page.keyboard.down("w");
 await page.waitForFunction(()=>window.__auroraDebug.player.position.z < -12.5);
 await page.keyboard.up("w");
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
 await arrive(0,-10.8,"exit");
 await page.keyboard.press("e");
 await page.waitForFunction(()=>window.__auroraDebug.room==="court");
 console.log("GROUND_FLOOR_REGISTRATION_RESTORE_PASS");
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
   const journal=await second.locator("#bookPages").innerText();
   for(const name of ["Selo de matrícula","Lumen","Casa Aurora","3 de 3"]) if(!journal.includes(name))throw Error("Grimório missing "+name);
   await second.screenshot({path:"../artifacts/review/grimorio.png"});
   await second.locator("#book button").click();
   console.log("GRIMOIRE_RESTORED_PASS");
   await second.locator("#journeyButton").click();
   await Promise.all([second.waitForEvent("domcontentloaded"),second.locator("#undoSave").click()]);
   await second.waitForFunction(()=>window.__auroraDebug?.getQuestStep()===0);
   console.log("CROSS_DEVICE_BACKUP_RESTORE_UNDO_PASS");
 }finally {await second.close();await page.bringToFront();}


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
 for (const [dir,sign,file] of [["up",-1,"walking"],["down",1,"south"]]) {
   const button = mobilePage.locator('#touch [data-dir="'+dir+'"]');
   const r = await button.boundingBox();
   if (!r) throw Error("Missing D-pad button "+dir);
   await touchSession.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2,id:1}]});
   try {
     await mobilePage.waitForFunction(sign => {
       const d=window.__auroraDebug, m=d.lastMovement, face=d.visualFaceDirection;
       return d.input.down===sign && m.input.down===sign && d.facingAlignment>0.96 &&
         -sign*(face.x*m.forward.x + face.z*m.forward.z)>0.96;
     },sign,{timeout:15000,polling:40});
     if (!await button.evaluate(b=>b.classList.contains("held"))) throw Error("Missing touch feedback "+dir);
     await mobilePage.screenshot({path:"../artifacts/aurora-protagonist-"+file+".png"});
     const sample=await mobilePage.evaluate(()=>{const d=window.__auroraDebug;
       return {face:d.visualFaceDirection,alignment:d.facingAlignment,input:d.input,delta:d.lastMovement.displacement}});
     if (!(sample.alignment>0.9) || sample.input.down!==sign) throw Error("Invalid capture "+JSON.stringify(sample));
     console.log("PROTAGONIST_"+dir.toUpperCase()+"_DPAD_VISUAL_CAPTURE_PASS",JSON.stringify(sample));
   } finally {
     await touchSession.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});
   }
   await mobilePage.waitForFunction(()=>window.__auroraDebug.input.down===0);
 }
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
 if(mobileHudGeometry.interact.top < mobileHudGeometry.crest.bottom && mobileHudGeometry.interact.bottom > mobileHudGeometry.crest.top && mobileHudGeometry.interact.left < mobileHudGeometry.crest.right && mobileHudGeometry.interact.right > mobileHudGeometry.crest.left)throw Error("MOBILE_INTERACT_CREST_OVERLAP: "+JSON.stringify(mobileHudGeometry));
 await mobilePage.locator("#todayToggle").click();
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
 await mobilePage.close();
 if(externalRequests.length)throw Error("External requests detected (CDN forbidden): "+externalRequests.join(", "));
 if(errors.length)throw Error(errors.join(" | "));
 console.log("SMOKE_PASS",JSON.stringify({directions:report,collisions:collisionChecks,autosave:"PASS",quality:"PASS",fpsAverage,telemetry,meshoptFree:"PASS",glbHttp200:"PASS",safeArea:"PASS",desktop:"PASS",mobile:"PASS",errors:errors.length}));
}finally{await browser.close()}

// Safari-engine pass: real WebKit browser, not Chromium mobile emulation.
const safariBrowser = await webkit.launch({ headless: true });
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
     const mobileInputLayout = await safariPage.evaluate(() => {
     const root = document.querySelector("#touch"), css = getComputedStyle(root);
     const buttons = [...root.querySelectorAll("[data-dir]")].map(button => {
       const style = getComputedStyle(button), rect = button.getBoundingClientRect();
       const hit = document.elementFromPoint(rect.left + rect.width / 2, rect.top + rect.height / 2);
       return { dir: button.dataset.dir, pointerEvents: style.pointerEvents, touchAction: style.touchAction,
         userSelect: style.userSelect, hit: Boolean(hit && (hit === button || button.contains(hit))) };
     });
     return { display: css.display, zIndex: Number(css.zIndex), pointerEvents: css.pointerEvents,
       touchAction: css.touchAction, userSelect: css.userSelect, buttons };
   });
   if (mobileInputLayout.display !== "grid" || mobileInputLayout.zIndex < 70 ||
       mobileInputLayout.pointerEvents !== "auto" || mobileInputLayout.touchAction !== "none" ||
       mobileInputLayout.userSelect !== "none" || mobileInputLayout.buttons.some(button =>
         button.pointerEvents !== "auto" || button.touchAction !== "none" || button.userSelect !== "none" || !button.hit)) {
     throw new Error("WebKit D-pad overlay is not receiving touch: " + JSON.stringify(mobileInputLayout));
   }
   // Run the same post-courtyard flow on WebKit at an iPhone-sized viewport.
   await safariPage.addInitScript(() => {
     if (!sessionStorage.getItem("__aurora-webkit-smoke-seeded")) {
       localStorage.setItem("aurora-rpg-save-v1", JSON.stringify({
         version: 1, questStep: 5, spellUnlocked: true,
         litLanterns: ["lantern1", "lantern2", "lantern3"], selectedHouse: null
       }));
       sessionStorage.setItem("__aurora-webkit-smoke-seeded", "1");
     }
   });
   await safariPage.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
   await safariPage.waitForFunction(() => { const a = window.__auroraAssetStatus?.(); return a && a.courtyardLoaded && a.protagonistLoaded; }, undefined, { timeout: 90000, polling: 100 });
   if (await safariPage.evaluate(() => window.__auroraDebug.getQuestStep()) !== 5) throw Error("WebKit smoke seed was overwritten: " + await safariPage.evaluate(() => localStorage.getItem("aurora-rpg-save-v1")));
   if (await safariPage.locator("#storyPanel").evaluate(el => el.classList.contains("is-collapsed"))) await safariPage.locator("#storyToggle").click();
   await safariPage.locator("#houseChoices").waitFor({ state: "visible", timeout: 10000 });
   await safariPage.locator('#houseChoices [data-house="Aurora"]').click();
   await safariPage.locator("#dialogClose").click();
   await safariPage.locator("#aurora-after-courtyard").waitFor({ state: "visible", timeout: 10000 });
   if (await safariPage.locator("#aurora-corner-hud").isVisible()) throw new Error("WebKit HUD remained visible under cutscene");
   await safariPage.locator("#aurora-after-courtyard button").click();
   if (!(await safariPage.locator("#aurora-after-courtyard .ac-letter").isVisible())) throw new Error("WebKit cutscene letter did not render");
   for (let i = 0; i < 2; i++) await safariPage.locator("#aurora-after-courtyard button").click();
   await safariPage.locator("#aurora-after-courtyard button").click();
   await safariPage.locator("#aurora-after-courtyard .ac-wallet").waitFor({ state: "visible" });
   await safariPage.locator("#aurora-after-courtyard button", { hasText: "Confirmar compra" }).click();
   await safariPage.locator("#aurora-after-courtyard button", { hasText: "Voltar ao pátio" }).click();
   const webkitCutscene = await safariPage.evaluate(() => ({
     economy: JSON.parse(localStorage.getItem("aurora-rpg-economy-v1") || "null"),
     hudVisible: !document.querySelector("#aurora-corner-hud")?.hidden &&
       getComputedStyle(document.querySelector("#aurora-corner-hud")).display !== "none",
     house: document.querySelector("#aurora-corner-hud .ch-house")?.textContent,
     hud: document.querySelector("#aurora-corner-hud")?.getBoundingClientRect().toJSON(),
     dpad: document.querySelector("#touch")?.getBoundingClientRect().toJSON()
   }));
   if (webkitCutscene.economy?.studentCoins !== 4 || !webkitCutscene.economy?.cutsceneCompleted ||
       !webkitCutscene.hudVisible || webkitCutscene.house !== "Aurora" ||
       webkitCutscene.hud.bottom > webkitCutscene.dpad.top) {
     throw new Error("WebKit cutscene/HUD integration failed: " + JSON.stringify(webkitCutscene));
   }
   console.log("WEBKIT_CUTSCENE_AND_HUD_PASS", JSON.stringify(webkitCutscene));
   const spawn = await safariPage.evaluate(() => window.__auroraDebug.spawnCollision);
   if (!spawn.clear || spawn.blocked) throw new Error("Runtime spawn (0,10) is blocked: " + JSON.stringify(spawn));
   const characterInfo = await safariPage.evaluate(() => window.__auroraCharacterInfo || null);
   if (!characterInfo || Math.abs(characterInfo.worldMin.y) > 0.12 ||
       characterInfo.worldMax.y - characterInfo.worldMin.y < 1.7 ||
       characterInfo.worldMax.y - characterInfo.worldMin.y > 2.6) {
     throw new Error("Protagonist GLB bounds/floor alignment invalid: " + JSON.stringify(characterInfo));
   }
   const frame = characterInfo.screenBounds;
   const centerX = frame ? (frame.minX + frame.maxX) / 2 : NaN;
   const centerY = frame ? (frame.minY + frame.maxY) / 2 : NaN;
   if (!frame || frame.minX < 0.02 || frame.maxX > 0.98 || frame.minY < 0.02 || frame.maxY > 0.98 ||
       centerX < 0.35 || centerX > 0.65 || centerY < 0.35 || centerY > 0.65 ||
       characterInfo.cameraRadius < 12 || characterInfo.cameraRadius > 24) {
     throw new Error("Protagonist is not centered, is cropped, or camera distance is invalid: " + JSON.stringify(characterInfo));
   }
   console.log("WEBKIT_CHARACTER_FRAMING_PASS", JSON.stringify(characterInfo));
   const visualAudit = await safariPage.evaluate(() => {
     const meshes = window.__auroraDebug.scene.meshes;
     const stalePattern = /practice-lantern|academy banner|arrival-portal-plaque|arrival-notice-board|pine-crown|stone-path|player-torso|elowen-teacher-body/i;
     const visibleStale = meshes.filter(mesh => stalePattern.test(mesh.name) && mesh.isEnabled() && mesh.visibility > 0).map(mesh => mesh.name);
     const teacherMeshes = meshes.filter(mesh => mesh.name.startsWith("elowen-"));
     return { visibleStale, teacherMeshCount: teacherMeshes.length,
       teacherCapsule: teacherMeshes.some(mesh => mesh.name === "elowen-teacher-body"),
       teacherVisible: teacherMeshes.some(mesh => mesh.isEnabled() && mesh.visibility > 0) };
   });
   if (visualAudit.visibleStale.length || visualAudit.teacherMeshCount < 4 ||
       visualAudit.teacherCapsule || !visualAudit.teacherVisible) {
     throw new Error("Procedural overlays / Elowen visual audit failed: " + JSON.stringify(visualAudit));
   }
   console.log("WEBKIT_VISUAL_AUDIT_PASS", JSON.stringify(visualAudit));
   const dpadPointer = [];
   for (const dir of ["up", "left", "down", "right"]) {
     await safariPage.evaluate(() => {
       window.__auroraDebug.player.position.set(0, 0, 10);
       window.__auroraDebug.collider.position.set(0, 0.86, 10);
       window.__auroraDebug.camera.target.set(0, 1.05, 10);
     });
     const before = await safariPage.evaluate(() => ({ x: window.__auroraDebug.player.position.x, z: window.__auroraDebug.player.position.z, camera: window.__auroraDebug.cameraFollowStatus() }));
     const control = safariPage.locator('#touch [data-dir="' + dir + '"]');
     const rect = await control.boundingBox();
     if (!rect) throw new Error("WebKit D-pad " + dir + " has no hit target");
     await safariPage.mouse.move(rect.x + rect.width / 2, rect.y + rect.height / 2);
     await safariPage.mouse.down();
     await safariPage.waitForTimeout(900);
     const inputDuring = await safariPage.evaluate(() => window.__auroraDebug.input);
     const held = await safariPage.evaluate(() => ({ x: window.__auroraDebug.player.position.x, z: window.__auroraDebug.player.position.z, camera: window.__auroraDebug.cameraFollowStatus() }));
     await safariPage.mouse.up();
     const expectedInput = dir === "up" ? inputDuring.down < 0 : dir === "down" ? inputDuring.down > 0 :
       dir === "left" ? inputDuring.right < 0 : inputDuring.right > 0;
     if (!expectedInput) throw new Error("WebKit pointer event did not activate " + dir + ": " + JSON.stringify(inputDuring));
     const moved = Math.hypot(held.x - before.x, held.z - before.z);
     const cameraDx = held.camera.target.x - before.camera.target.x, cameraDz = held.camera.target.z - before.camera.target.z;
     if (moved < 0.12 || Math.hypot(cameraDx, cameraDz) < 0.01 || held.camera.lag > 1.5) { const diagnostics = await safariPage.evaluate(() => ({ input: window.__auroraDebug.input, paused: window.__auroraDebug.paused, lastMovement: window.__auroraDebug.lastMovement, lastPointerEvent: window.__auroraDebug.lastPointerEvent, activePointers: window.__auroraDebug.activePointers })); throw new Error("WebKit pointer D-pad " + dir + " did not move player: " + JSON.stringify({ before, held, moved, diagnostics })); }
     dpadPointer.push({ dir, dx: +(held.x - before.x).toFixed(3), dz: +(held.z - before.z).toFixed(3), cameraLag: +held.camera.lag.toFixed(3), result: "PASS" });
   }
   console.log("WEBKIT_DPAD_POINTER_PASS", JSON.stringify({ spawn, dpadPointer }));
   await safariPage.evaluate(() => {
     window.__auroraTouchProbe = { start: 0, end: 0 };
     document.querySelectorAll("#touch [data-dir]").forEach(button => {
       button.addEventListener("touchstart", () => window.__auroraTouchProbe.start++, { capture: true });
       button.addEventListener("touchend", () => window.__auroraTouchProbe.end++, { capture: true });
     });
   });
   const actualTouchTaps = [];
   for (const dir of ["up", "left", "down", "right"]) {
     const control = safariPage.locator('#touch [data-dir="' + dir + '"]');
     const rect = await control.boundingBox();
     if (!rect) throw new Error("WebKit touch target missing for " + dir);
     const before = await safariPage.evaluate(() => ({ ...window.__auroraTouchProbe }));
     await safariPage.touchscreen.tap(rect.x + rect.width / 2, rect.y + rect.height / 2);
     const after = await safariPage.evaluate(() => ({ ...window.__auroraTouchProbe }));
     if (after.start !== before.start + 1 || after.end !== before.end + 1) {
       throw new Error("Playwright real-touch tap did not reach " + dir + ": " + JSON.stringify({ before, after }));
     }
     actualTouchTaps.push({ dir, touchstart: after.start, touchend: after.end, result: "PASS" });
   }
   console.log("WEBKIT_DPAD_REAL_TOUCH_TAP_PASS", JSON.stringify(actualTouchTaps));
   const dpadTouch = [];
   for (const dir of ["up", "left", "down", "right"]) {
     await safariPage.evaluate(() => {
       window.__auroraDebug.player.position.set(0, 0, 10);
       window.__auroraDebug.collider.position.set(0, 0.86, 10);
       window.__auroraDebug.camera.target.set(0, 1.05, 10);
     });
     const before = await safariPage.evaluate(() => ({ x: window.__auroraDebug.player.position.x, z: window.__auroraDebug.player.position.z, camera: window.__auroraDebug.cameraFollowStatus() }));
     const control = safariPage.locator('#touch [data-dir="' + dir + '"]');
     await control.evaluate(button => button.dispatchEvent(new Event("touchstart", { bubbles: true, cancelable: true })));
     await safariPage.waitForTimeout(900);
     const held = await safariPage.evaluate(() => ({ x: window.__auroraDebug.player.position.x, z: window.__auroraDebug.player.position.z, camera: window.__auroraDebug.cameraFollowStatus() }));
     await control.evaluate(button => button.dispatchEvent(new Event("touchend", { bubbles: true, cancelable: true })));
     const moved = Math.hypot(held.x - before.x, held.z - before.z);
     if (moved < 0.12 || Math.hypot(held.camera.target.x-before.camera.target.x, held.camera.target.z-before.camera.target.z)<0.01 || held.camera.lag>1.5) throw new Error("WebKit touch fallback/camera follow " + dir + " failed: " + JSON.stringify({ before, held, moved }));
     dpadTouch.push({ dir, dx: +(held.x - before.x).toFixed(3), dz: +(held.z - before.z).toFixed(3), result: "PASS" });
   }
   console.log("WEBKIT_DPAD_TOUCH_FALLBACK_PASS", JSON.stringify(dpadTouch));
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
