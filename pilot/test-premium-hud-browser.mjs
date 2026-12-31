import assert from "node:assert/strict";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[];
const fixture={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true};
const economy={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"aurora_page_first_architects",name:"Folha dos primeiros arquitetos",quantity:1}]};
async function open(viewport,touch){
 const context=await browser.newContext({viewport,deviceScaleFactor:process.env.AURORA_NATIVE_SHOTS==="1"&&touch?2:1,isMobile:touch,hasTouch:touch,acceptDownloads:true});
 const page=await context.newPage();page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
 const story=fixture;
 await page.addInitScript(({story,economy})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:.2}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(economy));},{story,economy});
 await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.frameCount>5&&!d.paused;},undefined,{timeout:90000,polling:100});return {page,context};
}
async function action(page,sel,touch){const l=page.locator(sel).first();touch?await l.tap():await l.click();}
const overlap=(a,b)=>a&&b&&a.x<b.x+b.width&&a.x+a.width>b.x&&a.y<b.y+b.height&&a.y+a.height>b.y;
async function within(page,sel,w,h,min=0){const loc=page.locator(sel).first(),r=await loc.boundingBox();assert(r&&r.x>=-.5&&r.y>=-.5&&r.x+r.width<=w+.5&&r.y+r.height<=h+.5,JSON.stringify({sel,r,w,h}));if(min)assert(r.width>=min-.5&&r.height>=min-.5,JSON.stringify({sel,r,min}));return r}
const shot=premiumCapture;
async function layout(page,w,h,touch){
 assert(await page.locator("#storyPanel").evaluate(e=>e.classList.contains("is-collapsed")));
 const [mission,map,save,today]=await Promise.all(["#storyPanel","#miniMapPanel","#journeyButton","#todayToggle"].map(sel=>within(page,sel,w,h,sel.includes("Button")||sel.includes("Toggle")?44:0)));
 await within(page,"#technicalHudToggle",w,h,44);await within(page,"#storyToggle",w,h,44);
 assert(!overlap(mission,map)&&!overlap(map,save)&&!overlap(map,today)&&!overlap(today,save),JSON.stringify({mission,map,save,today,w,h}));
 if(touch){const stick=await within(page,"#touch",w,h),actions=await within(page,"#actions",w,h);assert(!overlap(stick,actions));}
 for(const id of ["buildCommit","fps","cameraRotate","cameraZoom","quality","assetCredit"])assert.equal(await page.locator("#"+id).isVisible(),false,id);
 // The closed arrival fixture has moved from enrollment to the campaign.
 // The real first chapter is complete; the other eleven are not. Verify
 // the exact counter and accessible phase, not the obsolete enrollment label.
 assert.equal(await page.locator("#storyProgressCount").innerText(),"1/12");
 assert.equal(await page.locator("#storyProgressCount").getAttribute("aria-label"),"CAPÍTULOS: 1 de 12 etapas");
 assert.match(await page.locator("#storySummary").innerText(),/Uma anotação à luz/);
 assert.match(await page.locator("#questProgress").textContent(),/CAPÍTULOS · 1 \/ 12 CAPÍTULOS/);
 await page.locator("#touchInteract").waitFor({state:"visible"});assert.match(await page.locator("#touchInteract").innerText(),/Mestra Elowen/);
 await shot(page,"premium-hud-"+w+"x"+h);
 await action(page,"#technicalHudToggle",touch);
 assert.equal(await page.locator("#touchInteract").isVisible(),false,"context action must not cover options");assert.equal(await page.locator("#actions").isVisible(),false,"quickbar must not cover options");
 for(const sel of ["#cameraRotate","#cameraZoom","#quality","#hudComfort"])await within(page,sel,w,h,44);
 await action(page,"[data-settings-tab=diagnostics]",touch);
 for(const sel of ["#fps","#mobileBuildInfo","#assetCredit","#technicalEffective","#technicalResolution"])assert(await page.locator(sel).isVisible(),sel);
 await page.waitForFunction(()=>/Render: \d+ × \d+/.test(document.getElementById("technicalResolution")?.textContent||""),undefined,{timeout:10000});
 assert.match(await page.locator("#technicalResolution").innerText(),/Render: \d+ × \d+/);
 await page.locator("#mobileBuildInfo").scrollIntoViewIfNeeded();await within(page,"#mobileBuildInfo",w,h);
 await action(page,"[data-settings-tab=game]",touch);await page.locator("#ambientSettingsOpen").scrollIntoViewIfNeeded();await within(page,"#ambientSettingsOpen",w,h,44);
 await action(page,"#ambientSettingsOpen",touch);assert(await page.locator("#ambientSettings").isVisible());assert.match(await page.locator("#ambientStatus").innerText(),/desligado/);
 await action(page,"#ambientSettingsClose",touch);
 if(!await page.locator("#technicalHud").evaluate(e=>e.open))await action(page,"#technicalHudToggle",touch);
 await page.locator("#cameraRotate").scrollIntoViewIfNeeded();
 const a=await page.evaluate(()=>window.__auroraDebug.camera.alpha);await action(page,"#cameraRotate",touch);await page.waitForFunction(old=>Math.abs(Math.atan2(Math.sin(window.__auroraDebug.camera.alpha-old-Math.PI/2),Math.cos(window.__auroraDebug.camera.alpha-old-Math.PI/2)))<.01,a);
 await page.locator("#quality").selectOption("high");await page.waitForFunction(()=>window.__auroraDebug.telemetry().qualityPreset==="high");await page.locator("#quality").selectOption("auto");
 await page.locator("#hudComfort").selectOption("comfort");assert(await page.evaluate(()=>document.body.classList.contains("hud-comfort")));await page.locator("#hudComfort").selectOption("compact");
 await shot(page,"premium-options-"+w+"x"+h);
 await page.keyboard.press("q");assert.equal(await page.locator("#quickSpellDialog").isVisible(),false);
 await action(page,"#technicalHudToggle",touch);
 await page.locator("#touchInteract").waitFor({state:"visible"});
 await within(page,"#quickSpellToggle",w,h,44);await action(page,"#quickSpellToggle",touch);
 assert(await page.locator("#quickSpellDialog").isVisible());assert.equal(await page.locator("#quickSpellList [data-quick-spell]").count(),1);
 await action(page,"#quickSpellClose",touch);
 await action(page,"#storyToggle",touch);await action(page,"#storyAdditionalDetails > summary",touch);assert(await page.locator("#premiumDiaryExtra").isVisible());
 assert.match(await page.locator("#diaryDiscoveries").innerText(),/Folha dos primeiros arquitetos/);
 assert.match(await page.locator("#diaryOptional").innerText(),/Jardins/);
 assert(await page.locator("#schoolEventPanel").isVisible());assert(await page.locator("#narrativePanel").isVisible());
 await shot(page,"premium-diary-"+w+"x"+h);await action(page,"#storyToggle",touch);
 await action(page,"#todayToggle",touch);assert.equal(await page.locator("#touchInteract").isVisible(),false,"context action must not cover agenda");assert(await page.locator("#compass").isVisible(),"grimoire remains accessible from the schedule");assert(!overlap(await page.locator("#actions").boundingBox(),await page.locator("#todayPanel").boundingBox()),"quickbar must not overlap agenda");assert.match(await page.locator("#todayDay").innerText(),/Dia 2 · 07:00/);await action(page,"[data-today-scope=routine]",touch);assert(await page.locator("#todayAgenda .is-current").count());
 await action(page,"#todayClose",touch);await page.locator("#touchInteract").waitFor({state:"visible"});
 await action(page,"#miniMapPanel",touch);assert(await page.locator("#castleMap").isVisible());await action(page,"#closeCastleMap",touch);
 await action(page,"#journeyButton",touch);assert.match(await page.locator("#saveValidity").innerText(),/Cópia local validada/);await action(page,"#journey form button",touch);
 console.log("PREMIUM_HUD_VIEWPORT_PASS",w,h,touch?"touch":"desktop");
}
try{
 const touch=await open({width:390,height:844},true);
 try{
  for(const [w,h] of [[390,844],[320,640],[844,390],[1280,800]]){
   await touch.page.setViewportSize({width:w,height:h});await touch.page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[w,h]);
   await layout(touch.page,w,h,true);
  }
  const story=await touch.page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));assert.equal(story.registration,5);assert.equal(story.questStep,6);assert.equal(story.selectedHouse,"Aurora");
 }finally{await touch.context.close()}
 const desktop=await open({width:1280,height:720},false);try{await layout(desktop.page,1280,720,false)}finally{await desktop.context.close()}

 assert.deepEqual(errors,[]);assert.deepEqual(external,[])
}finally{await browser.close()}
