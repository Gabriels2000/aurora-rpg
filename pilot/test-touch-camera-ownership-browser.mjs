import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {premiumCapture} from "./premium-capture.mjs";
const out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-touch-camera",url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,executablePath:process.env.AURORA_CHROMIUM_PATH||"/tmp/chromium",args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),page=await ctx.newPage(),cdp=await ctx.newCDPSession(page);
const errors=[],external=[],samples=[];
page.on("pageerror",e=>errors.push(e.message));page.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const dispatch=(type,pts)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints:pts});
const read=()=>page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,b=c.getScene().getEngine().getRenderingCanvas(),m=c.getProjectionMatrix().m;return {mode:d.getCameraModeStatus(),position:d.player.position.asArray(),input:d.input,ownership:d.touchOwnership,active:d.activePointers,projection:c.mode,aspect:Math.abs(m[5]/m[0]),visible:b.clientWidth/b.clientHeight,frame:d.frameCount,telemetry:d.telemetry()};});
const dist=(a,b)=>Math.hypot(a.position[0]-b.position[0],a.position[2]-b.position[2]);
function gate(s){assert(s.telemetry.drawCalls<=150&&s.telemetry.activeLights<=3&&s.telemetry.estimatedSceneResourceMiB<=105);assert(Math.abs(s.aspect/s.visible-1)<.035);}
async function idle(){await dispatch("touchEnd",[]);await page.waitForFunction(()=>{const d=window.__auroraDebug;return Math.hypot(d.input.right,d.input.down)===0&&d.activePointers.length===0&&d.touchOwnership.canvasFingers===0;},null,{timeout:15000});}
async function selectPoint(){return page.evaluate(()=>{for(const y of [.40,.44,.50,.55,.60,.65,.35])for(const x of [.36,.42,.48,.54]){const p={x:Math.round(innerWidth*x),y:Math.round(innerHeight*y)};if([0,25,50,80].every(dx=>document.elementFromPoint(p.x+dx,p.y)?.id==="renderCanvas"))return p;}throw Error("No free canvas touch lane");});}
async function turnNear(){if(!await page.locator("#cameraNearMode").isVisible())await page.locator("#technicalHudToggle").tap();await page.locator("#cameraNearMode").tap();await page.waitForFunction(()=>{const d=window.__auroraDebug;return d.getCameraModeStatus().mode==="near"&&!d.getCameraModeStatus().transition&&d.camera.mode===0;},null,{timeout:30000});}
try{
 await page.addInitScript(()=>{localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:1.2,z:8}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:0,registration:0,spellUnlocked:false,actionDay:1,actionBlockIndex:0,arrivalDayClosed:false}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,cutsceneCompleted:true,studentCoins:0,inventory:[]}));});
 await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="court"&&d.frameCount>8&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},null,{timeout:90000});await waitMovementReady(page);
 let base=await read();assert.equal(base.mode.mode,"classic");gate(base);
 await page.locator("#technicalHudToggle").tap();await page.waitForFunction(()=>document.getElementById("technicalHud").open,null,{timeout:5000});const priorZoom=await page.locator("#cameraZoom").textContent();await page.locator("#cameraZoom").tap();assert.notEqual(await page.locator("#cameraZoom").textContent(),priorZoom);await page.keyboard.press("Escape");await page.locator("#renderCanvas").focus();await page.keyboard.press("Home");
 const point=await selectPoint();await dispatch("touchStart",[{...point,id:1}]);await dispatch("touchMove",[{x:point.x+35,y:point.y,id:1}]);await page.waitForFunction(p=>Math.hypot(window.__auroraDebug.player.position.x-p[0],window.__auroraDebug.player.position.z-p[2])>.12,base.position,{timeout:30000});let moved=await read();assert.equal(moved.ownership.owner,"canvas");await idle();samples.push({label:"classic-scene-drive",base,moved});
 await turnNear();const near=await read();assert.equal(near.mode.requestedRadius,4.1);gate(near);await premiumCapture(page,"near-default-portrait");
 for(const [w,h] of [[390,844],[844,390],[1280,800]]){
  await page.setViewportSize({width:w,height:h});await page.waitForFunction(({w,h})=>{const d=window.__auroraDebug,c=d.camera,m=c.getProjectionMatrix().m;return innerWidth===w&&innerHeight===h&&Math.abs(Math.abs(m[5]/m[0])/(w/h)-1)<.035;},{w,h},{timeout:20000});
  await waitMovementReady(page);const before=await read(),p=await selectPoint();assert.equal(before.mode.mode,"near");
  await dispatch("touchStart",[{...p,id:1}]);await dispatch("touchMove",[{x:p.x+50,y:p.y,id:1}]);
  await page.waitForFunction(alpha=>Math.abs(Math.atan2(Math.sin(window.__auroraDebug.camera.alpha-alpha),Math.cos(window.__auroraDebug.camera.alpha-alpha)))>.10,before.mode.alpha,{timeout:30000});
  const looked=await read();assert(dist(before,looked)<.025);assert.deepEqual(looked.input,{right:0,down:0});assert.equal(looked.ownership.owner,null);await idle();gate(looked);samples.push({label:"near-look-"+w,before,looked});
  const box=await page.locator("#touch").boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38;
  const s=await read();await dispatch("touchStart",[{x:cx,y:cy,id:1}]);await dispatch("touchMove",[{x:cx,y:cy-R*.65,id:1}]);
  await page.waitForFunction(()=>Math.abs(window.__auroraDebug.input.down)>.5,null,{timeout:10000});
  await page.waitForFunction(p=>Math.hypot(window.__auroraDebug.player.position.x-p[0],window.__auroraDebug.player.position.z-p[2])>.10,s.position,{timeout:30000});
  const walk=await read();assert.equal(walk.ownership.owner,"stick");const look=await selectPoint();
  await dispatch("touchStart",[{x:cx,y:cy-R*.65,id:1},{...look,id:2}]);await dispatch("touchMove",[{x:cx,y:cy-R*.65,id:1},{x:look.x+45,y:look.y,id:2}]);await page.waitForFunction(alpha=>Math.abs(Math.atan2(Math.sin(window.__auroraDebug.camera.alpha-alpha),Math.cos(window.__auroraDebug.camera.alpha-alpha)))>.08,walk.mode.alpha,{timeout:30000});
  const multi=await read();assert.equal(multi.ownership.owner,"stick");assert(Math.abs(multi.input.down)>.5);await idle();gate(multi);samples.push({label:"stick-plus-look-"+w,s,walk,multi});
  const q=await selectPoint(),pre=await read();
  await dispatch("touchStart",[{...q,id:1},{x:q.x+30,y:q.y,id:2}]);await dispatch("touchMove",[{...q,id:1},{x:q.x+65,y:q.y,id:2}]);await page.waitForFunction(z=>Math.abs(window.__auroraDebug.getCameraModeStatus().zoom-z)>.08,pre.mode.zoom,{timeout:30000});
  const pinch=await read();assert(dist(pre,pinch)<.025);assert.equal(pinch.ownership.owner,null);assert.deepEqual(pinch.input,{right:0,down:0});gate(pinch);await idle();samples.push({label:"near-pinch-"+w,pre,pinch});
  // Reset zoom and camera direction via visible controls.
  await page.locator("#renderCanvas").focus();await page.keyboard.press("r");await page.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().zoom===1,null,{timeout:10000});
  await page.screenshot({path:out+"/near-"+w+"x"+h+".png"});
 }
 if(!await page.locator("#cameraNearMode").isVisible())await page.locator("#technicalHudToggle").tap();await page.locator("#cameraNearMode").tap();await page.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="classic",null,{timeout:30000});const final=await read();assert.equal(final.projection,base.projection);gate(final);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("MOBILE_REAL_CDP_CLASSIC_DRIVE_NEAR_LOOK_EXCLUSIVE_STICK_PINCH_3_VIEWPORTS_NO_DISTORTION_PASS",samples.map(s=>s.label));
}catch(e){try{samples.push({failure:String(e),state:await read()});await page.screenshot({path:out+"/failure.png"});}catch{}throw e;}finally{await writeFile(out+"/metrics.json",JSON.stringify({samples,errors,external},null,2));await ctx.close();await browser.close();}
