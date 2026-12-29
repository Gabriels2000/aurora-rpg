import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.RESIDENCE_TEST_URL||"http://127.0.0.1:4260";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const errors=[];
function record(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});}
async function ready(page,room){await page.waitForFunction(r=>{const d=window.__auroraDebug,a=window.__auroraAssetStatus?.();return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room===r&&d.frameCount>3&&!d.paused&&!d.dialogOpen&&document.getElementById("todayPanel").hidden&&!document.getElementById("sceneTransition").classList.contains("is-active")&&!document.querySelector("dialog[open]")&&d.getSectorStatus().loaded&&d.residencePose;},room,{timeout:90000});}
const seed=({house,room,wing,x,z})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room,x,z}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:house,spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:1,actionBlockIndex:2,housingWing:wing}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));};
const status=page=>page.evaluate(()=>{const d=window.__auroraDebug,s=JSON.parse(localStorage.getItem("aurora-rpg-save-v1"));return{pose:d.residencePose,position:{x:d.player.position.x,z:d.player.position.z},collider:{x:d.collider.position.x,z:d.collider.position.z},clock:[s.actionDay,s.actionBlockIndex,s.actionMinute??0,s.arrivalDayClosed??false],input:d.input,alpha:d.camera.alpha};});
async function near(page,x,z,actor){await page.evaluate(({x,z})=>{const d=window.__auroraDebug;d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,1.05,z);d.saveProgress();},{x,z});await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor,{timeout:20000});}
async function open(page,actor){await page.waitForFunction(id=>window.__auroraDebug.getNearbyActor()===id,actor);await page.locator("#touchInteract").tap();await page.locator("#residencePoseStart").waitFor({state:"visible"});}
async function begin(page,kind){await page.locator("#residencePoseStart").tap();await page.waitForFunction(k=>window.__auroraDebug.residencePose?.active?.kind===k,kind,{timeout:15000});}
async function standing(page){await page.waitForFunction(()=>!window.__auroraDebug.residencePose?.active&&!window.__auroraDebug.dialogOpen);assert.deepEqual((await status(page)).input,{right:0,down:0});}
async function snapshot(page,name){
 if(!process.env.POSE_SCREENSHOT_DIR)return;
 const scale=await page.evaluate(()=>{const s=window.__auroraDebug.scene,e=s.getEngine(),old=e.getHardwareScalingLevel();e.setHardwareScalingLevel(1/.9);s.render();return old;});
 try{await page.waitForTimeout(200);await page.screenshot({path:process.env.POSE_SCREENSHOT_DIR+"/"+name+".png"});}
 finally{await page.evaluate(scale=>window.__auroraDebug.scene.getEngine().setHardwareScalingLevel(scale),scale);}
}
try{
 for(const [house,wing,side] of [["Aurora","feminina",-1],["Brumafria","masculina",1],["Raizalta","feminina",-1]]){
  const room="residence-"+house.toLowerCase(),c=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),p=await c.newPage();record(p);
  await p.addInitScript(seed,{house,room,wing,x:3.5,z:1.72});await p.goto(url,{waitUntil:"domcontentloaded"});await ready(p,room);
  const before=await status(p);assert(before.pose&&!before.pose.active);
  await open(p,"residence-chair");await p.locator("#dialogClose").tap();await standing(p);assert.deepEqual((await status(p)).clock,before.clock);
  await open(p,"residence-chair");await begin(p,"sit");const seated=await status(p);
  console.log("SEATED_RIG",house,JSON.stringify(seated.pose));
  assert.deepEqual(seated.position,before.position);assert.deepEqual(seated.collider,before.collider);
  assert(Math.abs(seated.pose.pelvis.x-5)<.05&&Math.abs(seated.pose.pelvis.z-1.72)<.05);
  assert(Math.abs(seated.pose.pelvis.y-.66)<.06);
  assert(seated.pose.shinL.z>seated.pose.thighL.z+.15&&seated.pose.footL.y<seated.pose.shinL.y-.1,"leg joints not in seated posture");
  assert.deepEqual(seated.clock,before.clock);
  assert(await p.locator("#touch").isHidden());
  await p.keyboard.down("w");try{await p.waitForTimeout(250);assert.deepEqual((await status(p)).position,before.position);assert.deepEqual((await status(p)).input,{right:0,down:0});}finally{await p.keyboard.up("w");}
  await snapshot(p,house+"-seated");
  await p.locator("#technicalHudToggle").tap();await p.locator("#cameraRotate").tap();await p.locator("#technicalHudToggle").tap();await p.waitForFunction(a=>Math.abs(window.__auroraDebug.camera.alpha-a)>1,before.alpha);assert((await status(p)).pose.active);
  await p.waitForFunction(()=>!document.getElementById("sceneTransition").classList.contains("is-active"));
  await p.locator("#dialogClose").tap();await standing(p);assert.deepEqual((await status(p)).position,before.position);assert(await p.locator("#touch").isVisible());
  await near(p,-2.8,15.30,"residence-bench");await open(p,"residence-bench");await begin(p,"sit");assert((await status(p)).pose.active.label.includes("Banco"));await p.locator("#dialogClose").tap();await standing(p);
  await near(p,-4.12,-5.85,"residence-rest");const restBefore=await status(p);
  await open(p,"residence-rest");assert.deepEqual((await status(p)).clock,restBefore.clock);await begin(p,"lie");const lie=await status(p);
  console.log("RECLINED_RIG",house,JSON.stringify(lie.pose));
  assert(Math.abs(lie.pose.pelvis.x+5.75)<.05&&Math.abs(lie.pose.pelvis.y-.955)<.06);
  assert(lie.pose.head.z<lie.pose.pelvis.z-.5&&Math.abs(lie.pose.head.y-lie.pose.pelvis.y)<.2,"body not reclined");
  assert.deepEqual(lie.clock,restBefore.clock);assert.deepEqual(lie.position,restBefore.position);
  await snapshot(p,house+"-reclined");
  await p.reload({waitUntil:"domcontentloaded"});await ready(p,room);await standing(p);assert.deepEqual((await status(p)).position,restBefore.position);assert.deepEqual((await status(p)).clock,restBefore.clock);
  // Explicitly assigned private bed only; opposite wing remains inaccessible.
  assert(await p.evaluate(side=>window.__auroraDebug.getResidenceProbe(-side*14.3,2.02).blocked,side));
  await near(p,side*14.3,2.02,"residence-private-rest");await open(p,"residence-private-rest");await begin(p,"lie");const privateLie=await status(p);assert(Math.abs(privateLie.pose.pelvis.x-side*14.3)<.05);await p.keyboard.press("Escape");await standing(p);
  await open(p,"residence-private-rest");await p.locator("#residencePoseEndDay").tap();await p.waitForFunction(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).arrivalDayClosed===true);assert.equal((await status(p)).clock[0],2);await p.locator("#dialogClose").tap();await standing(p);
  console.log("RESIDENCE_POSE_TOUCH_CLOCK_SAVE_AND_PRIVATE_PASS",house);await c.close();
 }
 assert.deepEqual(errors,[]);console.log("RESIDENCE_REAL_POSE_TOUCH_THREE_HOUSES_PASS");
}finally{await browser.close();}
