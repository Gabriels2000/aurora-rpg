import assert from "node:assert/strict";import {readFile} from "node:fs/promises";import {chromium} from "playwright";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/",executablePath=process.env.AURORA_CHROMIUM_PATH;
const browser=await chromium.launch({headless:true,...(executablePath?{executablePath}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const mobile={viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true},errors=[];
const ready=async p=>p.waitForFunction(()=>window.__auroraDebug?.room==="hall"&&window.__auroraAssetStatus?.().metadataLoaded&&window.__auroraDebug.frameCount>6&&!window.__auroraDebug.paused&&document.getElementById("todayPanel").hidden&&!document.querySelector("dialog[open]"),null,{timeout:90000});
async function walk(p,cdp,sign,limit,axis="x"){
 await ready(p);const b=await p.locator("#touch").boundingBox(),c={x:b.x+b.width/2,y:b.y+b.height/2,id:1};
 const v=await p.evaluate(({sign,axis})=>{const camera=window.__auroraDebug.camera,f=camera.target.subtract(camera.position);f.y=0;f.normalize();const dx=axis==="x"?sign:0,dz=axis==="z"?sign:0;return {u:dx*f.z-dz*f.x,v:-(dx*f.x+dz*f.z)};},{sign,axis});
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[c]});try{
  await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[{x:c.x+v.u*b.width*.35,y:c.y+v.v*b.height*.35,id:1}]});
  await p.waitForFunction(()=>window.__auroraDebug.activePointers.length===1&&Math.hypot(window.__auroraDebug.input.right,window.__auroraDebug.input.down)>.1,null,{timeout:5000});
  try{await p.waitForFunction(({sign,limit,axis})=>(window.__auroraDebug.player.position[axis]-limit)*sign>=0,{sign,limit,axis},{timeout:45000});}catch(error){console.log("GALLERY_PHYSICAL_ROUTE_FAIL",JSON.stringify(await p.evaluate(()=>{const d=window.__auroraDebug;return {position:d.player.position.asArray(),input:d.input,frame:d.frameCount,paused:d.paused};})));throw error;}
 }finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}await p.waitForFunction(()=>window.__auroraDebug.input.right===0&&window.__auroraDebug.input.down===0);
}
try{
 for(const [label,sign,z,limit] of [["Taça",-1,-50.5,-43.0],["Retratos",-1,-37.6,-44.0],["Clubes",1,-48.2,44.0],["Convivência",1,-38.7,45.0]].filter(([label])=>!process.env.AURORA_GALLERY_ONLY||process.env.AURORA_GALLERY_ONLY.split(",").includes(label))){
  const ctx=await browser.newContext(mobile),p=await ctx.newPage();p.on("pageerror",e=>errors.push(e.message));
  await p.addInitScript(({sign,z})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:sign*35.7,z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,actionBlockIndex:0,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},{sign,z});
  await p.goto(url,{waitUntil:"domcontentloaded",timeout:90000});await ready(p);const cdp=await ctx.newCDPSession(p);
  // The Retratos display cabinet now occupies the obsolete straight line
  // at z=-37.6. Move into the adjacent, verified open aisle with real
  // touch input; the original deep x>=44 gate remains unchanged.
  if(label==="Retratos"){
   await walk(p,cdp,-1,-38.95,"z");
   const aisle=await p.evaluate(()=>window.__auroraDebug.player.position.z);
   assert(aisle>=-39.55&&aisle<=-38.35,"Did not reach the legal Retratos aisle "+aisle);
  }
  await walk(p,cdp,sign,limit);await p.waitForFunction(label=>document.getElementById("miniMapCoords").textContent.includes(label),label);
  const state=await p.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z,render:window.__auroraDebug.telemetry(),probe:window.__auroraDebug.getHallProbe(window.__auroraDebug.player.position.x,window.__auroraDebug.player.position.z)}));
  assert(!state.probe.blocked&&Math.abs(state.x)>40);assert(state.render.drawCalls<=150&&state.render.activeLights<=3&&state.render.estimatedSceneResourceMiB<=105);
  await p.evaluate(()=>window.__auroraDebug.saveProgress());await p.reload({waitUntil:"domcontentloaded",timeout:90000});await ready(p);
  const restored=await p.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));assert(Math.hypot(restored.x-state.x,restored.z-state.z)<.14,JSON.stringify({restored,state}));
  if(label==="Convivência"){
   await p.locator("#journeyButton").tap();const [download]=await Promise.all([p.waitForEvent("download"),p.locator("#exportSave").tap()]);const file=await download.path(),data=JSON.parse(await readFile(file,"utf8"));assert(Math.abs(data.records[0].x)>40);
   const other=await browser.newContext(mobile),q=await other.newPage();q.on("dialog",d=>d.accept());await q.goto(url,{waitUntil:"domcontentloaded",timeout:90000});await q.waitForFunction(()=>window.__auroraAssetStatus?.().metadataLoaded);await q.locator("#journeyButton").tap();await Promise.all([q.waitForEvent("domcontentloaded"),q.locator("#saveFile").setInputFiles(file)]);await ready(q);
   const pos=await q.evaluate(()=>window.__auroraDebug.player.position.x);assert(Math.abs(pos-restored.x)<.14);await other.close();
  }
  console.log("LOTE7_REAL_TOUCH_EXTENDED_GALLERY_RESTORE_BUDGET_PASS",label,state.x,state.render.drawCalls,state.render.activeLights,state.render.estimatedSceneResourceMiB);
  await ctx.close();
 }assert.deepEqual(errors,[]);
}finally{await browser.close();}
