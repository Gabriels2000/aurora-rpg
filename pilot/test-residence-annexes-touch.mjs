import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {chromium} from "playwright";
const url=process.env.RESIDENCE_TEST_URL||"http://127.0.0.1:4251";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const errors=[];
function record(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});}
async function ready(page,room){
 await page.waitForFunction(r=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room===r&&d.frameCount>3&&!d.paused&&!d.dialogOpen&&document.getElementById("todayPanel").hidden&&!document.getElementById("sceneTransition").classList.contains("is-active")&&!document.querySelector("dialog[open]")&&(r==="court"||d.getSectorStatus().loaded);},room,{timeout:90000,polling:100});
}
async function walk(page,dx,dz,axis,limit,sign){
 const cdp=await page.context().newCDPSession(page),b=await page.locator("#touch").boundingBox(),c={x:b.x+b.width/2,y:b.y+b.height/2,id:1};
 const v=await page.evaluate(({dx,dz})=>{const c=window.__auroraDebug.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return{u:dx*f.z-dz*f.x,v:-dx*f.x-dz*f.z};},{dx,dz});
 const q={x:c.x+v.u*b.width*.35,y:c.y+v.v*b.height*.35,id:1};
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[c]});
 try{
  await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[q]});
  await page.waitForFunction(()=>{const d=window.__auroraDebug;return d.activePointers.length===1&&Math.hypot(d.input.right,d.input.down)>.1;},null,{timeout:5000});
  await page.waitForFunction(({axis,limit,sign})=>(window.__auroraDebug.player.position[axis]-limit)*sign>0,{axis,limit,sign},{timeout:30000});
 }finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});await cdp.detach();}
 await page.waitForFunction(()=>window.__auroraDebug.input.right===0&&window.__auroraDebug.input.down===0);
}
const seed=({house,room,wing,x,z})=>{
 if(localStorage.getItem("aurora-pilot-v1"))return;
 localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x,z}));
 localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:house,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:1,actionBlockIndex:2,housingWing:wing}));
 localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[{id:"field_notebook",name:"Caderno de campo",quantity:1}]}));
};
try{
 for(const scenario of [
  {house:"Aurora",wing:null,x:3.15,z:7.65,dx:0,dz:1,axis:"z",limit:11.8,sign:1,label:"Comunal"},
  {house:"Brumafria",wing:null,x:5.35,z:-11.6,dx:0,dz:-1,axis:"z",limit:-16,sign:-1,label:"Dormitório"},
  {house:"Raizalta",wing:"masculina",x:23.5,z:3.15,dx:1,dz:0,axis:"x",limit:28,sign:1,label:"Dormitório masculino"}
 ]){
  const room="residence-"+scenario.house.toLowerCase(),context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true}),page=await context.newPage();record(page);
  await page.addInitScript(seed,{...scenario,room});await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,room);
  const old=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
  assert(Math.abs(old.x-scenario.x)<.25&&Math.abs(old.z-scenario.z)<.25,"old save position changed");
  await walk(page,scenario.dx,scenario.dz,scenario.axis,scenario.limit,scenario.sign);
  const newPos=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
  assert((newPos[scenario.axis]-scenario.limit)*scenario.sign>0);
  await page.waitForFunction(label=>document.getElementById("miniMapCoords").textContent.includes(label),scenario.label);
  await page.reload({waitUntil:"domcontentloaded"});await ready(page,room);
  const restored=await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z}));
  assert(Math.hypot(restored.x-newPos.x,restored.z-newPos.z)<.55,"new annex save did not restore");
  if(scenario.wing){
   assert(await page.evaluate(()=>window.__auroraDebug.getResidenceProbe(-31,3.15).blocked));
   await page.locator("#journeyButton").tap();
   const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);
   const path=await download.path(),data=JSON.parse(readFileSync(path,"utf8"));
   assert(data.records[0].x>28&&data.records[1].housingWing===scenario.wing);
   const targetContext=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true});const target=await targetContext.newPage();record(target);target.on("dialog",d=>d.accept());await target.goto(url,{waitUntil:"domcontentloaded"});await ready(target,"court");
   await target.locator("#journeyButton").tap();await Promise.all([target.waitForEvent("domcontentloaded"),target.locator("#saveFile").setInputFiles(path)]);await ready(target,room);
   assert(await target.evaluate(()=>window.__auroraDebug.player.position.x)>28);
   await targetContext.close();
  }
  console.log("RESIDENCE_ANNEX_REAL_TOUCH_ROUTE_RELOAD_PASS",scenario.house,JSON.stringify(newPos));await context.close();
 }
 assert.deepEqual(errors,[]);console.log("RESIDENCE_ANNEX_TOUCH_THREE_HOUSES_AND_PORTABLE_PASS");
}finally{await browser.close();}
