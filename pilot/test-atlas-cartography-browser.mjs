// Real atlas gestures on Chromium touch: view selection and labels are
// presentation only; prove world room/position are unchanged.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {writeFile} from "node:fs/promises";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[],context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true}),page=await context.newPage();
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url())});
const shot=async id=>{if(!process.env.AURORA_CAPTURE_DIR)return;const d=await page.evaluate(()=>({viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},canvas:{width:document.getElementById("atlasCanvas").width,height:document.getElementById("atlasCanvas").height},room:window.__auroraDebug.room}));await page.screenshot({path:process.env.AURORA_CAPTURE_DIR+"/"+id+".png",scale:"device"});await writeFile(process.env.AURORA_CAPTURE_DIR+"/"+id+".json",JSON.stringify(d,null,2));};
const canvasHash=()=>page.locator("#atlasCanvas").evaluate(c=>c.toDataURL());
const pos=()=>page.evaluate(()=>{const d=window.__auroraDebug;return {room:d.room,x:d.player.position.x,z:d.player.position.z};});
try{
 await page.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:10}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&window.__auroraDebug?.frameCount>3&&!window.__auroraDebug.paused},undefined,{timeout:90000,polling:100});
 const before=await pos();await page.locator("#miniMapPanel").tap();
 const picker=page.locator("#atlasSectorPicker");assert.equal(await picker.locator("option").count(),30);
 for(const id of ["bridge-messengers-north","bridge-north-clock","bridge-clock-south","bridge-south-messengers","magical-wildlife-reserve","dangerous-greenhouse"]){
  assert.equal(await picker.locator('option[value="'+id+'"]').count(),1,"Missing exact expansion sector "+id);
 }assert.equal(await picker.inputValue(),"court");
 await page.locator("#atlasCanvas").scrollIntoViewIfNeeded();await shot("atlas-cartografia-retrato");
 // The open handler paints immediately and once after layout. Capture the
 // settled canvas, not an intermediate CSS size; reset still requires exact pixels.
 // Initial view may legitimately focus the protagonist: compare reset with
 // an explicit full-sector baseline, not an unrelated focused camera.
 await page.locator("#atlasReset").tap();
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const baseline=await canvasHash(),bounds=await page.locator("#atlasCanvas").boundingBox(),cdp=await context.newCDPSession(page);
 const cx=bounds.x+bounds.width/2,cy=bounds.y+bounds.height/2,dispatch=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
 await dispatch("touchStart",[{x:cx-35,y:cy,id:1},{x:cx+35,y:cy,id:2}]);
 try{await dispatch("touchMove",[{x:cx-75,y:cy,id:1},{x:cx+75,y:cy,id:2}]);await page.waitForFunction(old=>document.getElementById("atlasCanvas").toDataURL()!==old,baseline,{timeout:10000});}finally{await dispatch("touchEnd",[]);}
 await shot("atlas-pinca-retrato");await page.locator("#atlasReset").tap();await page.waitForFunction(old=>document.getElementById("atlasCanvas").toDataURL()===old,baseline,{timeout:10000});
 await page.locator("#atlasCanvas").scrollIntoViewIfNeeded();const r=await page.locator("#atlasCanvas").boundingBox();
 await dispatch("touchStart",[{x:r.x+r.width*.5,y:r.y+r.height*.55,id:1}]);
 try{await dispatch("touchMove",[{x:r.x+r.width*.7,y:r.y+r.height*.65,id:1}]);await page.waitForFunction(old=>document.getElementById("atlasCanvas").toDataURL()!==old,baseline,{timeout:10000});}finally{await dispatch("touchEnd",[]);}
 await page.locator("#atlasReset").tap();await page.waitForFunction(old=>document.getElementById("atlasCanvas").toDataURL()===old,baseline,{timeout:10000});
 await cdp.detach();await page.locator("[data-atlas-page=atlasPlaces]").tap();
 const portal=page.locator("#atlasPlacesList button").filter({hasText:"Portal da Academia"});for(let n=0;n<20&&!await portal.isVisible();n++)await page.getByRole("navigation",{name:"Páginas dos locais"}).getByRole("button",{name:"Próxima página"}).tap();await portal.tap();assert.match(await page.locator("#atlasSelection").innerText(),/Portal da Academia.*sem viagem rápida/);
 assert.deepEqual(await pos(),before);
 await picker.selectOption("academic-floor-8");assert.equal(await page.locator('[data-map-sector="academic-floor-8"]').getAttribute("aria-pressed"),"true");await page.locator("[data-atlas-page=atlasLegendDetails]").tap();assert.match(await page.locator("#atlasLegend").innerText(),/selado/i);await page.locator("[data-atlas-page=plant]").tap();assert.equal(await page.locator("#atlasPlacesList li").count(),0);
 await picker.selectOption("academic-floor-2");assert.equal(await page.locator('[data-map-sector="academic-floor-2"]').getAttribute("aria-pressed"),"true");assert(await page.locator("#atlasPlacesList li").count()>0);
 await page.locator("[data-atlas-page=castleMasterOverview]").tap();assert.match(await page.locator("#castleMasterOverview").innerText(),/54 recintos acadêmicos/);assert.match(await page.locator("#castleMasterOverview").innerText(),/de 30 setores autorizados nesta etapa da história/);await shot("atlas-mestre-retrato");
 await page.locator("#closeCastleMap").tap();assert.deepEqual(await pos(),before);
 await page.setViewportSize({width:844,height:390});await page.waitForFunction(()=>innerWidth===844&&innerHeight===390);
 await page.locator("#miniMapPanel").tap();await picker.selectOption("hall");await page.locator("#atlasCanvas").scrollIntoViewIfNeeded();await shot("atlas-cartografia-paisagem");
 const rotate=page.locator("#atlasRotateMap"),oldTurn=await rotate.getAttribute("aria-pressed"),oldMap=await page.locator("#atlasCanvas").evaluate(e=>e.toDataURL());
 await rotate.tap();assert.notEqual(await rotate.getAttribute("aria-pressed"),oldTurn);await page.waitForFunction(old=>document.getElementById("atlasCanvas").toDataURL()!==old,oldMap);assert.deepEqual(await pos(),before);
 assert(await page.locator("#castleMap").evaluate(e=>e.scrollHeight<=e.clientHeight+2));await shot("atlas-cartografia-girado");
 await rotate.tap();assert.equal(await rotate.getAttribute("aria-pressed"),oldTurn);assert.deepEqual(await pos(),before);
 assert.equal(await page.locator("#atlasLegend").isVisible(),false);await page.locator("[data-atlas-page=atlasLegendDetails]").tap();assert(await page.locator("#atlasLegend").isVisible());await page.locator("[data-atlas-page=plant]").tap();
 await page.locator("#closeCastleMap").tap();assert.deepEqual(await pos(),before);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("ATLAS_CARTOGRAPHY_REAL_30_SECTORS_PINCH_DRAG_RESET_LABEL_LOCK_NO_TELEPORT_PASS");
}finally{await context.close();await browser.close();}
