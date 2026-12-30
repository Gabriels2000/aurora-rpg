// Genuine Chromium viewport/gesture regression test for projection-only zoom.
// The full existing smoke still gates rotation cycle, facing, WebKit, collision and safe-area.
import assert from "node:assert/strict";
import {chromium} from "playwright";
import {waitMovementReady} from "./movement-ready.mjs";
import {castleMagicFixture} from "./castle-magic-fixture.mjs";
import {cameraHalfHeight,CAMERA_ZOOM_MIN,CAMERA_ZOOM_MAX} from "./src/camera-controls.js";
const url=process.env.CAMERA_TEST_URL||"http://127.0.0.1:4205";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-background-timer-throttling","--disable-renderer-backgrounding","--disable-backgrounding-occluded-windows"]});
const errors=[];
function record(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});page.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});page.on("request",r=>{if(new URL(r.url()).origin!==new URL(url).origin)errors.push("External "+r.url());});}
async function ready(page,room){await page.waitForFunction(r=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===r&&d.frameCount>5&&!d.paused&&(r==="court"||d.getSectorStatus().loaded);},room,{timeout:90000,polling:100});}
const state=page=>page.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,f=d.cameraFollowStatus();return {zoom:f.zoom,alpha:c.alpha,beta:c.beta,radius:c.radius,top:c.orthoTop,right:c.orthoRight,left:c.orthoLeft,bottom:c.orthoBottom,target:f.target,position:f.player,lag:f.lag,quality:d.telemetry().qualityPreset,frame:d.frameCount};});
const near=(a,b,tol=.03)=>assert(Math.abs(a-b)<=tol,`not near: ${a} vs ${b}`);
function projection(s,interior){near(s.top,cameraHalfHeight(s.right/s.top,interior,s.zoom));near(s.right,-s.left);near(s.top,-s.bottom);}
function unchanged(a,b){near(a.alpha,b.alpha,1e-8);near(a.beta,b.beta,1e-8);near(a.radius,b.radius,1e-8);near(a.position.x,b.position.x,.01);near(a.position.z,b.position.z,.01);assert.equal(a.quality,b.quality);}
async function waitZoom(page,scale,tol=.02){await page.waitForFunction(({scale,tol})=>Math.abs(window.__auroraDebug.cameraFollowStatus().zoom-scale)<tol,{scale,tol},{timeout:15000,polling:100});}
async function layout(page,width,height){
 const options=page.locator("#technicalHudToggle");
 const compact=await options.isVisible();
 if(compact){
  assert.equal(await page.locator("#cameraZoom").isVisible(),false);
  const t=await options.boundingBox();assert(t&&t.width>=44&&t.height>=44&&t.x>=0&&t.y>=0&&t.x+t.width<=width);
  await options.tap();
 }
 const boxes=await page.evaluate(()=>Object.fromEntries(Object.entries({zoom:"#cameraZoom",rotate:"#cameraRotate",graphics:"#hud>div:nth-child(2) label.chip",fps:"#fps",story:"#storyPanel",map:"#miniMapPanel",joystick:"#touch"}).map(([k,sel])=>{const r=document.querySelector(sel).getBoundingClientRect(),c=getComputedStyle(document.querySelector(sel));return[k,{l:r.left,r:r.right,t:r.top,b:r.bottom,visible:c.display!=="none"&&c.visibility!=="hidden"&&r.width>0&&r.height>0}];})));
 const o=(a,b)=>a.visible&&b.visible&&a.l<b.r&&a.r>b.l&&a.t<b.b&&a.b>b.t;
 for(const key of ["zoom","rotate","graphics"]){const b=boxes[key];assert(b.visible&&b.l>=0&&b.r<=width&&b.t>=0&&b.b<=height,`HUD clipped ${key} ${JSON.stringify(boxes)}`);}
 for(const key of (compact?["rotate","graphics","fps","joystick"]:["rotate","graphics","fps","story","map","joystick"]))assert(!o(boxes.zoom,boxes[key]),`Zoom overlaps ${key}: ${JSON.stringify(boxes)}`);
 assert(boxes.zoom.r-boxes.zoom.l>=44&&boxes.zoom.b-boxes.zoom.t>=36,"Zoom touch target too small");
 if(compact){assert(boxes.zoom.b-boxes.zoom.t>=44);const fps=page.locator("#fps");await fps.scrollIntoViewIfNeeded();const r=await fps.boundingBox();assert(r&&r.x>=0&&r.y>=0&&r.x+r.width<=width+1&&r.y+r.height<=height+1,"FPS diagnostics clipped after scroll");await options.tap();}
 return boxes.zoom;
}
async function setOptions(page,open){const d=page.locator("#technicalHud");if(await d.evaluate(e=>e.open)!==open)await page.locator("#technicalHudToggle").click();}
async function rotate(page){await setOptions(page,true);const a=await state(page);await page.locator("#cameraRotate").click();await setOptions(page,false);const b=await state(page);near(Math.atan2(Math.sin(b.alpha-a.alpha-Math.PI/2),Math.cos(b.alpha-a.alpha-Math.PI/2)),0,.01);near(b.zoom,a.zoom,1e-8);near(b.position.x,a.position.x,.01);near(b.position.z,a.position.z,.01);await page.waitForFunction(old=>window.__auroraDebug.frameCount>old+2,b.frame,{timeout:15000,polling:100});await waitMovementReady(page);return b;}
async function basis(page){return page.evaluate(()=>{const d=window.__auroraDebug;const f=d.camera.target.subtract(d.camera.position);f.y=0;f.normalize();return {x:f.x,z:f.z,px:d.player.position.x,pz:d.player.position.z};});}
async function waitWalk(page,direction){await page.waitForFunction(({x,z,px,pz})=>{const d=window.__auroraDebug;return (d.player.position.x-px)*x+(d.player.position.z-pz)*z>.25;},direction,{timeout:20000,polling:70});}
function seedHall(){if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-39}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:1,actionBlockIndex:2}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));}
try {
 const desktop=await browser.newPage({viewport:{width:1280,height:720}});record(desktop);await desktop.goto(url,{waitUntil:"domcontentloaded"});await ready(desktop,"court");
 const initial=await state(desktop);near(initial.zoom,1);projection(initial,false);
 await desktop.mouse.move(640,360);await desktop.mouse.wheel(0,-180);await desktop.waitForFunction(()=>window.__auroraDebug.cameraFollowStatus().zoom>1.2);
 const wheeled=await state(desktop);assert(wheeled.top<initial.top);projection(wheeled,false);unchanged(initial,wheeled);
 await desktop.keyboard.press("-");await waitZoom(desktop,wheeled.zoom/1.12);await desktop.keyboard.press("0");await waitZoom(desktop,1);assert.notEqual(await desktop.locator("#storyDialog").evaluate(e=>e.style.display),"block","Reset key must not also open an unlearned spell dialogue");
 await setOptions(desktop,true);await desktop.locator("#cameraZoom").click();await waitZoom(desktop,1.25);await desktop.locator("#cameraZoom").click();await waitZoom(desktop,.8);await desktop.locator("#cameraZoom").click();await waitZoom(desktop,1);await setOptions(desktop,false);
 // Native keyboard activation of the same disclosure must remain available.
 const beforeSummary=await state(desktop),questBefore=await desktop.evaluate(()=>window.__auroraDebug.getQuestStep());
 await desktop.locator("#technicalHudToggle").focus();await desktop.keyboard.press("Enter");assert.equal(await desktop.locator("#technicalHud").evaluate(e=>e.open),true);
 await desktop.keyboard.press("Space");assert.equal(await desktop.locator("#technicalHud").evaluate(e=>e.open),false);await waitZoom(desktop,1);unchanged(beforeSummary,await state(desktop));assert.equal(await desktop.evaluate(()=>window.__auroraDebug.getQuestStep()),questBefore);assert.notEqual(await desktop.locator("#storyDialog").evaluate(e=>e.style.display),"block");
 const beforeRotate=await state(desktop);for(let i=0;i<4;i++)await rotate(desktop);near((await state(desktop)).alpha,beforeRotate.alpha,.01);
 await setOptions(desktop,true);await desktop.locator("#cameraZoom").click();await waitZoom(desktop,1.25);await setOptions(desktop,false);await rotate(desktop);const forward=await basis(desktop);
 await waitMovementReady(desktop);await desktop.keyboard.down("w");try{await waitWalk(desktop,forward);}finally{await desktop.keyboard.up("w");}
 assert((await state(desktop)).lag<1.5,"desktop follow lost");
 console.log("CAMERA_DESKTOP_WHEEL_KEYS_BUTTON_ROTATION_WASD_PASS",JSON.stringify({before:initial.zoom,wheel:wheeled.zoom,walked:await state(desktop)}));await desktop.close();
 const context=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
 const mobile=await context.newPage();record(mobile);await mobile.addInitScript(seedHall);await mobile.goto(url,{waitUntil:"domcontentloaded"});await ready(mobile,"hall");
 const initialHall=await state(mobile);projection(initialHall,true);near(initialHall.zoom,1);await layout(mobile,390,844);
 const cdp=await context.newCDPSession(mobile);const dispatch=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
 await mobile.waitForFunction(()=>[90,285].every(x=>document.elementFromPoint(x,400)?.id==="renderCanvas"));
 await dispatch("touchStart",[{x:100,y:400,id:1},{x:280,y:400,id:2}]);
 try{await dispatch("touchMove",[{x:55,y:400,id:1},{x:325,y:400,id:2}]);await waitZoom(mobile,CAMERA_ZOOM_MAX);assert.equal(await mobile.evaluate(()=>window.__auroraDebug.input.down),0);assert.equal(await mobile.evaluate(()=>window.__auroraDebug.input.right),0);
 const spread=await state(mobile);unchanged(initialHall,spread);projection(spread,true);
 await dispatch("touchMove",[{x:145,y:400,id:1},{x:235,y:400,id:2}]);await waitZoom(mobile,CAMERA_ZOOM_MIN);
 }finally{await dispatch("touchEnd",[]);}
 await mobile.locator("#technicalHudToggle").tap();await mobile.locator("#cameraZoom").tap();await waitZoom(mobile,1);await mobile.locator("#cameraZoom").tap();await waitZoom(mobile,1.25);await mobile.locator("#technicalHudToggle").tap();
 await rotate(mobile);const beforeStick=await state(mobile),dir=await basis(mobile);
 const r=await mobile.locator("#touch").boundingBox(),sx=r.x+r.width/2,sy=r.y+r.height/2;
 await waitMovementReady(mobile);await dispatch("touchStart",[{x:sx,y:sy,id:1}]);
 try{await dispatch("touchStart",[{x:sx,y:sy,id:1},{x:220,y:400,id:2}]);await dispatch("touchMove",[{x:sx,y:sy-r.width*.31,id:1},{x:255,y:400,id:2}]);await waitWalk(mobile,dir);near((await state(mobile)).zoom,beforeStick.zoom,.001);
 }finally{await dispatch("touchEnd",[]);}
 await mobile.waitForFunction(()=>window.__auroraDebug.input.down===0&&window.__auroraDebug.input.right===0);
 await cdp.detach();
 await mobile.setViewportSize({width:844,height:390});await mobile.waitForFunction(()=>innerWidth===844&&innerHeight===390&&Math.abs(window.__auroraDebug.camera.orthoRight/window.__auroraDebug.camera.orthoTop-844/390)<.08);const landscape=await state(mobile);near(landscape.zoom,1.25);projection(landscape,true);await layout(mobile,844,390);
 await mobile.setViewportSize({width:320,height:640});await mobile.waitForFunction(()=>innerWidth===320&&innerHeight===640&&Math.abs(window.__auroraDebug.camera.orthoRight/window.__auroraDebug.camera.orthoTop-.5)<.08);await layout(mobile,320,640);
 assert.equal(await mobile.evaluate(()=>window.__auroraDebug.getHallProbe(0,-39).blocked),false);
 assert((await state(mobile)).lag<1.5,"mobile follow lost");
 console.log("CAMERA_MOBILE_HALL_PINCH_CAPS_ROTATION_JOYSTICK_RESIZE_PASS",JSON.stringify({zoom:landscape.zoom,portrait320:"PASS",landscape:"PASS",room:await mobile.evaluate(()=>window.__auroraDebug.room)}));await context.close();
 // A valid engine-created checkpoint has the tenth spell legitimately mastered.
 // Its 0 shortcut must cast on an authorized real target, not zoom; Home resets.
 const mastered=await browser.newPage({viewport:{width:1280,height:720}});record(mastered);
 const fixture=castleMagicFixture({version:1,room:"hall",x:44.75,z:-37.1});
 await mastered.addInitScript(({position,story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify(position));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},fixture);
 await mastered.goto(url,{waitUntil:"domcontentloaded"});await ready(mastered,"hall");await waitMovementReady(mastered);
 await mastered.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="castle-refectio-reading-disc",null,{timeout:15000});assert.equal(await mastered.evaluate(()=>window.__auroraDebug.getCastleMagicStatus().record),null);
 await mastered.keyboard.press("+");await waitZoom(mastered,1.12);await mastered.keyboard.press("0");
 await mastered.waitForFunction(()=>window.__auroraDebug.getCastleMagicStatus().record?.completed.includes("castle-refectio-reading-disc"),null,{timeout:15000});await waitZoom(mastered,1.12);
 await mastered.locator("#dialogClose").click();await waitMovementReady(mastered);await mastered.keyboard.press("Home");await waitZoom(mastered,1);
 console.log("CAMERA_LEARNED_ZERO_REFECTIO_REAL_CAST_HOME_ZOOM_RESET_PASS");await mastered.close();
 assert.deepEqual(errors,[]);
}finally{await browser.close();}
