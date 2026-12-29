// Usability hotfix: non-modal consultation and genuine input, preserving modal locks.
import assert from "node:assert/strict";
import {chromium,webkit} from "playwright";
const engine=process.env.AURORA_ENGINE==="webkit"?webkit:chromium;
const browser=await engine.launch({headless:true,...(engine===chromium?{args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"],...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{})}:{})});
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173";
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
const page=await context.newPage(),errors=[];
page.on("pageerror",e=>errors.push(e.message));
page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});
page.on("request",r=>{if(new URL(r.url()).origin!==new URL(url).origin)errors.push("external "+r.url());});
const pos=()=>page.evaluate(()=>window.__auroraDebug.player.position.asArray());
async function moved(start){await page.waitForFunction(start=>{const p=window.__auroraDebug.player.position;return Math.hypot(p.x-start[0],p.z-start[2])>.65},start,{timeout:20000,polling:100});}
async function released(){await page.waitForFunction(()=>window.__auroraDebug.input.right===0&&window.__auroraDebug.input.down===0,null,{timeout:10000});}
async function key(dir){const a=await pos();await page.keyboard.down(dir);try{await moved(a);}finally{await page.keyboard.up(dir);}await released();return {before:a,after:await pos()};}
try{
 await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.metadataLoaded&&a?.protagonistLoaded&&d?.frameCount>5&&document.getElementById("todayDay")?.textContent.includes("Dia 1")},null,{timeout:90000});
 await page.locator("#todayToggle").tap();assert(await page.locator("#todayPanel").isVisible());assert(await page.locator("#touch").isVisible());
 const keyboard=await key("ArrowRight");
 if(engine===chromium){
  const cdp=await context.newCDPSession(page),stick=await page.locator("#touch").boundingBox(),cx=stick.x+stick.width/2,cy=stick.y+stick.height/2;
  const send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
  const a=await pos();await send("touchStart",[{x:cx,y:cy,id:1}]);
  try{await send("touchMove",[{x:cx-stick.width*.33,y:cy,id:1}]);await moved(a);}finally{await send("touchEnd",[]);}
  await released();await cdp.detach();
 }
 await page.setViewportSize({width:844,height:390});assert(await page.locator("#todayPanel").isVisible());assert(await page.locator("#touch").isVisible());
 const landscape=await key("ArrowLeft");
 assert(await page.locator("#todayPanel").isVisible());
 await page.locator("#todayClose").tap();assert(!await page.locator("#todayPanel").isVisible());
 if(await page.locator("#storyPanel").evaluate(el=>el.classList.contains("is-collapsed")))await page.locator("#storyToggle").tap();
 assert(await page.evaluate(()=>document.body.classList.contains("story-journal-open")));
 const journal=await key("ArrowRight");
 assert(await page.evaluate(()=>document.body.classList.contains("story-journal-open")));
 if(engine===chromium){
  const cdp=await context.newCDPSession(page),stick=await page.locator("#touch").boundingBox(),cx=stick.x+stick.width/2,cy=stick.y+stick.height/2;
  const send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
  const a=await pos();await send("touchStart",[{x:cx,y:cy,id:1}]);
  try{await send("touchMove",[{x:cx-stick.width*.33,y:cy,id:1}]);await moved(a);}finally{await send("touchEnd",[]);}
  await released();await cdp.detach();
 }
 await page.locator("#storyToggle").tap();
 await page.locator("#journeyButton").tap();await page.locator("#journey[open]").waitFor();const before=await pos();
 await page.keyboard.down("ArrowRight");await page.waitForTimeout(1800);await page.keyboard.up("ArrowRight");assert.deepEqual(await pos(),before,"save modal must prevent movement");await page.locator("#journey form button").tap();
 await released();assert.deepEqual(errors,[]);
 console.log("NONMODAL_AGENDA_KEYBOARD_TOUCH_ROTATION_MODAL_LOCK_PASS",JSON.stringify({engine:engine===chromium?"Chromium":"WebKit",keyboard,landscape,journal}));
}finally{await browser.close();}
