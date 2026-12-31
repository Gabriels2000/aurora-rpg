import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM?{executablePath:process.env.AURORA_CHROMIUM}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[];
function observe(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});}
async function ready(page){await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraAssetStatus?.().metadataLoaded,undefined,{timeout:90000,polling:100});}
import {writeFile} from 'node:fs/promises';
const tag="atrium-";
try{
const page=await browser.newPage({viewport:{width:640,height:360}});observe(page);
 await page.addInitScript(()=>{localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:0,z:-47}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
await ready(page);
await page.waitForFunction(()=>window.__auroraDebug?.room==='hall'&&window.__auroraDebug.frameCount>8,null,{timeout:90000});
// Read actual thin-instance matrices, not a simulated point grid. The
// detail pair shares matrices, so de-duplicate all enabled model LODs.
const central=await page.evaluate(()=>{const scene=window.__auroraDebug.camera.getScene(),byPoint=new Map();for(const m of scene.meshes){if(!m.name.startsWith("Velas flutuantes")||!m.isEnabled())continue;for(const matrix of m.thinInstanceGetWorldMatrices().slice(0,m.thinInstanceCount)){const p=matrix.getTranslation();if(Math.abs(p.x)<=14.6&&p.z<-31.8)byPoint.set(p.x.toFixed(1)+":"+p.z.toFixed(1),{x:p.x,y:p.y,z:p.z});}}return [...byPoint.values()];});
assert.equal(central.length,8);for(const z of [-34,-38,-42,-46])assert.deepEqual(central.filter(p=>p.z===z).map(p=>p.x).sort((a,b)=>a-b),[-11,11]);
assert(central.every(p=>p.y>3.8&&p.y<4.2&&Math.abs(p.x)>10.25&&p.z>-49.15));
console.log("ATRIUM_ACTUAL_RENDERED_CANDLES_CLEAR_AXIS",central);

async function capture(label){
const [data,t]=await page.evaluate(async()=>{
const d=window.__auroraDebug,s=d.camera.getScene(),e=s.getEngine();
e.setHardwareScalingLevel(1);
return new Promise(resolve=>s.onAfterRenderObservable.addOnce(()=>{
const a=d.telemetry();resolve([e.getRenderingCanvas().toDataURL(),[d.getCameraModeStatus().mode,d.camera.position.asArray(),e.getRenderWidth(),e.getRenderHeight(),a.drawCalls,a.activeLights,a.estimatedSceneResourceMiB,a.fps,a.frameTimeMedianMs,a.frameTimeP95Ms,a.frameTimeP99Ms]]);
}));
});
console.log(label,t);
assert.deepEqual(t.slice(2,4),[640,360]);
assert(t[4]<=150&&t[5]<=3&&t[6]<=105);
await writeFile('/tmp/'+tag+label+'.png',Buffer.from(data.split(',')[1],'base64'));
}
await capture("classic");
await page.keyboard.press('c');
await page.waitForFunction(()=>{const s=window.__auroraDebug.getCameraModeStatus();return s.mode==='near'&&!s.transition},null,{timeout:60000});
await capture("near");
// Sample real rendered frames. No edits to position, simulation time or clip speed.
await page.exposeFunction("recordWalk",(i,png)=>writeFile("/tmp/atrium-step"+i+".png",Buffer.from(png.split(",")[1],"base64")));
await page.keyboard.down("w");
try{
  await page.evaluate(async()=>{
    const d=window.__auroraDebug, scene=d.camera.getScene(),engine=scene.getEngine();
    const writes=[];
    await new Promise(resolve=>{
      const observer=scene.onAfterRenderObservable.add(()=>{
        const frame=engine.getRenderingCanvas();
        writes.push(window.recordWalk(writes.length,frame.toDataURL()));
        if(writes.length===28){
          scene.onAfterRenderObservable.remove(observer);
          resolve();
        }
      });
    });
    await Promise.all(writes);
  });
}finally{await page.keyboard.up("w");}
assert(await page.evaluate(()=>window.__auroraDebug.player.position.z < -47.30));
await capture("walk");
await page.keyboard.press('c');await page.waitForFunction(()=>window.__auroraDebug.getCameraModeStatus().mode==='classic',null,{timeout:60000});
assert.deepEqual(errors,[]);
}finally{await browser.close()}
