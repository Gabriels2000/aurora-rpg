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
for(const [side,width,height] of [[1,1920,1080],[-1,1920,1080],[1,390,844]]){
const tag=(side===1?"gabinete":"atendimento")+"-"+width;
const page=await browser.newPage({viewport:{width,height}});observe(page);
 await page.addInitScript(side=>{localStorage.setItem("aurora-pilot-v1",JSON.stringify({version:1,room:"hall",x:side*19.7,z:-17.7}));localStorage.setItem("aurora-rpg-save-v1",JSON.stringify({version:1,questStep:6,selectedHouse:"Aurora",spellUnlocked:true,litLanterns:["lantern1","lantern2","lantern3"],registration:5,actionDay:2,arrivalDayClosed:true}));localStorage.setItem("aurora-rpg-economy-v1",JSON.stringify({version:1,studentCoins:8,cutsceneCompleted:true,inventory:[]}));},side);
await ready(page);
await page.waitForFunction(()=>window.__auroraDebug?.room==='hall'&&window.__auroraDebug.frameCount>8,null,{timeout:90000});

await page.keyboard.press("c");
await page.waitForFunction(()=>{const m=window.__auroraDebug.getCameraModeStatus();return m.mode==="near"&&!m.transition},null,{timeout:120000});
await page.evaluate(()=>window.__auroraDebug.scene.getEngine().setHardwareScalingLevel(1));
await page.evaluate(()=>new Promise(resolve=>window.__auroraDebug.scene.onAfterRenderObservable.addOnce(()=>resolve())));
  const fpsWindowStart=await page.evaluate(()=>{
    const probe={count:0,start:performance.now(),lastAt:0,deltas:[]};
    window.__auroraRafProbe=probe;
    const tick=now=>{probe.count++;if(probe.lastAt)probe.deltas.push(now-probe.lastAt);probe.lastAt=now;requestAnimationFrame(tick)};
    requestAnimationFrame(tick);
    return {frameCount:window.__auroraDebug.frameCount,frameTimeSampleTotal:window.__auroraDebug.frameTimeSampleTotal,at:performance.now()};
  });
  await page.waitForTimeout(3000);
  const fpsWindowEnd=await page.evaluate(()=>({frameCount:window.__auroraDebug.frameCount,at:performance.now(),
    lastFrameAt:window.__auroraDebug.lastFrameAt,visibilityState:document.visibilityState,focused:document.hasFocus(),
    frameTimeSamples:window.__auroraDebug.frameTimeSamples,frameTimeSampleTotal:window.__auroraDebug.frameTimeSampleTotal,rafProbe:{...window.__auroraRafProbe,deltas:[...window.__auroraRafProbe.deltas]}}));
  const telemetry=await page.evaluate(()=>window.__auroraDebug.telemetry());
  const fpsAverage=(fpsWindowEnd.frameCount-fpsWindowStart.frameCount)/Math.max(0.001,(fpsWindowEnd.at-fpsWindowStart.at)/1000);
  const frameSampleCount=fpsWindowEnd.frameTimeSampleTotal-fpsWindowStart.frameTimeSampleTotal;
  const frameTimes=fpsWindowEnd.frameTimeSamples.slice(-Math.min(frameSampleCount,fpsWindowEnd.frameTimeSamples.length)).filter(value=>Number.isFinite(value)&&value>0).sort((a,b)=>a-b);
  const frameTimeMedianMs=frameTimes.length?(frameTimes.length%2?frameTimes[(frameTimes.length-1)/2]:(frameTimes[frameTimes.length/2-1]+frameTimes[frameTimes.length/2])/2):0;
  const rafDeltas=fpsWindowEnd.rafProbe.deltas.filter(value=>Number.isFinite(value)&&value>0).sort((a,b)=>a-b);
  const rafMedianMs=rafDeltas.length?(rafDeltas.length%2?rafDeltas[(rafDeltas.length-1)/2]:(rafDeltas[rafDeltas.length/2-1]+rafDeltas[rafDeltas.length/2])/2):0;

const {drawCalls,activeLights,estimatedSceneResourceMiB,activeTriangles}=telemetry;
const {visibilityState,rafProbe}=fpsWindowEnd;
const pass=fpsAverage>=3.5&&frameTimeMedianMs>0&&rafProbe.count>=12&&visibilityState==="visible"&&activeTriangles>0&&drawCalls!==null&&drawCalls<=150&&activeLights<=3&&estimatedSceneResourceMiB<=105;
const [png,w,h,pose]=await page.evaluate(()=>new Promise(resolve=>{
 const d=window.__auroraDebug,e=d.scene.getEngine();
 d.scene.onAfterRenderObservable.addOnce(()=>resolve([e.getRenderingCanvas().toDataURL(),e.getRenderWidth(),e.getRenderHeight(),d.getCameraModeStatus()]));
}));
await writeFile(out+"/"+tag+".png",Buffer.from(png.split(",")[1],"base64"));
const sample={tag,pass,w,h,fpsAverage,rafCount:rafProbe.count,frameTimeMedianMs,rafMedianMs,drawCalls,activeLights,estimatedSceneResourceMiB,pose,telemetry,fpsWindowStart,fpsWindowEnd};
await writeFile(out+"/"+tag+".json",JSON.stringify(sample,null,2));
console.log(tag,pass,w,h,fpsAverage,rafProbe.count,drawCalls,activeLights,estimatedSceneResourceMiB);
assert.equal(w,width);assert.equal(h,height);
await page.close();
}
assert.deepEqual(errors,[]);
}finally{await browser.close()}
