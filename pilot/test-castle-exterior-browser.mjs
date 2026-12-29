import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM?{executablePath:process.env.AURORA_CHROMIUM}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[];
function watch(p){p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text())});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url())})}
async function ready(p,room){await p.waitForFunction(room=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&a?.metadataLoaded&&!a.fatal&&d?.room===room&&d.frameCount>5&&!d.paused&&!document.querySelector("#sceneTransition.is-active")},room,{timeout:90000,polling:100})}
const info=p=>p.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,s=c.getScene();return {room:d.room,position:d.player.position.asArray(),alpha:c.alpha,beta:c.beta,top:c.orthoTop,right:c.orthoRight,target:c.target.asArray(),zoom:d.cameraFollowStatus().zoom,paused:d.paused,assets:window.__auroraAssetStatus(),telemetry:d.telemetry(),exterior:s.meshes.filter(m=>m.name.startsWith("Aurora Exterior |")).map(m=>({name:m.name,enabled:m.isEnabled(),visible:m.isVisible,metadata:m.metadata,tri:m.getTotalIndices()/3,pickable:m.isPickable,collision:m.checkCollisions}))}});
async function screenshot(p,id){if(process.env.AURORA_CAPTURE_DIR)await p.screenshot({path:process.env.AURORA_CAPTURE_DIR+"/"+id+".png"})}
async function moveFixture(p,x,z){await p.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,2.25,z)}, {x,z});}
async function rotate(p){await p.locator("#technicalHudToggle").click();await p.locator("#cameraRotate").click();await p.locator("#technicalHudToggle").click();await p.waitForFunction(()=>!document.querySelector("#sceneTransition.is-active"))}
async function panorama(p,mobile=false){const before=await info(p);await p.locator("#miniMapPanel")[mobile?"tap":"click"]();await p.locator("#castleVistaButton")[mobile?"tap":"click"]();await p.waitForFunction(()=>document.body.classList.contains("castle-panorama")&&window.__auroraDebug.paused);const view=await info(p);assert(view.top>before.top*2);assert.deepEqual(view.position,before.position);assert.equal(view.zoom,before.zoom);assert(view.exterior.some(m=>m.enabled&&m.visible));return before}
async function exitPanorama(p,before,mobile=false){await p.locator("#castleVistaExit")[mobile?"tap":"click"]();await p.waitForFunction(()=>!document.body.classList.contains("castle-panorama")&&!window.__auroraDebug.paused);const after=await info(p);assert.deepEqual(after.position,before.position);assert(Math.abs(after.alpha-before.alpha)<1e-8&&Math.abs(after.beta-before.beta)<1e-8);assert.equal(after.zoom,before.zoom);return after;}
function seed(room,x,z){return {room,x,z}}
try{
 const p=await browser.newPage({viewport:{width:1280,height:720}});watch(p);await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,"court");
 let s=await info(p);const court=s.exterior.filter(m=>m.metadata.sector==="court");assert.equal(court.length,2);
 assert(s.assets.courtyardTriangles<=60000&&s.assets.courtyardDrawCalls<=25);
 assert(court.every(m=>m.enabled&&m.visible&&!m.pickable&&!m.collision&&m.metadata.levels===8&&m.metadata.scenicOnly&&m.metadata.bounds.maxZ<-12.2));
 assert(s.telemetry.activeLights<=3&&s.telemetry.drawCalls<=150&&s.telemetry.estimatedSceneResourceMiB<=105);
 await moveFixture(p,0,-9.3);await rotate(p);await rotate(p);
 await p.waitForFunction(()=>window.__auroraDebug.scene.meshes.filter(m=>m.name.startsWith("Aurora Exterior |")&&m.metadata?.sector==="court").every(m=>!m.isVisible));
 await screenshot(p,"lote7-reverse-sightline");
 await rotate(p);await rotate(p);
 await p.waitForFunction(()=>window.__auroraDebug.scene.meshes.filter(m=>m.name.startsWith("Aurora Exterior |")&&m.metadata?.sector==="court").every(m=>m.isVisible));
 const prior=await panorama(p);await screenshot(p,"lote7-panorama-desktop");
 await p.keyboard.down("w");await p.waitForTimeout(700);await p.keyboard.up("w");assert.deepEqual((await info(p)).position,prior.position);
 const restored=await exitPanorama(p,prior);assert(Math.abs(restored.top-prior.top)<.03);
 await moveFixture(p,0,8.5);const start=await info(p);await p.keyboard.down("w");try{await p.waitForFunction(z=>window.__auroraDebug.player.position.z<z-.25,start.position[2],{timeout:15000})}finally{await p.keyboard.up("w")}
 console.log("LOTE7_COURT_STATIC_GATES_REVERSE_CULL_PANORAMA_EXIT_MOVEMENT_PASS",JSON.stringify({budget:s.assets,bounds:court[0].metadata.bounds,triangles:court.reduce((n,m)=>n+m.tri,0)}));await p.close();
 const mobileCtx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});const m=await mobileCtx.newPage();watch(m);await m.goto(url,{waitUntil:"domcontentloaded"});await ready(m,"court");
 const before=await panorama(m,true);await screenshot(m,"lote7-panorama-portrait");let r=await m.locator("#castleVistaExit").boundingBox();assert(r.y>=0&&r.y+r.height<=844&&r.height>=44);
 await m.setViewportSize({width:844,height:390});await m.waitForFunction(()=>Math.abs(window.__auroraDebug.camera.orthoRight/window.__auroraDebug.camera.orthoTop-844/390)<.08);
 await screenshot(m,"lote7-panorama-landscape");r=await m.locator("#castleVistaExit").boundingBox();const title=await m.locator("#castleVistaCaption").boundingBox();assert(r.y>=0&&r.y+r.height<=390&&r.x>=844/2&&r.x+r.width<=844);assert(title.x>=0&&title.x+title.width<844/2&&title.y>=0);
 await exitPanorama(m,before,true);const startMobile=await info(m);
 const cdp=await mobileCtx.newCDPSession(m),stick=await m.locator("#touch").boundingBox(),cx=stick.x+stick.width/2,cy=stick.y+stick.height/2;
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[{x:cx,y:cy,id:1}]});
 try{await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:cx,y:cy-36,id:1}]});await m.waitForFunction(z=>Math.abs(window.__auroraDebug.player.position.z-z)>.15,startMobile.position[2],{timeout:15000});}
 finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]})}
 await mobileCtx.close();console.log("LOTE7_TOUCH_PANORAMA_ROTATION_RETURN_JOYSTICK_PASS");
 const g=await browser.newPage({viewport:{width:1280,height:720}});watch(g);await g.addInitScript(()=>{
  localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"garden",x:0,z:5.25}));
  localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));
  localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));
 });await g.goto(url,{waitUntil:"domcontentloaded"});await ready(g,"garden");
 s=await info(g);const lod=s.exterior.filter(m=>m.metadata.sector==="garden");assert.equal(lod.length,2);assert(lod.every(m=>m.enabled&&!m.pickable&&!m.collision&&m.metadata.lod==="distant"&&m.metadata.bounds.maxZ<-29));assert(s.exterior.filter(m=>m.metadata.sector==="court").every(m=>!m.enabled));assert(lod.reduce((n,m)=>n+m.tri,0)<court.reduce((n,m)=>n+m.tri,0)*.75);
 const gBefore=await panorama(g);await screenshot(g,"lote7-garden-panorama");await exitPanorama(g,gBefore);
 await moveFixture(g,0,6.2);await g.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="garden-return");await g.keyboard.press("e");await ready(g,"court");
 s=await info(g);assert(!s.exterior.some(m=>m.metadata.sector==="garden"));assert(s.exterior.filter(m=>m.metadata.sector==="court").every(m=>m.enabled));
 console.log("LOTE7_GARDEN_DISTANT_LOD_DISPOSE_RETURN_PASS",JSON.stringify({triangles:lod.reduce((n,m)=>n+m.tri,0),bounds:lod[0].metadata.bounds}));await g.close();
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
}finally{await browser.close()}
