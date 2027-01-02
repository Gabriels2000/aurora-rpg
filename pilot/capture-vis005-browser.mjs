import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM?{executablePath:process.env.AURORA_CHROMIUM}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[];
function observe(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});}
async function ready(page){await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraAssetStatus?.().metadataLoaded,undefined,{timeout:90000,polling:100});}
import {writeFile} from 'node:fs/promises';

const out=process.env.AURORA_CAPTURE_DIR;
try{
for(const side of [1,-1,0]){
const width=1920,height=1080;
const tag=['atendimento','atrio','gabinete'][side+1];
const page=await browser.newPage({viewport:{width,height}});observe(page);
 await page.addInitScript(side=>{localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:side*19.7,z:side?-17.7:-47}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},side);
await ready(page);
await page.waitForFunction(()=>window.__auroraDebug?.room==='hall'&&window.__auroraDebug.frameCount>8,null,{timeout:90000});

async function capture(label){
 const [png,w,h,mode]=await page.evaluate(()=>new Promise(resolve=>{
   const d=window.__auroraDebug,e=d.scene.getEngine();
   e.setHardwareScalingLevel(1);
   d.scene.onAfterRenderObservable.addOnce(()=>resolve([e.getRenderingCanvas().toDataURL(),e.getRenderWidth(),e.getRenderHeight(),d.getCameraModeStatus().mode]));
 }));
 assert.deepEqual([w,h,mode],[width,height,label]);
 await writeFile(out+"/"+tag+"-"+label+".png",Buffer.from(png.split(",")[1],"base64"));
 console.log(tag,label,w,h);
}
await capture('classic');
if(process.env.AURORA_WALK==='1'&&side!==-1){
 await page.evaluate(()=>window.__auroraDebug.scene.getEngine().setHardwareScalingLevel(1));
 await page.keyboard.press('c');
 await page.waitForFunction(()=>{const s=window.__auroraDebug.getCameraModeStatus();return s.mode==='near'&&!s.transition},null,{timeout:180000});
 await capture('near');
 const start=await page.evaluate(()=>window.__auroraDebug.player.position.z);
 await page.exposeFunction("recordWalk",(i,png)=>writeFile(out+"/"+tag+i+".png",Buffer.from(png.split(",")[1],"base64")));
 await page.keyboard.down('w');
 try{
   const frames=await page.evaluate(async()=>{
     const d=window.__auroraDebug,scene=d.scene,engine=scene.getEngine(),writes=[],samples=[];
     await new Promise(resolve=>{
       const observer=scene.onAfterRenderObservable.add(()=>{
         samples.push([performance.now(),d.player.position.z,engine.getRenderWidth(),engine.getRenderHeight()]);
         writes.push(window.recordWalk(writes.length,engine.getRenderingCanvas().toDataURL()));
         if(writes.length===24){scene.onAfterRenderObservable.remove(observer);resolve();}
       });
     });
     await Promise.all(writes);
     return samples;
   });
   await writeFile(out+"/"+tag+"-walk.json",JSON.stringify({start,frames}));
   assert(frames.every(f=>f[2]===width&&f[3]===height));
   assert(frames.at(-1)[1]<start-.1);
 }finally{await page.keyboard.up("w");}
}
await page.close();
}
assert.deepEqual(errors,[]);
}finally{await browser.close()}
