import assert from "node:assert/strict";
import {chromium} from "playwright";
const url=process.env.AURORA_TEST_URL||"http://127.0.0.1:4173/";
const browser=await chromium.launch({headless:true,...(process.env.AURORA_CHROMIUM?{executablePath:process.env.AURORA_CHROMIUM}:{}),args:["--no-sandbox","--enable-webgl","--use-gl=angle","--use-angle=swiftshader","--enable-unsafe-swiftshader","--disable-dev-shm-usage"]});
const errors=[],external=[];
function observe(page){page.on("pageerror",e=>errors.push(e.message));page.on("console",m=>{if(m.type()==="error")errors.push(m.text())});page.on("request",r=>{if(new URL(r.url()).origin!==new URL(url).origin)external.push(r.url());});}
async function ready(page){await page.goto(url,{waitUntil:"domcontentloaded"});await page.waitForFunction(()=>window.__auroraAssetStatus?.().courtyardLoaded&&window.__auroraAssetStatus?.().protagonistLoaded&&window.__auroraAssetStatus?.().metadataLoaded,undefined,{timeout:90000,polling:100});}
import {writeFile} from 'node:fs/promises';
const tag=process.argv[2] || "novo";
try{
const page=await browser.newPage({viewport:{width:1920,height:1080}});observe(page);
 await page.addInitScript(()=>{localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:7,z:-17}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));});
await ready(page);
await page.waitForFunction(()=>window.__auroraDebug?.room==='hall'&&window.__auroraDebug.frameCount>8,null,{timeout:90000});
await page.exposeFunction('shot',(name,data)=>writeFile('/tmp/'+tag+name+'.png',Buffer.from(data.split(',')[1],'base64')));
await page.evaluate(async tag=>{
 const d=window.__auroraDebug,cam=d.camera,s=cam.getScene(),e=s.getEngine();
 // Fixed review views, identical on both builds. Actual play measured separately.
 for(const side of [1,-1]){
   for(const mode of ['classica','orbital']){
     const classic=mode==='classica';
     const p=d.player.position;
     p.set(side*8.9,0,-17.15);d.collider.position.set(p.x,.86,p.z);
     e.setHardwareScalingLevel(1);
     const obs=s.onBeforeRenderObservable.add(()=>{
       cam.mode=classic?1:0;
       cam.alpha=classic?Math.PI/2-.16:side===1?Math.PI:0;
       cam.upperBetaLimit=2;cam.beta=classic?1.01:1.51;
       cam.radius=classic?30:3.35;
       cam.target.set(classic?side*15:p.x,classic?1:1.4,classic?-20:p.z);
       cam.fov=1.08;
       cam.orthoTop=9.1;cam.orthoBottom=-9.1;cam.orthoRight=9.1*16/9;cam.orthoLeft=-cam.orthoRight;
       cam.getViewMatrix(true);cam.getProjectionMatrix(true);
     });
     for(let i=0;i<2;i++)await new Promise(r=>s.onAfterRenderObservable.addOnce(()=>r()));
     await new Promise(r=>s.onAfterRenderObservable.addOnce(()=>window.shot((side===1?'diretoria':'secretaria')+mode,e.getRenderingCanvas().toDataURL()).then(r)));
     s.onBeforeRenderObservable.remove(obs);
   }
 }
},tag);
console.log(errors);
}finally{await browser.close()}
