import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AMBIENT_TEST_URL||"http://127.0.0.1:4270";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader"]});
const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text());});
async function ready(){await page.waitForFunction(()=>{const a=window.__auroraAssetStatus?.(),d=window.__auroraDebug;return a?.courtyardLoaded&&a?.protagonistLoaded&&!a.fatal&&d?.room==="hall"&&d.frameCount>3&&!d.paused&&!d.dialogOpen&&d.getSectorStatus().loaded&&d.getEnchantedAmbientStatus();},null,{timeout:90000});}
async function near(x,z){await page.evaluate(({x,z})=>{const d=window.__auroraDebug;if(d.getHallProbe(x,z).blocked)throw Error("test approach blocked");d.player.position.set(x,0,z);d.collider.position.set(x,.86,z);d.camera.target.set(x,1.84,z);},{x,z});}
async function snapshot(name){if(!process.env.AMBIENT_SCREENSHOT_DIR)return;const scale=await page.evaluate(()=>{const s=window.__auroraDebug.scene,e=s.getEngine(),old=e.getHardwareScalingLevel();e.setHardwareScalingLevel(1/.9);s.render();return old;});try{await page.waitForTimeout(200);await page.screenshot({path:process.env.AMBIENT_SCREENSHOT_DIR+"/"+name+".png"});}finally{await page.evaluate(old=>window.__auroraDebug.scene.getEngine().setHardwareScalingLevel(old),scale);}}
const status=()=>page.evaluate(()=>window.__auroraDebug.getEnchantedAmbientStatus());
try{
 await page.addInitScript(()=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-12.1}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,registration:5,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],actionDay:1,actionBlockIndex:2}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
 await page.goto(url,{waitUntil:"domcontentloaded"});await ready();
 await page.waitForFunction(()=>window.__auroraDebug.getEnchantedAmbientStatus().active.length===0);
 const base=await status();assert.equal(base.entries.length,7);assert.equal(base.meshCount,5);assert.equal(new Set(base.entries.filter(a=>a.kind==="pena").map(a=>a.id)).size,3);assert.equal(base.cap,2);assert(base.entries.some(a=>a.id==="entrance-register-quill")&&base.entries.some(a=>a.id==="entrance-director-globe"));
 await near(-31.5,-39.8);await page.waitForFunction(()=>window.__auroraDebug.getEnchantedAmbientStatus().active.some(id=>id.startsWith("gallery-original-face")));
 await page.waitForFunction(n=>window.__auroraDebug.getEnchantedAmbientStatus().portraitAtlas.uploads>n,base.portraitAtlas.uploads,{timeout:40000});await snapshot("portrait-atlas-active");
 await near(-43.5,-39.1);await page.waitForFunction(()=>window.__auroraDebug.getEnchantedAmbientStatus().entries.some(a=>a.id==="armor-head"&&a.active&&Math.abs(a.yaw)>.03));await snapshot("armor-head-active");
 await near(45,-34.2);await page.waitForFunction(()=>window.__auroraDebug.getEnchantedAmbientStatus().entries.some(a=>a.id==="study-quill"&&a.active&&Math.abs(a.y-1.2)>.03));await snapshot("quill-active");
 const current=await status();assert(current.active.length<=2);assert(current.entries.filter(a=>a.kind==="retrato").every(a=>!a.active));assert.equal(current.portraitAtlas.frames[0]??"neutral","neutral");
 await near(0,-12.1);await page.waitForFunction(()=>window.__auroraDebug.getEnchantedAmbientStatus().active.length===0);assert.deepEqual(errors,[]);console.log("ENCHANTED_AMBIENT_HALL_ACTUAL_FRUSTUM_NEAREST_TEXTURE_AND_MESH_PASS");
}finally{await browser.close();}
