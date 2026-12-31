import assert from "node:assert/strict";
import {chromium} from "playwright";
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
import {mkdir,writeFile} from "node:fs/promises";
const evidence=process.env.AURORA_REPLICA_EVIDENCE;
if(evidence)await mkdir(evidence,{recursive:true});
async function observeReplica(label){
 await p.evaluate(label=>{
  const debug=window.__auroraDebug,scene=debug.camera.getScene(),canvas=scene.getEngine().getRenderingCanvas();
  const root=scene.getTransformNodeByName(label);
  if(!root)throw Error("Missing display "+label);
  const mesh=root.getChildMeshes()[1];
  const engine=scene.getEngine(),scale=engine.getHardwareScalingLevel();
  const frames={};
  // Native evidence only. No camera changes or synthetic animation ticks.
  const native=scene.onBeforeRenderObservable.add(()=>{
   if(!frames.before||(!frames.during&&mesh.material.emissiveColor.r>0)||
     (frames.during&&mesh.material.emissiveColor.r===0)){
    engine.setHardwareScalingLevel(1);
   }
  });
  window.replicaFrames=frames;
  const observer=scene.onAfterRenderObservable.add(()=>{
   const active=mesh.material.emissiveColor.r>0;
   const phase=!frames.before?"before":active?"during":frames.during?"after":null;
   if(!phase||frames[phase])return;
   frames[phase]={build:document.getElementById("buildCommit").textContent,
    width:canvas.width,height:canvas.height,frame:debug.frameCount,
    matrix:mesh.getWorldMatrix().asArray().slice().join(","),metrics:debug.telemetry(),png:canvas.toDataURL("image/png")};
   if(phase==="after"){
    scene.onBeforeRenderObservable.remove(native);
    scene.onAfterRenderObservable.remove(observer);
   }
   queueMicrotask(()=>engine.setHardwareScalingLevel(scale));
  });
 },label);
 await p.waitForFunction(()=>window.replicaFrames.before);
}
async function saveReplica(id){
 await p.waitForFunction(()=>window.replicaFrames.after);
 const frames=await p.evaluate(()=>window.replicaFrames);
 assert.equal(new Set(Object.values(frames).map(f=>f.matrix)).size,3);
 for(const [phase,frame] of Object.entries(frames)){
   assert.equal(frame.width,1920);assert.equal(frame.height,1080);
   await writeFile(evidence+"/"+id+"-"+phase+".png",Buffer.from(frame.png.split(",")[1],"base64"));
   delete frame.png;
   const t=frame.metrics;
   assert(t.drawCalls<=150&&t.estimatedSceneResourceMiB<=105&&t.activeLights<=3);
 }
 await writeFile(evidence+"/"+id+".json",JSON.stringify(frames,null,2));
}
import {exhibits} from "./src/runic-replicas.js";
try{
 await p.goto(url,{waitUntil:"domcontentloaded"});await ready();
 const progress=()=>p.evaluate(()=>JSON.parse(localStorage.getItem("aurora-rpg-save-v1")).lessonProgress);
 const prior=await progress();
 if(evidence){
  await p.setViewportSize({width:1920,height:1080});
  await waitMovementReady(p);
 }
 await p.locator("#touchInteract").tap();
 for(const [id,label,action,hint] of exhibits){
  assert((await p.locator("#spellResultLabel").textContent()).includes(label),label);
  if(evidence)await observeReplica(label);
  await p.getByRole("button",{name:action,exact:true}).tap();
  assert.notEqual(await p.locator("#dialogText").textContent(),hint);
  await p.waitForFunction(label=>window.__auroraDebug.camera.getScene().getTransformNodeByName(label)?.getChildMeshes().length===2,label);
  if(evidence)await saveReplica(id);
  console.log("EXHIBIT",id);
  await p.getByRole("button",{name:"Próxima peça"}).tap();
 }
 await p.locator("#dialogClose").tap();await waitMovementReady(p);
 assert.deepEqual(await progress(),prior);assert.deepEqual(errors,[]);assert.deepEqual(external,[]);
 console.log("ATELIER_SIX_REPLICAS_TOUCH_PASS");
}finally{await browser.close();}
