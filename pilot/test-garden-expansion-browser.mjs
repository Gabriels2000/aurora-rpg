import assert from "node:assert/strict";
import {mkdir} from "node:fs/promises";
import {chromium} from "playwright";
const url=process.env.GARDEN_TEST_URL||"http://127.0.0.1:4231",artifact=process.env.GARDEN_ARTIFACTS;
if(artifact)await mkdir(artifact,{recursive:true});
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const mobile=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,acceptDownloads:true});
const page=await mobile.newPage(),cdp=await page.context().newCDPSession(page),errors=[],external=[];
function inspect(p){p.on("pageerror",e=>errors.push(e.message));p.on("console",m=>{if(m.type()==="error")errors.push(m.text());});p.on("request",r=>{if(!r.url().startsWith(url+"/")&&!r.url().startsWith("blob:"))external.push(r.url());});p.on("response",r=>{if(r.status()>=400)errors.push("HTTP "+r.status()+" "+r.url());});}
inspect(page);
const state=p=>p.evaluate(()=>{const d=window.__auroraDebug;return {x:d.player.position.x,z:d.player.position.z,story:JSON.parse(localStorage.getItem("aurora-rpg-save-v1")),render:d.telemetry()};});
async function ready(p,room){await p.waitForFunction(r=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return d?.room===r&&d.frameCount>5&&!d.paused&&!d.dialogOpen&&a?.protagonistLoaded&&!a.fatal&&!document.getElementById("sceneTransition").classList.contains("is-active");},room,{timeout:90000});}
async function walk(dx,dz,axis,limit,sign,strength=.35){
 await page.waitForFunction(()=>{const d=window.__auroraDebug;return d&&!d.paused&&!d.dialogOpen&&!document.getElementById("sceneTransition").classList.contains("is-active")&&!document.querySelector("dialog[open]");},null,{timeout:15000});
 const b=await page.locator("#touch").boundingBox(),c={x:b.x+b.width/2,y:b.y+b.height/2,id:1};
 const v=await page.evaluate(({dx,dz})=>{const c=window.__auroraDebug.camera,f=c.target.subtract(c.position);f.y=0;f.normalize();return {u:dx*f.z-dz*f.x,v:-dx*f.x-dz*f.z};},{dx,dz});
 const q={x:c.x+v.u*b.width*strength,y:c.y+v.v*b.height*strength,id:1};
 await cdp.send("Input.dispatchTouchEvent",{type:"touchStart",touchPoints:[c]});
 try{await cdp.send("Input.dispatchTouchEvent",{type:"touchMove",touchPoints:[q]});
  await page.waitForFunction(()=>{const d=window.__auroraDebug;return d.activePointers.length===1&&Math.hypot(d.input.right,d.input.down)>.1;},null,{timeout:5000});
  await page.waitForFunction(({axis,limit,sign})=>(window.__auroraDebug.player.position[axis]-limit)*sign>=0,{axis,limit,sign},{timeout:60000}).catch(async error=>{const detail=await page.evaluate(()=>{const d=window.__auroraDebug;return {position:d.player.position.asArray(),lastMovement:d.lastMovement,lastFrame:d.lastFrame,input:d.input,actor:d.getNearbyActor(),dialog:document.getElementById("dialogText")?.textContent,pointers:d.activePointers};});console.error("GARDEN_ROUTE_FAILURE",JSON.stringify({dx,dz,axis,limit,sign,detail}));throw error;});
 }finally{await cdp.send("Input.dispatchTouchEvent",{type:"touchEnd",touchPoints:[]});}
 await page.waitForFunction(()=>window.__auroraDebug.input.right===0&&window.__auroraDebug.input.down===0);
 console.log("GARDEN TOUCH ROUTE",dx,dz,await page.evaluate(()=>({x:window.__auroraDebug.player.position.x,z:window.__auroraDebug.player.position.z})));
}
async function actor(id,message){
 await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,id,{timeout:15000});
 await page.locator("#touchInteract").tap();await page.waitForFunction(msg=>document.getElementById("dialogText").textContent.includes(msg),message,{timeout:15000});
 await page.locator("#dialogClose").tap();
}
function budget(t){assert(t.drawCalls<=150&&t.activeLights<=3&&t.estimatedSceneResourceMiB<=105,"Garden performance budget "+JSON.stringify(t));}
try{
 await page.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"court",x:9.5,z:10.85}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:1,actionBlockIndex:2}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready(page,"court");await page.waitForFunction(()=>window.__auroraDebug.getNearbyActor()==="garden-gate");
 await page.locator("#touchInteract").tap();await ready(page,"garden");
 await walk(0,-1,"z",4.55,-1);await walk(1,0,"x",14.65,1);await walk(-1,0,"x",-14.65,-1);
 // Preserve both legacy bridges, then turn onto a wide new side path.
 await walk(1,0,"x",5.25,1,.20);
 await walk(0,-1,"z",-5.0,-1);await walk(0,-1,"z",-6.65,-1,.19);await walk(-1,0,"x",.1,-1);
 await walk(0,-1,"z",-14.3,-1);await actor("greenhouse-annex-herbs","Viveiro de Ervas");budget((await state(page)).render);
 if(artifact)await page.screenshot({path:artifact+"/expanded-herbs-touch.png"});
 await walk(0,-1,"z",-23.95,-1);await walk(1,0,"x",14.8,1);await walk(0,1,"z",-14.7,1);
 await actor("greenhouse-annex-collections","Galeria de Coleções");budget((await state(page)).render);
 await walk(0,-1,"z",-23.95,-1);await walk(-1,0,"x",-14.8,-1);await walk(0,1,"z",-14.7,1);
 await actor("greenhouse-annex-botany","Galeria de Botânica");budget((await state(page)).render);
 if(artifact)await page.screenshot({path:artifact+"/expanded-botany-touch.png"});
 const saved=await page.evaluate(()=>{const d=window.__auroraDebug;d.saveStory();return {x:d.player.position.x,z:d.player.position.z};});
 assert(saved.z<-13&&saved.x<-13);await page.reload({waitUntil:"domcontentloaded"});await ready(page,"garden");
 const restored=await state(page);assert(Math.hypot(restored.x-saved.x,restored.z-saved.z)<.15,"New area reload restore");
 assert(await page.evaluate(()=>window.__auroraDebug.getGardenProbe(-15,-14.5).blocked===false&&window.__auroraDebug.getGardenProbe(-18,-14.5).blocked===true));
 await page.locator("#miniMapPanel").tap();await page.locator("#castleMap").waitFor({state:"visible"});assert(await page.locator("#atlasCanvas").isVisible());
 if(artifact)await page.screenshot({path:artifact+"/expanded-atlas-touch.png"});
 await page.locator("#closeCastleMap").tap();await page.locator("#journeyButton").tap();
 const [download]=await Promise.all([page.waitForEvent("download"),page.locator("#exportSave").tap()]);
 const desktop=await browser.newContext({viewport:{width:1280,height:720}});
 try{
  const target=await desktop.newPage();inspect(target);target.on("dialog",d=>d.accept());await target.goto(url,{waitUntil:"domcontentloaded"});await ready(target,"court");
  await target.locator("#journeyButton").click();await Promise.all([target.waitForEvent("domcontentloaded"),target.locator("#saveFile").setInputFiles(await download.path())]);
  await ready(target,"garden");const transferred=await state(target);
  assert(Math.hypot(transferred.x-saved.x,transferred.z-saved.z)<.15,"New area portable restore");assert.equal(transferred.story.registration,5);
  assert.equal(transferred.story.narrativeProgress?.research?.runes?.length??0,0,"Garden visits do not grant runes");
  budget(transferred.render);console.log("GARDEN PERFORMANCE",JSON.stringify({mobile:restored.render,desktop:transferred.render}));
 }finally{await desktop.close();}
 assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("GARDEN_EXPANSION_REAL_TOUCH_FOUR_BRIDGES_THREE_ANNEXES_INTERACTIONS_ATLAS_SAVE_RESTORE_BUDGET_PASS");
}finally{await mobile.close();await browser.close();}
