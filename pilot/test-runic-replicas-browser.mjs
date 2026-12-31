import assert from "node:assert/strict";
import {chromium} from "playwright";
import {premiumCapture} from "./premium-capture.mjs";
import {waitMovementReady} from "./movement-ready.mjs";
import {VISUAL_RHYTHM_SECTOR} from "./src/visual-rhythm-practice.js";
import {visualRhythmStory,visualRhythmAccess} from "./test-visual-rhythm-fixture.mjs";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM_PATH?{executablePath:process.env.AURORA_CHROMIUM_PATH}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--disable-dev-shm-usage","--enable-unsafe-swiftshader"]});
const ctx=await browser.newContext({viewport:{width:844,height:390},isMobile:true,hasTouch:true,acceptDownloads:true}),p=await ctx.newPage(),errors=[],external=[];
p.on("pageerror",e=>errors.push(e.message));p.on("request",r=>{if(!r.url().startsWith("blob:")&&new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});p.on("dialog",d=>d.accept());
const story={...visualRhythmStory,academicAccess:visualRhythmAccess,lessonProgress:{version:1,records:{}}};delete story.prepared;
await p.addInitScript(({story,sector})=>{if(localStorage.getItem("aurora-pilot-v1"))return;localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:sector,x:-7.53,z:-6.992}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify(story));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:0,cutsceneCompleted:true,inventory:[]}));},{story,sector:VISUAL_RHYTHM_SECTOR});
async function ready(){await p.waitForFunction(()=>window.__auroraDebug?.getVisualRhythmStatus?.()&&window.__auroraDebug.frameCount>5,undefined,{timeout:90000});await waitMovementReady(p);}
import {exhibits} from "./src/runic-replicas.js";
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 const progress=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress);
 const prior=await progress();
 const artifactEvidence=process.env.AURORA_REPLICA_EVIDENCE==="1";
 if(artifactEvidence){
   await p.locator("#renderCanvas").focus();await p.keyboard.press("c");
   await p.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus()?.mode==="near"&&!window.__auroraDebug.getCameraModeStatus()?.transition,undefined,{timeout:20000});
   // Real zoom control, never move an object or alter player position.
   await p.keyboard.press("-");await p.keyboard.press("-");
 }
 await p.locator("#touchInteract").tap();
 for(const [id,label,action,hint] of exhibits){
  assert((await p.locator("#spellResultLabel").textContent()).includes(label),label);
  await p.getByRole("button",{name:action,exact:true}).tap();
  assert.notEqual(await p.locator("#dialogText").textContent(),hint);
  await p.waitForFunction(label=>window.__auroraDebug.camera.getScene().getTransformNodeByName(label)?.getChildMeshes().length===2,label);
  if(artifactEvidence){
    await p.setViewportSize({width:1920,height:1080});
    await premiumCapture(p,"replica-"+id+"-native");
    await p.setViewportSize({width:844,height:390});
  }
  console.log("EXHIBIT",id);
  await p.getByRole("button",{name:"Próxima peça"}).tap();
 }
 await p.locator("#dialogClose").tap();await waitMovementReady(p);
 assert.deepEqual(await progress(),prior);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("ATELIER_SIX_REPLICAS_TOUCH_PASS");
}finally{await browser.close();}
