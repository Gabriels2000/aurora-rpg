// Optional native-resolution evidence. Render a single actual game frame at
// the device pixel ratio, then restore the normal software/hardware scale.
// No resizing, upscaling, generated imagery, or persistent renderer change.
import {writeFile} from "node:fs/promises";
export async function premiumCapture(page,id){
 const dir=process.env.AURORA_CAPTURE_DIR;if(!dir)return;
 if(process.env.AURORA_NATIVE_SHOTS!=="1"){await page.screenshot({path:dir+"/"+id+".png"});return;}
 // Let viewport layout and the normal resize listeners settle first.
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const viewport=await page.evaluate(()=>({w:innerWidth,h:innerHeight,dpr:devicePixelRatio}));
 // Keep the high-resolution capture bounded in the tablet regression; the
 // actual mobile/landscape/desktop evidence and Bacia remain native.
 if(viewport.w>1000&&viewport.dpr>1)return;
 const meta=await page.evaluate(()=>{
  const d=window.__auroraDebug,s=d.camera.getScene(),e=s.getEngine();window.__premiumCaptureLoops=[...e.activeRenderLoops];window.__premiumCaptureScale=e.getHardwareScalingLevel();e.stopRenderLoop();
  const set=()=>{if(Math.abs(e.getHardwareScalingLevel()-1/devicePixelRatio)>.001)e.setHardwareScalingLevel(1/devicePixelRatio)};
  set();const observer=s.onBeforeRenderObservable.add(set);e.beginFrame();s.render();e.endFrame();s.onBeforeRenderObservable.remove(observer);
  const c=s.activeCamera,m=c.getProjectionMatrix().m,canvas=e.getRenderingCanvas(),visibleAspect=canvas.clientWidth/Math.max(1,canvas.clientHeight),projectionAspect=Math.abs(m[5]/m[0]);
  const distorted=Math.abs(projectionAspect/visibleAspect-1)>.035;
  return {viewport:{width:innerWidth,height:innerHeight,dpr:devicePixelRatio},render:{width:e.getRenderWidth(),height:e.getRenderHeight(),dpr:1/e.getHardwareScalingLevel()},projection:{mode:c.mode,visibleAspect,projectionAspect,distorted},room:d.room,build:document.querySelector("#buildCommit")?.textContent,frame:d.frameCount};
 });
 let restoration;
 try{if(meta.projection.distorted)throw Error("Capture rejected: projection/viewport aspect mismatch "+JSON.stringify(meta.projection));await page.screenshot({path:dir+"/"+id+".png",scale:"device",timeout:90000});}
 finally{
   restoration=await page.evaluate(()=>{const e=window.__auroraDebug.camera.getScene().getEngine(),expected=window.__premiumCaptureScale,loops=window.__premiumCaptureLoops;
     e.setHardwareScalingLevel(expected);
     // Check the exact restored renderer value BEFORE any game frame can
     // independently select a new adaptive quality level.
     const actual=e.getHardwareScalingLevel(),restored=Math.abs(actual-expected)<.000001;
     for(const fn of loops)e.runRenderLoop(fn);
     return {expected,actual,restored,loops:loops.length};
   });
   if(!restoration.restored)throw Error("Native evidence failed to restore original hardware scale "+JSON.stringify(restoration));
 }
 meta.restoration=restoration;
 await writeFile(dir+"/"+id+".json",JSON.stringify(meta,null,2));
}
