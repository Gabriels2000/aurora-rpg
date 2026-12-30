// Rotation is actual viewport change, never stretching a captured image.
// Matrix aspect is compared with canvas CSS aspect (including low-res fallback).
import assert from "node:assert/strict";
import {mkdir,writeFile} from "node:fs/promises";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4203",out=process.env.AURORA_CAPTURE_DIR||"/tmp/aurora-aspect";
await mkdir(out,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:1}),p=await context.newPage();
const errors=[],external=[],samples=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,c=d.camera,e=c.getScene().getEngine(),b=e.getRenderingCanvas(),m=c.getProjectionMatrix().m;return {mode:d.getCameraModeStatus(),projection:c.mode,aspect:Math.abs(m[5]/m[0]),visible:b.clientWidth/b.clientHeight,render:[e.getRenderWidth(),e.getRenderHeight()],position:d.player.position.asArray(),frame:d.frameCount};});
async function verify(label,w,h){await p.setViewportSize({width:w,height:h});await p.waitForFunction(({w,h})=>{const c=window.__auroraDebug.camera,b=c.getScene().getEngine().getRenderingCanvas(),m=c.getProjectionMatrix().m;return b.clientWidth===w&&b.clientHeight===h&&Math.abs(Math.abs(m[5]/m[0])/(w/h)-1)<.035;},{w,h},{timeout:20000});const a=await read();samples.push({label,...a});assert(Math.abs(a.aspect/a.visible-1)<.035);return a;}
try{
 const story={version:1,questStep:0,registration:0,spellUnlocked:false,actionDay:1,actionBlockIndex:0,arrivalDayClosed:false};
 await p.addInitScript(story=>{localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:1.2,z:8}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,cutsceneCompleted:true,studentCoins:0,inventory:[]}));},story);
 await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room==="court"&&d.frameCount>5&&a?.metadataLoaded&&a?.protagonistLoaded&&!a.fatal;},null,{timeout:90000});await waitMovementReady(p);
 await verify("classic-portrait",390,844);await verify("classic-landscape",844,390);await verify("classic-desktop",1920,1080);await premiumCapture(p,"camera-classic-1920x1080");await verify("classic-portrait-return",390,844);
 await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="near",null,{timeout:20000});
 // Rotate during the real hybrid transition, then after it settles.
 await verify("near-transition-landscape",844,390);await p.waitForFunction(()=>!window.__auroraDebug.getCameraModeStatus().transition,null,{timeout:20000});await verify("near-portrait",390,844);await verify("near-desktop",1920,1080);await premiumCapture(p,"camera-near-1920x1080");
 await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==="classic",null,{timeout:20000});await verify("classic-return",844,390);
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("CAMERA_REAL_PORTRAIT_LANDSCAPE_NATIVE_ASPECT_BOTH_MODES_TRANSITION_NO_STRETCH_PASS",JSON.stringify(samples.map(({label,aspect,visible,projection})=>({label,aspect,visible,projection}))));
}finally{await writeFile(out+"/camera-aspect.json",JSON.stringify({samples,errors,external},null,2));await context.close();await browser.close();}
