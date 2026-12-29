import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chromium} from "playwright";
const url=process.env.AURORA_PREVIEW_URL||"http://127.0.0.1:4173",exe=process.env.AURORA_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(exe?{executablePath:exe}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--disable-background-timer-throttling","--disable-renderer-backgrounding","--disable-backgrounding-occluded-windows"]});
const c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
const p=await c.newPage(),errors=[],lossLogs=[];let contextLosing=false,offline=false;
p.on("pageerror",e=>(contextLosing?lossLogs:errors).push("pageerror "+e.message));
p.on("console",m=>{if(m.type()==="error")(contextLosing?lossLogs:errors).push("console "+m.text());});
p.on("requestfailed",r=>{if(!offline&&!contextLosing)errors.push("request "+r.url()+" "+r.failure()?.errorText);});
const story={version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:2,actionBlockIndex:0,actionMinute:7,arrivalDayClosed:true};
const wallet={version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"field_notebook",name:"Caderno de campo",quantity:1}]};
async function ready(){await p.waitForFunction(()=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.protagonistLoaded&&a.courtyardLoaded&&a.metadataLoaded&&!a.fatal&&d?.room==="court"&&!d.paused&&d.frameCount>5;},undefined,{timeout:90000,polling:100});}
const snap=()=>p.evaluate(()=>{const d=window.__auroraDebug;return {x:d.player.position.x,z:d.player.position.z,frame:d.frameCount,input:d.input,story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")),position:JSON.parse(localStorage.getItem("aurora-pilot-v1")),status:document.getElementById("status").textContent,fatal:window.__auroraAssetStatus().fatal};});
const diag=()=>p.evaluate(()=>{const d=window.__auroraDebug;return {frame:d.frameCount,paused:d.paused,dialogOpen:d.dialogOpen,modal:[...document.querySelectorAll("dialog[open]")].map(x=>x.id),keys:[...d.keys],input:d.input,position:d.player.position.asArray(),lastMovement:d.lastMovement,frameDebug:d.lastFrame,camera:d.cameraFollowStatus(),renderError:window.__auroraRenderError,visibility:document.visibilityState,status:document.getElementById("status").textContent};});
async function move(direction,cdp){
 const d=await snap(),r=await p.locator("#touch").boundingBox(),x=r.x+r.width/2,y=r.y+r.height/2,dy=(direction==="up"?-1:1)*r.width*.34;
 const dispatch=(type,touchPoints)=>cdp.send("Input.dispatchTouchEvent",{type,touchPoints});
 await dispatch("touchStart",[{x,y,id:1}]);
 try{
   await dispatch("touchMove",[{x,y:y+dy,id:1}]);
   await p.waitForFunction(({z,direction})=>direction==="up"?window.__auroraDebug.player.position.z<z-.3:window.__auroraDebug.player.position.z>z+.3,{z:d.z,direction},{timeout:40000,polling:100});
 }catch(e){console.log("MOVEMENT_DIAGNOSTIC",JSON.stringify(await diag()));throw e;}
 finally{await dispatch("touchEnd",[]);}
 await p.waitForFunction(()=>window.__auroraDebug.input.down===0&&window.__auroraDebug.input.right===0,undefined,{timeout:10000,polling:100});
}
async function saved(){await p.waitForFunction(()=>{const d=window.__auroraDebug,s=JSON.parse(localStorage.getItem("aurora-pilot-v1"));return s&&Math.hypot(s.x-d.player.position.x,s.z-d.player.position.z)<.02;},undefined,{timeout:12000,polling:100});}
try{
 await p.addInitScript(({story,wallet})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:0,z:10}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify(wallet));},{story,wallet});
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 const cdp=await c.newCDPSession(p);await move("up",cdp);await saved();console.log("TOUCH_ONLINE_MOVEMENT_CONTROL_PASS");
 offline=true;await c.setOffline(true);assert(offline);
 await move("down",cdp);await saved();const disconnected=await snap();
 await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download",{timeout:30000}),p.locator("#exportSave").tap()]);const data=JSON.parse(readFileSync(await download.path(),"utf8"));
 assert(Math.hypot(data.records[0].x-disconnected.x,data.records[0].z-disconnected.z)<.12);
 assert.equal(data.records[1].registration,5);assert.equal(data.records[1].selectedHouse,"Aurora");
 await p.locator("#journey form button").tap();await c.setOffline(false);offline=false;
 await p.reload({waitUntil:"domcontentloaded"});await ready();const after=await snap();assert(Math.hypot(after.x-disconnected.x,after.z-disconnected.z)<.12);
 console.log("REAL_TOUCH_TEMPORARY_OFFLINE_MOVEMENT_AUTOSAVE_EXPORT_RECONNECT_PASS");
 const ext=await p.evaluate(()=>{const engine=window.__auroraDebug.scene.getEngine();window.__qaContextLoss=engine._gl?.getExtension("WEBGL_lose_context");return !!window.__qaContextLoss;});
 if(!ext){console.log("WEBGL_LOSS_EXTENSION_UNAVAILABLE_NOT_MEASURED");assert.deepEqual(errors,[]);}
 else{
   contextLosing=true;
   await saved();const before=await snap();
   await p.evaluate(()=>window.__qaContextLoss.loseContext());
   await p.waitForFunction(()=>document.getElementById("status").textContent.includes("Conexão gráfica interrompida"),undefined,{timeout:30000,polling:100});
   const lost=await snap();assert(Math.hypot(lost.position.x-before.x,lost.position.z-before.z)<.12);
   assert.equal(lost.input.right,0);assert.equal(lost.input.down,0);
   await p.evaluate(()=>window.__qaContextLoss.restoreContext());
   try{await p.waitForFunction(()=>document.getElementById("status").textContent.includes("Contexto gráfico restaurado"),undefined,{timeout:45000,polling:100});
    await p.waitForFunction(frame=>window.__auroraDebug.frameCount>frame+4,before.frame,{timeout:45000,polling:100});
   }catch(e){console.log("CONTEXT_RESTORE_DIAGNOSTIC",JSON.stringify(await diag()),JSON.stringify(lossLogs));throw e;}
   contextLosing=false;const restored=await snap();assert(!restored.fatal);assert(Math.hypot(restored.x-before.x,restored.z-before.z)<.12);
   await move("up",cdp);await saved();
   assert.deepEqual(errors,[]);console.log("REAL_WEBGL_CONTEXT_LOSS_RESTORED_TOUCH_PROGRESS_PASS",JSON.stringify(lossLogs));
 }
 await cdp.detach();
}finally{await browser.close();}
