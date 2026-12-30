import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",baseline=process.env.AURORA_BASELINE==="1";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:3});
const page=await context.newPage(),errors=[],external=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});
const screenshot=label=>page.screenshot({path:(process.env.AURORA_CAPTURE_DIR||"/tmp")+"/mobile-hud-"+label+".png"});
try{
 await page.addInitScript(()=>{
  if(localStorage.getItem("aurora-pilot-v1"))return;
  localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:10}));
  localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));
  localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));
 });
 await page.goto(url,{waitUntil:"domcontentloaded"});
 await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a?.fatal&&d?.room==="court"&&d.frameCount>3&&!d.paused&&!document.querySelector("dialog[open]")&&document.getElementById("todayPanel")?.hidden;},undefined,{timeout:90000,polling:100});
 if(baseline){
  assert.match(await page.locator("#storySummary").innerText(),/Matrícula confirmada · 6\/6/);
  await screenshot("before");console.log("REPRODUCED_POST_MATRICULA_COURT_WRONG_6_OF_6"); 
 }else{
  const story=await page.locator("#storySummary").innerText();assert.match(story,/Uma anotação à luz/);
  assert.equal(await page.locator("#storyProgressCount").innerText(),"1/12");
  assert.equal(await page.locator("#storyProgressCount").getAttribute("aria-label"),"CAPÍTULOS: 1 de 12 etapas");
  assert.match(await page.locator("#questProgress").textContent(),/CAPÍTULOS · 1 \/ 12 CAPÍTULOS/);
  const prior=await page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
  assert.equal(prior.questStep,6);assert.equal(prior.registration,5);
  for(const [w,h] of [[390,844],[320,640],[844,390]]){
    await page.setViewportSize({width:w,height:h});await page.waitForFunction(([w,h])=>innerWidth===w&&innerHeight===h,[w,h]);
    await page.waitForFunction(()=>!document.getElementById("technicalHud").open);
    const b=sel=>page.locator(sel).boundingBox();
    const toggle=await b("#technicalHudToggle"),mission=await b("#storyPanel"),map=await b("#miniMapPanel");
    for(const [name,r] of Object.entries({toggle,mission,map}))assert(r&&r.x>=0&&r.y>=0&&r.x+r.width<=w+1&&r.y+r.height<=h+1,JSON.stringify({name,r,w,h}));
    assert(toggle.width>=44&&toggle.height>=44,JSON.stringify({toggle,w,h}));
    assert.equal(await page.locator("#cameraRotate").isVisible(),false);
    assert.equal(await page.locator("#buildCommit").isVisible(),false);assert.equal(await page.locator("#fps").isVisible(),false);assert.equal(await page.locator("#cameraZoom").isVisible(),false);assert.equal(await page.locator("#quality").isVisible(),false);
    if(w<h)assert(map.y>=mission.y+mission.height+8,JSON.stringify({mission,map}));
    await screenshot("after-"+w);
    await page.locator("#technicalHudToggle").tap();
    for(const sel of ["#fps","#cameraZoom","#quality","#mobileBuildInfo"]){await page.locator(sel).scrollIntoViewIfNeeded();const r=await b(sel);assert(r&&r.x>=0&&r.y>=0&&r.x+r.width<=w+1&&r.y+r.height<=h+1,JSON.stringify({sel,r,w,h}));}
    await page.locator("#cameraZoom").scrollIntoViewIfNeeded();
    const zoom=await b("#cameraZoom"),quality=await b("#quality"),rotate=await b("#cameraRotate");assert(zoom.width>=44&&zoom.height>=44&&quality.width>=44&&quality.height>=44&&rotate.width>=44&&rotate.height>=44);
    await screenshot("options-"+w);
    const zoomBefore=await page.evaluate(()=>window.__auroraDebug.cameraFollowStatus().zoom);
    await page.locator("#cameraZoom").tap();await page.waitForFunction(old=>window.__auroraDebug.cameraFollowStatus().zoom!==old,zoomBefore);
    await page.locator("#quality").selectOption("high");await page.waitForFunction(()=>window.__auroraDebug.telemetry().qualityPreset==="high");
    const telemetry=await page.evaluate(()=>window.__auroraDebug.telemetry());assert(telemetry.softwareRendererDetected&&telemetry.effectiveDpr<=.25);
    await page.locator("#quality").selectOption("auto");
    const alpha=await page.evaluate(()=>window.__auroraDebug.camera.alpha);await page.locator("#cameraRotate").tap();await page.waitForFunction(old=>Math.abs(Math.atan2(Math.sin(window.__auroraDebug.camera.alpha-old-Math.PI/2),Math.cos(window.__auroraDebug.camera.alpha-old-Math.PI/2)))<.01,alpha);await page.locator("#technicalHudToggle").tap();
    console.log("MOBILE_HUD_TOUCH_VIEWPORT_PASS",JSON.stringify({w,h,telemetry:{software:telemetry.softwareRendererDetected,dpr:telemetry.effectiveDpr}}));
  }
  const after=await page.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")));
  for(const key of ["questStep","registration","selectedHouse","litLanterns","spellUnlocked","actionDay","actionBlockIndex","arrivalDayClosed"])assert.deepEqual(after[key],prior[key],key);
  console.log("MATRICULA_5_OF_5_STABLE_AND_TECHNICAL_HUD_PASS");
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await browser.close();}
