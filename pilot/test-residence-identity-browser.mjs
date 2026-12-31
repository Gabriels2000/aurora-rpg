import assert from "node:assert/strict";
import {chromium} from "playwright";
import {mkdir,writeFile} from "node:fs/promises";
import {premiumCapture} from "./premium-capture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {residenceBlocked} from "./src/house-residence.js";
import {validatePortableJourney} from "./src/journey.js";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",out=process.env.AURORA_CAPTURE_DIR||"/tmp/residence-identity";
await mkdir(out,{recursive:true});process.env.AURORA_CAPTURE_DIR=out;process.env.AURORA_NATIVE_SHOTS="1";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const errors=[],external=[],records=[];
try{
 for(const house of ["Aurora","Brumafria","Raizalta"]){
 const room="residence-"+house.toLowerCase(),ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true}),p=await ctx.newPage();
 p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});
 const position={version:1,room,x:0,z:6},story={version:1,questStep:6,registration:5,selectedHouse:house,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,arrivalDayClosed:true,housingWing:"masculina"},wallet={version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]};assert(validatePortableJourney({format:"Aurora.1",records:[position,story,wallet,null,null]}));
 await p.addInitScript(({position,story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;for(const [k,v] of [["aurora-pilot-v1",position],["aurora-rpg-save-v1",story],["aurora-rpg-economy-v1",wallet]])localStorage.setItem(k,JSON.stringify(v));},{position,story,wallet});
 await p.goto(url,{waitUntil:"domcontentloaded"});await p.waitForFunction(room=>window.__auroraDebug?.room===room&&window.__auroraAssetStatus?.().metadataLoaded,room,{timeout:90000});await waitMovementReady(p);
 const read=()=>p.evaluate(()=>{const d=window.__auroraDebug,q=d.player.position,c=d.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {x:q.x,z:q.z,fx:f.x,fz:f.z,frame:d.frameCount,telemetry:d.telemetry(),sector:d.room,camera:d.getCameraModeStatus()};});
 async function walk(x,z){
  await waitMovementReady(p);const q=await read();for(let i=0;i<=100;i++)for(const [dx,dz] of [[0,0],[.16,0],[-.16,0],[0,.16],[0,-.16]])assert(!residenceBlocked(house,q.x+(x-q.x)*i/100+dx,q.z+(z-q.z)*i/100+dz,"masculina"));
  const cdp=await ctx.newCDPSession(p),box=await p.locator("#touch").boundingBox(),cx=box.x+box.width/2,cy=box.y+box.height/2,R=Math.min(box.width,box.height)*.38,send=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});let best=Infinity,stalled=0;
  await send("touchStart",[{x:cx,y:cy,id:1}]);try{for(let i=0;i<900;i++){
   const pos=await read(),dx=x-pos.x,dz=z-pos.z,n=Math.hypot(dx,dz);if(n<.15)return;
   if(n<best-.01){best=n;stalled=0;}else if(++stalled>80)throw Error("Walk blocked "+JSON.stringify({pos,x,z}));
   const fw=(dx*pos.fx+dz*pos.fz)/n,rt=(dx*pos.fz-dz*pos.fx)/n,amp=Math.min(.85,Math.max(.24,n*.74+.18));await send("touchMove",[{x:cx+rt*R*amp,y:cy-fw*R*amp,id:1}]);await p.waitForFunction(frame=>window.__auroraDebug.frameCount>frame,pos.frame,{timeout:15000,polling:30});
  }throw Error("Walk timeout");}finally{await send("touchEnd",[]);await cdp.detach();}
 }
 async function shots(label){
  const before=await read();assert(before.telemetry.activeLights<=3&&before.telemetry.drawCalls<=150&&before.telemetry.estimatedSceneResourceMiB<=105);records.push({house,label,...before});
  await p.setViewportSize({width:1920,height:1080});await premiumCapture(p,house+"-"+label+"-classic");
  await p.locator("#renderCanvas").focus();await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="near"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});await premiumCapture(p,house+"-"+label+"-third-person");
  await p.keyboard.press("c");await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="classic"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});await p.setViewportSize({width:844,height:390});await waitMovementReady(p);
 }
 assert(!await p.evaluate(()=>window.__auroraDebug.getResidenceProbe(7.6,5.75).blocked));assert(await p.evaluate(()=>window.__auroraDebug.getResidenceProbe(-7.6,5.75).blocked));
 await walk(0,3.2);await walk(3.2,3.2);await shots("communal-study-artefact");
 for(const [x,z] of [[0,3.2],[0,5.75],[9.55,5.75],[12.8,5.75],[12.8,3.15],[15.65,3.15],[15.65,.95]])await walk(x,z);
 assert((await read()).x>12.45);await shots("private-study-desk");
 await ctx.close();
 }
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);console.log("THREE_HOUSES_DISTINCT_REAL_TOUCH_COMMON_PRIVATE_NATIVE_SHOTS_PASS");
}finally{await writeFile(out+"/report.json",JSON.stringify({records,errors,external},null,2));await browser.close();}
