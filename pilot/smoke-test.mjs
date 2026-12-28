import { chromium, webkit } from "playwright";
const browser=await chromium.launch({headless:true,args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[],externalRequests=[];
page.on("request",r=>{if(new URL(r.url()).origin!=="http://127.0.0.1:4173")externalRequests.push(r.url())});
page.on("pageerror",e=>errors.push("pageerror "+e.message));page.on("console",m=>{if(m.type()==="error")errors.push("console "+m.text())});page.on("requestfailed",r=>errors.push("request "+r.url()));page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url())});
async function frames(n){await page.waitForFunction(v=>window.__auroraDebug&&window.__auroraDebug.frameCount>=v,n,{timeout:90000,polling:100})}
try{
 await page.goto("http://127.0.0.1:4173",{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>window.__auroraDebug&&document.querySelector("#status"),undefined,{timeout:45000,polling:100});
 const preMenu=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
 await page.keyboard.down("w"); await page.waitForTimeout(180); await page.keyboard.up("w");
 const stillInMenu=await page.evaluate(()=>({visible:Boolean(document.querySelector("#aurora-start-menu")),x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
 if(!stillInMenu.visible||Math.hypot(stillInMenu.x-preMenu.x,stillInMenu.z-preMenu.z)>0.01)throw Error("Initial menu did not pause movement: "+JSON.stringify({preMenu,stillInMenu}));
 await page.locator("#aurora-start-button").click();
 for (const name of ["aurora_academy_courtyard.glb","aurora_protagonist_rig.glb"]) {
   const r=await page.request.get("http://127.0.0.1:4173/assets/"+name); const b=await r.body();
   if(r.status()!==200||b.length<1024||b.subarray(0,4).toString()!=="glTF") throw Error(name+" HTTP/GLB check failed: "+r.status()+" bytes="+b.length);
   // Structural check of the optimized GLB actually served: header length must
   // match the payload (no truncation) and essential content must be present.
   // Node/mesh names and material names are checked separately, never merged:
   // Elowen's book node is 'elowen-illuminated-book' while its material is
   // 'Elowen illuminated amber book'.
   const declared=b.readUInt32LE(8), jsonLength=b.readUInt32LE(12);
   if(b.readUInt32LE(4)!==2||declared!==b.length||b.subarray(16,20).toString()!=="JSON"||20+jsonLength>b.length)
     throw Error(name+" GLB header/JSON chunk invalid: declared="+declared+" actual="+b.length);
   const gltf=JSON.parse(b.subarray(20,20+jsonLength).toString("utf8").replace(/[\0\s]+$/,""));
   const norm=value=>String(value||"").toLowerCase().replace(/[\s_]+/g,"-");
   const nodeNames=(gltf.nodes||[]).map(node=>norm(node.name));
   const materialNames=(gltf.materials||[]).map(material=>norm(material.name));
   if(!nodeNames.length||!(gltf.meshes||[]).length||!materialNames.length)
     throw Error(name+" GLB incomplete: nodes="+nodeNames.length+" meshes="+(gltf.meshes||[]).length+" materials="+materialNames.length);
   if(name==="aurora_academy_courtyard.glb") {
     const elowenNodes=nodeNames.filter(node=>node.startsWith("elowen-"));
     if(elowenNodes.length<8||!nodeNames.some(node=>node.includes("elowen-illuminated-book"))||
        !materialNames.some(material=>material.includes("illuminated-amber-book")))
       throw Error(name+" Elowen book mesh/material missing: nodes="+JSON.stringify(elowenNodes)+" materials="+JSON.stringify(materialNames));
   } else {
     const clips=(gltf.animations||[]).map(animation=>animation.name);
     if(!["Idle","Walk","CastLume"].every(clip=>clips.includes(clip)))
       throw Error(name+" protagonist clips missing: "+JSON.stringify(clips));
   }
   console.log("GLB_HTTP_200",name,b.length); console.log("GLB_STRUCTURE_OK",name,JSON.stringify({nodes:nodeNames.length,meshes:gltf.meshes.length,materials:materialNames.length}));
 }
 await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.();return a&&(a.fatal||(a.courtyardLoaded&&a.protagonistLoaded&&a.metadataLoaded&&["academy","cart","noticeboard","lantern3","east-wall","west-wall"].every(id=>a.colliderIds.includes(id))))},undefined,{timeout:90000,polling:100});
 const assetDiagnostic=await page.evaluate(()=>({assets:window.__auroraAssetStatus?.(),status:document.querySelector("#status")?.textContent,renderError:window.__auroraRenderError||null,visual:window.__auroraVisualStatus?.()}));
 if(assetDiagnostic.assets?.fatal||!assetDiagnostic.assets?.courtyardLoaded||!assetDiagnostic.assets?.protagonistLoaded||!assetDiagnostic.assets?.metadataLoaded)throw Error("Asset import did not complete: "+JSON.stringify({...assetDiagnostic,consoleErrors:errors}));
 await frames(3);
 const initialSpawn=await page.evaluate(()=>({position:{x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z},expected:window.__auroraDebug.spawnPosition,collision:window.__auroraDebug.spawnCollision,camera:{x:window.__auroraDebug.camera.position.x,y:window.__auroraDebug.camera.position.y,z:window.__auroraDebug.camera.position.z},cameraTarget:{x:window.__auroraDebug.camera.target.x,y:window.__auroraDebug.camera.target.y,z:window.__auroraDebug.camera.target.z},screenBounds:window.__auroraCharacterInfo?.screenBounds}));
 // Preserve the initial desktop spawn frame before later assertions can terminate the smoke test.
 await page.screenshot({path:"../artifacts/aurora-spawn-desktop.png"});
 if(Math.abs(initialSpawn.position.x-initialSpawn.expected.x)>0.001||Math.abs(initialSpawn.position.z-initialSpawn.expected.z)>0.001||!initialSpawn.collision.clear||!(initialSpawn.camera.z<15.0&&initialSpawn.camera.y>2)||!(initialSpawn.cameraTarget.z<initialSpawn.position.z)||!initialSpawn.screenBounds||initialSpawn.screenBounds.minX<0||initialSpawn.screenBounds.maxX>1||initialSpawn.screenBounds.minY<0||initialSpawn.screenBounds.maxY>1)throw Error("Spawn/camera must be fully inside the courtyard with the protagonist inside the viewport: "+JSON.stringify(initialSpawn));
 // Validate the imported rig's front against actual displacement.
 const movementFacingChecks = [];
 for (const [key, expected] of [["d", 1], ["a", -1], ["w", -1], ["s", 1]]) {
   const mapRenderBefore=await page.evaluate(()=>window.__auroraMiniMapStatus?.().renderCount||0);
   await page.keyboard.down(key);
   await page.waitForFunction(({key, expected}) => {
     const m = window.__auroraDebug?.lastMovement;
     return m && m.keys.includes(key) && (key === "d" || key === "a" ? m.input.right === expected : m.input.down === expected) &&
       Math.hypot(m.displacement?.x || 0, m.displacement?.z || 0) > 0.001;
   }, {key, expected}, {timeout:10000,polling:50});
   await page.waitForFunction(() => {
     const alignment = window.__auroraDebug?.facingAlignment;
     return Number.isFinite(alignment) && alignment > 0.9;
   }, undefined, {timeout:10000,polling:50});
   const alignment = await page.evaluate(() => window.__auroraDebug.facingAlignment);
   await page.waitForFunction(before=>window.__auroraMiniMapStatus?.().renderCount>before,mapRenderBefore,{timeout:5000,polling:50});
   const mapHeading=await page.evaluate(()=>{const status=window.__auroraMiniMapStatus(),move=window.__auroraDebug.lastMovement.displacement;const sx=172/(status.bounds.maxX-status.bounds.minX),sz=128/(status.bounds.maxZ-status.bounds.minZ);const ex=move.x*sx,ey=-move.z*sz,el=Math.hypot(ex,ey),a=status.arrowDirection;return {dot:(a.x*ex+a.y*ey)/el,arrow:a,expected:{x:ex/el,y:ey/el}};});
   await page.screenshot({path:"../artifacts/aurora-desktop-"+key.toUpperCase()+".png",fullPage:false});
   await page.keyboard.up(key);
   if (!Number.isFinite(alignment) || alignment <= 0.9) throw new Error("Protagonist visual front is not aligned with " + key + ": dot=" + alignment);
   if (!Number.isFinite(mapHeading.dot) || mapHeading.dot < 0.995) throw new Error("Minimap arrow is not aligned with actual " + key + " movement: " + JSON.stringify(mapHeading));
   movementFacingChecks.push({key, dot:+alignment.toFixed(4), minimapDot:+mapHeading.dot.toFixed(4), result:"PASS"});
 }
 console.log("PROTAGONIST_MOVEMENT_FACING_DOT_PASS", JSON.stringify(movementFacingChecks));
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
     d.player.position.set(x,0,z); d.collider.position.set(x,0.86,z); d.camera.target.set(x,1.05,z - d.cameraLookAheadZ);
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
     d.player.position.set(x,0,z); d.collider.position.set(x,0.86,z); d.camera.target.set(x,1.05,z - d.cameraLookAheadZ);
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
   const spawn=d.spawnPosition; d.player.position.set(spawn.x,0,spawn.z); d.collider.position.set(spawn.x,0.86,spawn.z); d.camera.target.set(spawn.x,1.05,spawn.z - d.cameraLookAheadZ);
   d.setStoryStateForTest({ questStep: 0, spellUnlocked: false, litLanterns: [], selectedHouse: null });
   for (const key of ["aurora-rpg-save-v1","aurora.schoolEvents.v1","aurora-pilot-v1","aurora-rpg-vitals-v1","aurora-rpg-economy-v1"]) localStorage.removeItem(key);
 });
 await page.reload({ waitUntil: "domcontentloaded", timeout: 60000 });
 await page.waitForFunction(() => window.__auroraDebug && window.__auroraAssetStatus?.().courtyardLoaded && window.__auroraAssetStatus?.().protagonistLoaded, undefined, { timeout: 90000, polling: 100 });
 await page.waitForFunction(() => document.querySelector("#scheduleChip")?.textContent === "Dia 1 · 08:00 · Pátio", undefined, { timeout: 15000, polling: 100 });
 await page.waitForFunction(() => window.__auroraMiniMapStatus?.().renderCount > 0, undefined, { timeout: 15000, polling: 100 });
 const canonData=await page.evaluate(async()=>{const [schedule,schoolEvents,glossary]=await Promise.all([fetch("/data/schedule.json").then(r=>r.json()),fetch("/data/school-events-year1.json").then(r=>r.json()),fetch("/data/year1/glossary.json").then(r=>r.json())]);const visual=window.__auroraVisualStatus?.();const narrativeIds=["year1_arrival_ceremony","year1_first_light"];const narrativeEvents=narrativeIds.map(id=>schoolEvents.events.find(e=>e.id===id));const runtimeEvents=narrativeIds.map(id=>schedule.year1RuntimeEvents?.find(e=>e.id===id));return {eventCount:schedule.specialEvents.length,specialEventsRemainPlanned:schedule.specialEvents.every(e=>e.planned===true&&e.implementationStatus==="PLANNED"&&e.playable===false),narrativeEventsImplemented:narrativeEvents.length===2&&narrativeEvents.every(e=>e?.implementationStatus==="IMPLEMENTED"),narrativeRuntimeRegistered:runtimeEvents.length===2&&runtimeEvents.every(e=>e?.implementationStatus==="IMPLEMENTED"),narrativeIds:narrativeEvents.map(e=>e?.id),lumen:glossary.spells.find(s=>s.name==="Lumen")?.internalClip,particleSystems:visual?.particleSystems||[],palette:visual?.palette,activeLights:visual?.activeLights,lightTypes:visual?.lightTypes||[],amberPools:visual?.amberPools,audio:visual?.audio,scheduleChip:document.querySelector("#scheduleChip")?.textContent};});
 if(canonData.eventCount!==10||!canonData.specialEventsRemainPlanned||!canonData.narrativeEventsImplemented||!canonData.narrativeRuntimeRegistered||canonData.lumen!=="CastLume"||!canonData.particleSystems.includes("autumn-golden-leaves")||!canonData.particleSystems.includes("warm-fireflies")||canonData.palette!=="autumn-twilight-moss"||canonData.activeLights!==2||canonData.lightTypes.length!==2||canonData.lightTypes.some(type=>type==="PointLight")||canonData.amberPools!==3||canonData.audio!==false)throw Error("Canonical data/visual system mismatch: "+JSON.stringify(canonData));
 console.log("CANON_DATA_AND_AUTUMN_VISUAL_PASS",JSON.stringify(canonData));
 const collisionChecks=await page.evaluate(async()=>{const meta=await fetch("/assets/courtyard_meta.json").then(r=>r.json());const centers=Object.fromEntries(meta.obstacles.map(o=>{const p=window.__auroraDebug.getCollisionProbe((o.minX+o.maxX)/2,(o.minZ+o.maxZ)/2);return [o.id,p.blocked&&p.obstacleId===o.id]}));const free=[[1.5,8],[0,-8.4],[1.6,-1.5],[0,4],[0,7]].every(([x,z])=>!window.__auroraDebug.getCollisionProbe(x,z).blocked);console.log("COLLISION_PROBES_PASS",JSON.stringify({objects:Object.keys(centers).length,free}));return {...centers,__free:free,__count:Object.keys(centers).length===28};});
 if(Object.values(collisionChecks).some(pass=>!pass))throw Error("Collision metadata/probe mismatch: "+JSON.stringify(collisionChecks));
 await page.waitForFunction(()=>Number((document.querySelector("#fps")?.textContent||"").replace(/[^0-9]/g,""))>0,undefined,{timeout:15000,polling:100});
 const startup=await page.evaluate(()=>({cameraButton:Boolean(document.querySelector("#cameraRotate")),assetCredit:document.querySelector("#assetCredit")?.textContent,fps:document.querySelector("#fps")?.textContent,build:document.querySelector("#buildCommit")?.textContent,statusClass:document.querySelector("#status")?.className,audio:document.querySelectorAll("audio,button[aria-label*=som i],button[aria-label*=audio i]").length,interactVisible:getComputedStyle(document.querySelector("#touchInteract")).display!=="none",fallbackVisible:window.__auroraDebug.player.getChildMeshes().some(m=>m.name.startsWith("player-")&&m.visibility>0),activeLights:window.__auroraDebug.scene.lights.filter(light=>light.isEnabled()).length,character:window.__auroraCharacterInfo,telemetry:window.__auroraDebug.telemetry()}));
 if(!startup.fps||startup.fps.includes("—"))throw Error("FPS did not leave placeholder after first rendered frame");
 if(!startup.cameraButton||startup.assetCredit!=="Texturas: Poly Haven (CC0)")throw Error("Camera control or Poly Haven credit missing");
  if(!startup.character||startup.character.facingAxisSource!=="imported-nose-minus-hair-crown"||startup.character.facingYaw!==0)throw Error("Facing must be calibrated from imported facial landmarks with neutral model yaw: "+JSON.stringify(startup.character));
  if(startup.activeLights!==2)throw Error("Runtime must use exactly two non-PointLights: "+startup.activeLights);
 const assetBudget=await page.evaluate(()=>window.__auroraAssetStatus?.());
 if(!assetBudget||assetBudget.courtyardTriangles<40000||assetBudget.courtyardTriangles>60000||assetBudget.courtyardDrawCalls>25)throw Error("Courtyard geometry/draw-call budget failed: "+JSON.stringify(assetBudget));
 const visualMeta=await page.evaluate(async()=>{const r=await fetch("/assets/courtyard_meta.json");return r.json();});
 if(!visualMeta.geometryBudget||visualMeta.geometryBudget.actualTriangles<40000||visualMeta.geometryBudget.actualTriangles>60000||visualMeta.geometryBudget.actualDrawGroups>25||visualMeta.bake?.ambientOcclusion!=="Cycles AO multiplied into baseColor textures")throw Error("Courtyard metadata/AO bake gate failed: "+JSON.stringify(visualMeta));
 if(!startup.build||startup.build.includes("__AURORA_BUILD_SHA__"))throw Error("Build SHA stamp was not replaced");
 if(startup.statusClass.includes("is-error")||await page.evaluate(()=>window.__auroraHasFatalError?.()))throw Error("Unexpected fatal status on successful startup");
 if(startup.interactVisible||startup.fallbackVisible)throw Error("Interaction/fallback visibility invalid: "+JSON.stringify(startup));
 await page.setViewportSize({ width: 390, height: 844 });
  const mobileHud=await page.evaluate(()=>{const map=document.querySelector("#miniMapPanel"),toggle=document.querySelector("#miniMapToggle"),quality=document.querySelector("#quality")?.closest("label"),card=document.querySelector("#aurora-corner-hud"),name=card?.querySelector(".ch-name"),house=card?.querySelector(".ch-house");const before=getComputedStyle(map).display;toggle?.click();const opened=map.classList.contains("is-open")&&toggle.getAttribute("aria-expanded")==="true";return {mapHiddenByDefault:before==="none",mapToggleWorks:opened,qualityWithinViewport:Boolean(quality)&&quality.getBoundingClientRect().right<=innerWidth+1,studentName:name?.textContent,houseName:house?.textContent,noNameEllipsis:name&&getComputedStyle(name).textOverflow!=="ellipsis"&&getComputedStyle(name).overflow==="visible",noHouseEllipsis:house&&getComputedStyle(house).textOverflow!=="ellipsis"&&getComputedStyle(house).overflow==="visible"};});
  if(!mobileHud.mapHiddenByDefault||!mobileHud.mapToggleWorks||!mobileHud.qualityWithinViewport||!mobileHud.noNameEllipsis||!mobileHud.noHouseEllipsis)throw Error("Mobile HUD layout contract failed: "+JSON.stringify(mobileHud));
  console.log("MOBILE_HUD_LAYOUT_PASS",JSON.stringify(mobileHud));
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
  await page.waitForFunction(expected=>document.querySelector("#qualityStatus")?.textContent===expected,label,{timeout:5000,polling:100});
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
   await page.waitForFunction(()=>Number.isFinite(window.__auroraDebug?.facingAlignment)&&window.__auroraDebug.facingAlignment>0.9,undefined,{timeout:90000,polling:50});
   f=await page.evaluate(()=>window.__auroraDebug.frameCount);
   if(key==="w") await page.screenshot({path:"../artifacts/aurora-protagonist-walking.png"});
  }finally{await page.keyboard.up(key)}
  await frames(f+2);const a=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,a:window.__auroraDebug.camera.alpha,b:window.__auroraDebug.camera.beta,f:window.__auroraDebug.frameCount,camera:window.__auroraDebug.cameraFollowStatus()}));
  const dx=a.x-b.x,dz=a.z-b.z,dot=dx*expected[key].x+dz*expected[key].z;
  const alignment=await page.evaluate(()=>window.__auroraDebug.facingAlignment);
  const yawError=Math.acos(Math.max(-1,Math.min(1,alignment)));
  const cameraDx=a.camera.target.x-b.camera.target.x,cameraDz=a.camera.target.z-b.camera.target.z,cameraDot=cameraDx*expected[key].x+cameraDz*expected[key].z;const pass=dot>.08&&cameraDot>.01&&a.camera.lag<1.5&&Math.abs(a.a-b.a)<1e-8&&Math.abs(a.b-b.b)<1e-8;const row={key,result:pass&&yawError<0.35?"PASS":"FAIL",dx:+dx.toFixed(3),dz:+dz.toFixed(3),expectedDot:+dot.toFixed(3),facingDot:+alignment.toFixed(4),facingError:+yawError.toFixed(3),cameraDot:+cameraDot.toFixed(3),cameraLag:+a.camera.lag.toFixed(3)};report.push(row);console.log("DIRECTION",JSON.stringify(row));if(!pass||yawError>=0.35)throw Error("Direction/facing failed "+key)
 }
 const boundsStart=await page.evaluate(()=>{
   const d=window.__auroraDebug;d.player.position.set(19.2,0,15.2);d.collider.position.set(19.2,0.86,15.2);d.camera.target.set(0,1.05,0 - d.cameraLookAheadZ);return d.frameCount;
 });
 await frames(boundsStart+90);
 const cameraBounds=await page.evaluate(()=>{
   const d=window.__auroraDebug,status=d.cameraFollowStatus();
   const ok=status.target.x<=status.bounds.maxX+0.001&&status.target.x>=status.bounds.minX-0.001&&status.target.z<=status.bounds.maxZ+0.001&&status.target.z>=status.bounds.minZ-0.001&&status.target.x>17.5&&status.target.z>13.5&&status.lag<1.5;
   const spawn=d.spawnPosition;d.player.position.set(spawn.x,0,spawn.z);d.collider.position.set(spawn.x,0.86,spawn.z);d.camera.target.set(spawn.x,1.05,spawn.z - d.cameraLookAheadZ);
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
  await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,0.86,z);d.camera.target.set(x,1.05,z - d.cameraLookAheadZ);},{x,z});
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
  await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,0.86,z);d.camera.target.set(x,1.05,z - d.cameraLookAheadZ);},{x,z});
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


 // The performance gate must not benefit from the software-renderer auto-low preset.
 // Measure the complete visual preset at native device DPR, with antialiasing still enabled.
 await page.locator("#quality").selectOption("high");
 await page.waitForFunction(()=>document.querySelector("#qualityStatus")?.textContent==="Alta",undefined,{timeout:5000,polling:100});
 const benchmarkProfile=await page.evaluate(()=>({quality:document.querySelector("#quality")?.value,effectiveDpr:window.__auroraDebug.telemetry().effectiveDpr,deviceDpr:window.devicePixelRatio}));
 if(benchmarkProfile.quality!=="high"||Math.abs(benchmarkProfile.effectiveDpr-benchmarkProfile.deviceDpr)>0.01)throw Error("Performance gate must run at high quality and native DPR: "+JSON.stringify(benchmarkProfile));
 console.log("BENCHMARK_PROFILE",JSON.stringify({...benchmarkProfile,antialias:"enabled"}));
 const frameStart=await page.evaluate(()=>window.__auroraDebug.frameCount);await frames(frameStart+70);
 const frameTimes=(await page.evaluate(()=>window.__auroraDebug.getFrameTimes())).slice(-70);
 const warmup=frameTimes.slice(0,10),measured=frameTimes.slice(10);
 const sorted=[...measured].sort((a,b)=>a-b);const meanMs=measured.reduce((a,b)=>a+b,0)/Math.max(1,measured.length);
 const frameStats={warmupFrames:warmup.length,measuredFrames:measured.length,minMs:sorted[0]??null,medianMs:sorted[Math.floor(sorted.length/2)]??null,p95Ms:sorted[Math.floor(sorted.length*.95)]??null,maxMs:sorted.at(-1)??null,meanMs};
 console.log("FRAME_TIME",JSON.stringify(frameStats));
 const telemetry=await page.evaluate(()=>window.__auroraDebug.telemetry());const fpsAverage=meanMs?1000/meanMs:0;
 if(fpsAverage<3.5)throw Error("fpsAverage gate failed (>=3.5): "+JSON.stringify({fpsAverage,frameStats}));
 if(!fpsAverage||!telemetry.activeTriangles||telemetry.drawCalls===null)throw Error("Runtime telemetry incomplete: "+JSON.stringify({fpsAverage,telemetry}));
 if(telemetry.runtimeMaterialClones!==0)throw Error("Runtime material clone budget failed (must remain zero): "+JSON.stringify(telemetry));
 console.log("DESKTOP_TELEMETRY",JSON.stringify({fpsAverage,...telemetry}));
 // Draw calls are sampled per completed frame (fetchNewFrame at frame start,
 // current after render); the old accumulated reading is not comparable.
 // Budget: <=150 draw calls/frame with the full scene, Elowen detail and
 // particles visible -- no resolution/quality reduction involved.
 if(telemetry.drawCallSamples<3||telemetry.drawCalls>150||telemetry.drawCallsAvg>150)throw Error("Per-frame draw-call budget failed (<=150): "+JSON.stringify(telemetry));
 console.log("DRAW_CALLS_PER_FRAME",JSON.stringify({method:telemetry.drawCallsMethod,last:telemetry.drawCalls,avg:telemetry.drawCallsAvg,max:telemetry.drawCallsMax,samples:telemetry.drawCallSamples,activeMeshes:telemetry.activeMeshes,activeSubMeshes:telemetry.activeSubMeshes,particleSystems:telemetry.particleSystems,materials:telemetry.materials,runtimeMaterialClones:telemetry.runtimeMaterialClones,activeTriangles:telemetry.activeTriangles,fpsAverage}));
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
 await mobilePage.locator("#aurora-start-button").click();
 await mobilePage.waitForFunction(()=>window.__auroraDebug.frameCount>=12,undefined,{timeout:90000,polling:100});
 await mobilePage.waitForFunction(()=>Number((document.querySelector("#fps")?.textContent||"").replace(/[^0-9]/g,""))>0,undefined,{timeout:90000,polling:100});
 await mobilePage.waitForFunction(()=>{const a=window.__auroraAssetStatus?.();return a&&a.courtyardLoaded&&a.protagonistLoaded&&a.metadataLoaded&&!a.fatal},undefined,{timeout:90000,polling:100});
 for(const name of ["aurora_academy_courtyard.glb","aurora_protagonist_rig.glb"]){const r=await mobilePage.request.get("http://127.0.0.1:4173/assets/"+name);if(r.status()!==200)throw Error("Mobile GLB HTTP failure "+name);}
 const storyMobile=await mobilePage.evaluate(()=>({collapsed:document.querySelector("#storyPanel")?.classList.contains("is-collapsed"),summary:document.querySelector("#storySummary")?.textContent,schedule:document.querySelector("#scheduleChip")?.textContent,scheduleVisible:getComputedStyle(document.querySelector("#scheduleChip")).display!=="none",qualityStatus:getComputedStyle(document.querySelector("#qualityStatus")).display}));
 const miniMapMobile=await mobilePage.evaluate(()=>{
   const panel=document.querySelector("#miniMapPanel"),toggle=document.querySelector("#miniMapToggle"),objective=document.querySelector("#storyPanel"),schedule=document.querySelector("#scheduleChip");
   const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
   const intersects=(a,b)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y;
   const p=rect(panel),t=rect(toggle),o=rect(objective),s=rect(schedule);
   const hidden=getComputedStyle(panel).display==="none"&&!panel.classList.contains("is-open");
   const toggleVisible=getComputedStyle(toggle).display!=="none"&&t.width>0&&t.height>0&&t.x>=0&&t.y>=0&&t.right<=innerWidth&&t.bottom<=innerHeight;
   return {hidden,toggleVisible,toggleOverlapsObjective:intersects(t,o),toggleOverlapsSchedule:intersects(t,s),panel:p};
 });
 if(!miniMapMobile.hidden||!miniMapMobile.toggleVisible||miniMapMobile.toggleOverlapsObjective||miniMapMobile.toggleOverlapsSchedule)throw Error("Mobile minimap must start collapsed with a visible, unobstructed safe-area toggle: "+JSON.stringify(miniMapMobile));
 await mobilePage.locator("#miniMapToggle").click();
 const miniMapOpened=await mobilePage.evaluate(()=>{
   const panel=document.querySelector("#miniMapPanel"),objective=document.querySelector("#storyPanel"),schedule=document.querySelector("#scheduleChip"),toggle=document.querySelector("#miniMapToggle");
   const rect=el=>{const r=el.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height,right:r.right,bottom:r.bottom}};
   const intersects=(a,b)=>a.x<b.right&&a.right>b.x&&a.y<b.bottom&&a.bottom>b.y;
   const p=rect(panel),o=rect(objective),s=rect(schedule),t=rect(toggle);
   const textNodes=[...panel.querySelectorAll("header,strong,span")].map(el=>({text:el.textContent.trim(),rect:rect(el),scrollWidth:el.scrollWidth,clientWidth:el.clientWidth,overflow:getComputedStyle(el).overflow,textOverflow:getComputedStyle(el).textOverflow}));
   return {open:panel.classList.contains("is-open")&&getComputedStyle(panel).display!=="none"&&toggle.getAttribute("aria-expanded")==="true",panel:p,withinViewport:p.x>=0&&p.y>=0&&p.right<=innerWidth&&p.bottom<=innerHeight,overlapsObjective:intersects(p,o),overlapsSchedule:intersects(p,s),textNodes};
 });
 if(!miniMapOpened.open||!miniMapOpened.withinViewport||miniMapOpened.overlapsObjective||miniMapOpened.overlapsSchedule||miniMapOpened.textNodes.some(n=>n.scrollWidth>n.clientWidth+1||n.rect.x<miniMapOpened.panel.x||n.rect.right>miniMapOpened.panel.right))throw Error("Opened mobile minimap exceeds safe layout, overlaps the objective, or clips text: "+JSON.stringify(miniMapOpened));
 await mobilePage.locator("#miniMapToggle").click();
 if(await mobilePage.locator("#miniMapPanel").evaluate(el=>getComputedStyle(el).display!=="none"||el.classList.contains("is-open")))throw Error("Mobile minimap did not return to collapsed state");
 await mobilePage.screenshot({path:"../artifacts/aurora-mobile-spawn.png",fullPage:false});
 const mobileDirectionCaptures=[];
 for(const {dir,key} of [{dir:"up",key:"W"},{dir:"left",key:"A"},{dir:"down",key:"S"},{dir:"right",key:"D"}]){
   await mobilePage.evaluate(()=>{const d=window.__auroraDebug,p=d.spawnPosition;d.player.position.set(p.x,0,p.z);d.collider.position.set(p.x,0.86,p.z);d.camera.target.set(p.x,1.05,p.z-d.cameraLookAheadZ);});
   const button=mobilePage.locator("#touch [data-dir=\""+dir+"\"]");
   const bounds=await button.boundingBox();
   if(!bounds)throw Error("Mobile D-pad button is not visible for "+dir);
   const before=await mobilePage.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
   const pointerId=70+mobileDirectionCaptures.length;
   await button.dispatchEvent("pointerdown",{pointerId,pointerType:"touch",isPrimary:true,button:0,buttons:1,clientX:bounds.x+bounds.width/2,clientY:bounds.y+bounds.height/2});
   try{
     const expected={right:dir==="right"?1:dir==="left"?-1:0,down:dir==="down"?1:dir==="up"?-1:0};
     await mobilePage.waitForFunction(({expected,before})=>{const d=window.__auroraDebug;return d&&d.input.right===expected.right&&d.input.down===expected.down&&Math.hypot(d.player.position.x-before.x,d.player.position.z-before.z)>0.01;},{expected,before},{timeout:10000,polling:50});
     await mobilePage.waitForFunction(()=>Number.isFinite(window.__auroraDebug?.facingAlignment)&&window.__auroraDebug.facingAlignment>0.9,undefined,{timeout:90000,polling:50});
     const facingDot=await mobilePage.evaluate(()=>window.__auroraDebug.facingAlignment);
     await mobilePage.screenshot({path:"../artifacts/aurora-mobile-"+key+".png",fullPage:false});
     mobileDirectionCaptures.push({key,dir,facingDot:+facingDot.toFixed(4),result:"PASS"});
   }finally{
     await button.dispatchEvent("pointerup",{pointerId,pointerType:"touch",isPrimary:true,button:0,buttons:0,clientX:bounds.x+bounds.width/2,clientY:bounds.y+bounds.height/2});
   }
 }
 if(mobileDirectionCaptures.length!==4)throw Error("Expected four mobile directional captures: "+JSON.stringify(mobileDirectionCaptures));
 console.log("MOBILE_DIRECTIONAL_CAPTURES_PASS",JSON.stringify(mobileDirectionCaptures));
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
 console.log("SMOKE_PASS",JSON.stringify({directions:report,collisions:collisionChecks,autosave:"PASS",quality:"PASS",fpsAverage,telemetry,meshoptFree:"PASS",glbHttp200:"PASS",safeArea:"PASS",desktop:"PASS",mobile:"PASS",mobileDirectionCaptures,errors:errors.length}));
}finally{await browser.close()}

// Safari-engine pass: real WebKit browser, not Chromium mobile emulation.
const safariBrowser = await webkit.launch({ headless: true });
try {
  const safariPage = await safariBrowser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 });
  await safariPage.addInitScript(() => {
    const diagnostics = {
      contexts: [],
      shaderCompileFailures: [],
      programLinkFailures: [],
      hookFailures: []
    };
    Object.defineProperty(window, "__auroraShaderDiagnostics", { value: diagnostics, configurable: false });
    const contextInfos = new WeakMap();
    const safeParameter = (gl, parameter) => {
      try { return gl.getParameter(parameter); } catch (error) { return "unavailable: " + error.message; }
    };
    const recordShaderCompile = (gl, shader) => {
      const compiled = Boolean(gl.getShaderParameter(shader, gl.COMPILE_STATUS));
      if (!compiled) {
        // Capture the complete native driver log immediately after compileShader,
        // before Effect.onError emits Babylon's expanded GLSL dump.
        const infoLog = gl.getShaderInfoLog(shader) || "(empty getShaderInfoLog)";
        const record = {
          stage: gl.getShaderParameter(shader, gl.SHADER_TYPE) === gl.VERTEX_SHADER ? "vertex" : "fragment",
          infoLog,
          completeInfoLogLength: infoLog.length,
          shaderSourceLength: (gl.getShaderSource(shader) || "").length,
          context: contextInfos.get(gl) || null
        };
        diagnostics.shaderCompileFailures.push(record);
        console.info("AURORA_WEBKIT_SHADER_COMPILE_FAILURE", JSON.stringify(record));
      }
    };
    const recordProgramLink = (gl, program) => {
      if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        const attachedShaders = (gl.getAttachedShaders(program) || []).map(shader => {
          const infoLog = gl.getShaderInfoLog(shader) || "";
          return {
            stage: gl.getShaderParameter(shader, gl.SHADER_TYPE) === gl.VERTEX_SHADER ? "vertex" : "fragment",
            infoLog,
            completeInfoLogLength: infoLog.length,
            shaderSourceLength: (gl.getShaderSource(shader) || "").length
          };
        });
        const record = {
          infoLog: gl.getProgramInfoLog(program) || "(empty getProgramInfoLog)",
          attachedShaders,
          context: contextInfos.get(gl) || null
        };
        diagnostics.programLinkFailures.push(record);
        console.info("AURORA_WEBKIT_PROGRAM_LINK_FAILURE", JSON.stringify(record));
      }
    };
    const originalGetContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(type, attributes) {
      const gl = originalGetContext.call(this, type, attributes);
      if (!gl || !/^(webgl2?|experimental-webgl)$/i.test(String(type))) return gl;
      if (!contextInfos.has(gl)) {
        const debugInfo = (() => { try { return gl.getExtension("WEBGL_debug_renderer_info"); } catch { return null; } })();
        const contextInfo = {
          requestedContext: String(type),
          version: safeParameter(gl, gl.VERSION),
          shadingLanguageVersion: safeParameter(gl, gl.SHADING_LANGUAGE_VERSION),
          vendor: safeParameter(gl, gl.VENDOR),
          renderer: safeParameter(gl, gl.RENDERER),
          unmaskedVendor: debugInfo ? safeParameter(gl, debugInfo.UNMASKED_VENDOR_WEBGL) : "extension unavailable",
          unmaskedRenderer: debugInfo ? safeParameter(gl, debugInfo.UNMASKED_RENDERER_WEBGL) : "extension unavailable"
        };
        contextInfos.set(gl, contextInfo);
        diagnostics.contexts.push(contextInfo);
        console.info("AURORA_WEBKIT_WEBGL_CONTEXT", JSON.stringify(contextInfo));
      }
      return gl;
    };
    for (const Ctor of [window.WebGLRenderingContext, window.WebGL2RenderingContext].filter(Boolean)) {
      const proto = Ctor.prototype;
      if (proto.__auroraCompileHook) continue;
      Object.defineProperty(proto, "__auroraCompileHook", { value: true });
      const compileShader = proto.compileShader;
      proto.compileShader = function(shader) {
        compileShader.call(this, shader);
        recordShaderCompile(this, shader);
      };
      const linkProgram = proto.linkProgram;
      proto.linkProgram = function(program) {
        linkProgram.call(this, program);
        recordProgramLink(this, program);
      };
    }
  });
  const safariErrors = [];
  const safariConsoleLines = [];
  safariPage.on("pageerror", error => {
    safariErrors.push(error.message);
    safariConsoleLines.push("[pageerror] " + error.message);
  });
  safariPage.on("console", message => {
    const text = message.text();
    safariConsoleLines.push(...text.split(String.fromCharCode(10)).map(line => "[" + message.type() + "] " + line));
    if (text.startsWith("AURORA_WEBKIT_")) console.log(text);
    if (message.type() === "error") safariErrors.push(text);
  });
  await safariPage.goto("http://127.0.0.1:4173", { waitUntil: "domcontentloaded" });
  await safariPage.locator("#aurora-start-button").waitFor({ state: "visible", timeout: 45000 });
  await safariPage.waitForFunction(() => {
    const scene = window.__auroraDebug?.scene;
    return scene && scene.getEngine && scene.onNewMaterialAddedObservable;
  }, undefined, { timeout: 45000, polling: 50 });
  const effectInstrumentation = await safariPage.evaluate(() => {
    const scene = window.__auroraDebug.scene;
    const engine = scene.getEngine();
    const diagnostics = {
      babylonVersion: engine.constructor?.Version || engine.version || "not exposed by Engine",
      engineClass: engine.getClassName?.() || engine.constructor?.name || "unknown",
      materials: [],
      effectFailures: [],
      instrumentationFailures: []
    };
    Object.defineProperty(window, "__auroraMaterialEffectDiagnostics", { value: diagnostics, configurable: false });
    const effectOwners = new WeakMap();
    const reportedEffects = new WeakSet();
    let activeMaterial = null;
    const describeMaterial = material => ({
      name: material.name || "(unnamed material)",
      className: material.getClassName?.() || material.constructor?.name || "unknown",
      uniqueId: material.uniqueId ?? null
    });
    const recordEffectFailure = (effect, errors, owner, source) => {
      if (effect && reportedEffects.has(effect)) return;
      if (effect) reportedEffects.add(effect);
      const resolvedOwner = owner || (effect ? effectOwners.get(effect) : null) || null;
      const record = {
        source,
        material: resolvedOwner,
        effectKey: effect?._key || effect?.key || null,
        shaderLanguage: effect?._shaderLanguage || effect?.shaderLanguage || null,
        defines: effect?.defines || effect?._defines || null,
        error: typeof errors === "string" ? errors : String(errors ?? effect?._compilationError ?? ""),
        vertexSourceLength: (effect?._vertexSourceCode || "").length,
        fragmentSourceLength: (effect?._fragmentSourceCode || "").length
      };
      diagnostics.effectFailures.push(record);
      console.info("AURORA_WEBKIT_EFFECT_FAILURE", JSON.stringify(record));
    };
    const instrumentMaterial = material => {
      if (!material) return;
      const descriptor = describeMaterial(material);
      if (!diagnostics.materials.some(item => item.uniqueId === descriptor.uniqueId)) diagnostics.materials.push(descriptor);
      if (typeof material._prepareEffect === "function" && !material.__auroraPrepareEffectWrapped) {
        const originalPrepareEffect = material._prepareEffect;
        try {
          Object.defineProperty(material, "__auroraPrepareEffectWrapped", { value: true });
          material._prepareEffect = function(...args) {
            const previousMaterial = activeMaterial;
            activeMaterial = describeMaterial(this);
            try { return originalPrepareEffect.apply(this, args); }
            finally { activeMaterial = previousMaterial; }
          };
        } catch (error) {
          diagnostics.instrumentationFailures.push({
            material: descriptor,
            hook: "_prepareEffect",
            message: error.message
          });
        }
      }
    };
    scene.materials.forEach(instrumentMaterial);
    scene.onNewMaterialAddedObservable.add(instrumentMaterial);
    const originalCreateEffect = engine.createEffect;
    engine.createEffect = function(...args) {
      const owner = activeMaterial;
      if (args[1] && typeof args[1] === "object" && !Array.isArray(args[1])) {
        const options = { ...args[1] };
        const originalOnError = options.onError;
        options.onError = function(effect, errors) {
          recordEffectFailure(effect, errors, owner, "effect.onError");
          if (typeof originalOnError === "function") return originalOnError.call(this, effect, errors);
        };
        args[1] = options;
      } else {
        const originalOnError = args[7];
        args[7] = function(effect, errors) {
          recordEffectFailure(effect, errors, owner, "effect.onError");
          if (typeof originalOnError === "function") return originalOnError.call(this, effect, errors);
        };
      }
      const effect = originalCreateEffect.apply(this, args);
      if (effect && owner) effectOwners.set(effect, owner);
      return effect;
    };
    if (engine.onEffectErrorObservable?.add) {
      engine.onEffectErrorObservable.add(({ effect, errors }) => {
        recordEffectFailure(effect, errors, null, "engine.onEffectErrorObservable");
      });
    }
    return {
      installed: true,
      babylonVersion: diagnostics.babylonVersion,
      engineClass: diagnostics.engineClass,
      initialMaterialCount: diagnostics.materials.length
    };
  });
  if (!effectInstrumentation.installed) throw new Error("WebKit material/effect diagnostics could not be installed");
  await safariPage.locator("#aurora-start-button").click();
  await safariPage.waitForFunction(() => window.__auroraAssetStatus && document.querySelector("#storyPanel"), undefined, { timeout: 45000, polling: 100 });
  await safariPage.waitForFunction(() => { const a = window.__auroraAssetStatus?.(); return a && (a.fatal || (a.courtyardLoaded && a.protagonistLoaded && a.metadataLoaded)); }, undefined, { timeout: 90000, polling: 100 });
  await safariPage.waitForFunction(() => document.querySelector("#scheduleChip")?.textContent === "Dia 1 · 08:00 · Pátio", undefined, { timeout: 15000, polling: 100 });
  const safariResult = await safariPage.evaluate(() => ({ assets: window.__auroraAssetStatus(), status: document.querySelector("#status")?.textContent, storyCollapsed: document.querySelector("#storyPanel")?.classList.contains("is-collapsed"), scheduleChip: document.querySelector("#scheduleChip")?.textContent, scheduleVisible: getComputedStyle(document.querySelector("#scheduleChip")).display !== "none", visual: window.__auroraVisualStatus?.(), safeAreaViewport: document.querySelector("meta[name=viewport]")?.content.includes("viewport-fit=cover"), webgl: Boolean(document.querySelector("#renderCanvas")?.getContext("webgl2") || document.querySelector("#renderCanvas")?.getContext("webgl")) }));
  if (safariResult.assets.fatal || !safariResult.assets.courtyardLoaded || !safariResult.assets.protagonistLoaded) throw new Error("WebKit GLB load failed: " + JSON.stringify(safariResult));
  if (!safariResult.storyCollapsed || !safariResult.scheduleVisible || safariResult.scheduleChip !== "Dia 1 · 08:00 · Pátio" || !safariResult.safeAreaViewport || !safariResult.visual?.particleSystems?.includes("autumn-golden-leaves") || !safariResult.visual?.particleSystems?.includes("warm-fireflies")) throw new Error("WebKit mobile layout/schedule/autumn particles failed: " + JSON.stringify(safariResult));
  const structuredWebKitDiagnostics = await safariPage.evaluate(() => ({
    webgl: window.__auroraShaderDiagnostics || null,
    effects: window.__auroraMaterialEffectDiagnostics || null
  }));
  if (safariErrors.length) {
    // Keep native driver/material diagnostics separate from Babylon's long GLSL
    // dump so the actionable text cannot be cut off by an oversized thrown Error.
    const consoleTail = safariConsoleLines.slice(-25);
    console.log("AURORA_WEBKIT_BABYLON_VERSION", effectInstrumentation.babylonVersion);
    console.log("AURORA_WEBKIT_ENGINE_CLASS", effectInstrumentation.engineClass);
    console.log("AURORA_WEBKIT_WEBGL_CONTEXTS", JSON.stringify(structuredWebKitDiagnostics.webgl?.contexts || []));
    console.log("AURORA_WEBKIT_SHADER_COMPILE_FAILURES", JSON.stringify(structuredWebKitDiagnostics.webgl?.shaderCompileFailures || []));
    console.log("AURORA_WEBKIT_PROGRAM_LINK_FAILURES", JSON.stringify(structuredWebKitDiagnostics.webgl?.programLinkFailures || []));
    console.log("AURORA_WEBKIT_MATERIAL_REGISTRY", JSON.stringify(structuredWebKitDiagnostics.effects?.materials || []));
    console.log("AURORA_WEBKIT_EFFECT_FAILURES", JSON.stringify(structuredWebKitDiagnostics.effects?.effectFailures || []));
    console.log("AURORA_WEBKIT_INSTRUMENTATION_FAILURES", JSON.stringify({
      webgl: structuredWebKitDiagnostics.webgl?.hookFailures || [],
      effects: structuredWebKitDiagnostics.effects?.instrumentationFailures || []
    }));
    console.log("AURORA_WEBKIT_CONSOLE_LAST_25_BEGIN");
    consoleTail.forEach((line, index) => console.log("WEBKIT_CONSOLE[" + String(index + 1).padStart(2, "0") + "] " + line));
    console.log("AURORA_WEBKIT_CONSOLE_LAST_25_END");
    throw new Error("WebKit console errors=" + safariErrors.length + "; full WebGL/material diagnostics were emitted above.");
  }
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
   if (!spawn.clear || spawn.blocked || spawn.position?.x !== 1.5 || spawn.position?.z !== 8) throw new Error("Runtime spawn anchor is blocked or misplaced: " + JSON.stringify(spawn));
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
       characterInfo.cameraRadius < 10 || characterInfo.cameraRadius > 24) {
     throw new Error("Protagonist is not centered, is cropped, or camera distance is invalid: " + JSON.stringify(characterInfo));
   }
   console.log("WEBKIT_CHARACTER_FRAMING_PASS", JSON.stringify(characterInfo));
   const visualAudit = await safariPage.evaluate(() => {
     const meshes = window.__auroraDebug.scene.meshes;
     const stalePattern = /practice-lantern|academy banner|arrival-portal-plaque|arrival-notice-board|pine-crown|stone-path|player-torso|elowen-teacher-body/i;
     const visibleStale = meshes.filter(mesh => stalePattern.test(mesh.name) && mesh.isEnabled() && mesh.visibility > 0).map(mesh => mesh.name);
     const teacherMeshes = meshes.filter(mesh => mesh.name.startsWith("elowen-"));
     // Mesh presence and material presence are separate facts. Elowen detail
     // parts are merged by material in Blender, so eyes/mouth/hands survive as
     // material names on merged meshes, while the book keeps its own mesh node
     // ('elowen-illuminated-book') AND its material ('Elowen illuminated amber
     // book'); the book check requires both, with spaces normalized to dashes.
     const norm = name => String(name || "").toLowerCase().replace(/[\s_]+/g, "-");
     const teacherMeshNames = teacherMeshes.map(mesh => norm(mesh.name));
     const teacherMaterialNames = teacherMeshes.map(mesh => norm(mesh.material?.name));
     const hasBookMesh = teacherMeshNames.some(name => name.includes("elowen-illuminated-book"));
     const hasBookMaterial = teacherMaterialNames.some(name => name.includes("illuminated-amber-book"));
     return { visibleStale, teacherMeshCount: teacherMeshes.length,
       teacherMeshNames, teacherMaterialNames,
       teacherCapsule: teacherMeshes.some(mesh => mesh.name === "elowen-teacher-body"),
       teacherVisible: teacherMeshes.some(mesh => mesh.isEnabled() && mesh.visibility > 0),
       hasEyes: teacherMaterialNames.some(name => name.includes("deep-eyes")),
       hasIvoryEyes: teacherMaterialNames.some(name => name.includes("ivory-sclera")),
       hasMouth: teacherMaterialNames.some(name => name.includes("soft-lips")) || teacherMeshNames.some(name => name.includes("mouth")),
       hasHands: teacherMaterialNames.some(name => name.includes("warm-complexion")),
       hasBookMesh, hasBookMaterial, hasBook: hasBookMesh && hasBookMaterial };
   });
   if (visualAudit.visibleStale.length || visualAudit.teacherMeshCount < 4 ||
       visualAudit.teacherCapsule || !visualAudit.teacherVisible || !visualAudit.hasEyes ||
       !visualAudit.hasIvoryEyes || !visualAudit.hasMouth || !visualAudit.hasHands || !visualAudit.hasBook) {
     throw new Error("Procedural overlays / Elowen visual audit failed: " + JSON.stringify(visualAudit));
   }
   console.log("WEBKIT_VISUAL_AUDIT_PASS", JSON.stringify(visualAudit));
   const dpadPointer = [];
   for (const dir of ["up", "left", "down", "right"]) {
     await safariPage.evaluate(() => {
       window.__auroraDebug.player.position.set(0, 0, 10);
       window.__auroraDebug.collider.position.set(0, 0.86, 10);
       window.__auroraDebug.camera.target.set(0, 1.05, 10 - window.__auroraDebug.cameraLookAheadZ);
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
       window.__auroraDebug.camera.target.set(0, 1.05, 10 - window.__auroraDebug.cameraLookAheadZ);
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
