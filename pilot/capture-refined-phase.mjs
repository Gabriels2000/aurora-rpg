// Observe a natural gameplay frame in the requested phase and capture that
// same render at native resolution. No spell advancement, pose/target writes,
// simulation-time edits, generated image or cosmetic demo injection.
// Rendering pauses only for the real screenshot, then resumes identically.
import {writeFile} from "node:fs/promises";
export async function captureRefinedPhase(page,id,{kind="cast",spell,phase,out=process.env.AURORA_CAPTURE_DIR,timeout=20000}={}){
 let meta;
 try{meta=await page.evaluate(({kind,spell,phase,timeout})=>new Promise((resolve,reject)=>{
  const start=performance.now(),d=window.__auroraDebug,s=d.camera.getScene(),e=s.getEngine();
  function probe(){
   const status=kind==="cast"?d.getCastPresentation():kind==="review"?d.getMagicReviewStatus()?.review?.stage?.presentation:d.getTransfigurationLabStatus();
   const match=(kind==="cast"||kind==="review")?status?.active&&status.variant===spell&&status.phase===phase&&!!status.refined&&(phase==="gather"?status.phaseEnvelope>.60:phase==="release"?status.phaseProgress>.30:phase==="response"?status.phaseProgress>.22:true):status?.active&&status.field?.phase===phase&&(phase==="reshape"?status.blend>.30&&status.blend<.80:true);
   if(!match){if(performance.now()-start>timeout){reject(Error("Natural phase not observed: "+kind+" / "+phase));return;}requestAnimationFrame(probe);return;}
   try{
    window.__refinedCaptureLoops=[...e.activeRenderLoops];window.__refinedCaptureScale=e.getHardwareScalingLevel();e.stopRenderLoop();
    const set=()=>{if(Math.abs(e.getHardwareScalingLevel()-1/devicePixelRatio)>.001)e.setHardwareScalingLevel(1/devicePixelRatio);};
    set();const observer=s.onBeforeRenderObservable.add(set);try{e.beginFrame();s.render();e.endFrame();}finally{s.onBeforeRenderObservable.remove(observer);}
    const viewport={width:innerWidth,height:innerHeight,dpr:devicePixelRatio},render={width:e.getRenderWidth(),height:e.getRenderHeight(),dpr:1/e.getHardwareScalingLevel()},c=s.activeCamera,m=c.getProjectionMatrix().m,canvas=e.getRenderingCanvas(),aspect=canvas.clientWidth/Math.max(1,canvas.clientHeight),projectionAspect=Math.abs(m[5]/m[0]);
    resolve({kind,phase,spell:spell??null,status,viewport,render,projection:{mode:c.mode,visibleAspect:aspect,projectionAspect,distorted:Math.abs(projectionAspect/aspect-1)>.035},room:d.room,build:document.querySelector("#buildCommit")?.textContent,frame:d.frameCount,telemetry:d.telemetry()});
   }catch(err){reject(err);}
  }
  probe();
 }),{kind,spell,phase,timeout});
 if(meta.projection.distorted)throw Error("Capture rejected: projection/viewport mismatch");if(meta.render.width!==meta.viewport.width*meta.viewport.dpr||meta.render.height!==meta.viewport.height*meta.viewport.dpr)throw Error("Capture resolution not native");await page.screenshot({path:out+"/"+id+".png",scale:"device",timeout:90000});await writeFile(out+"/"+id+".json",JSON.stringify(meta,null,2));return meta;}
 finally{await page.evaluate(()=>{if(!window.__refinedCaptureLoops)return;const e=window.__auroraDebug.camera.getScene().getEngine();e.setHardwareScalingLevel(window.__refinedCaptureScale);for(const fn of window.__refinedCaptureLoops)e.runRenderLoop(fn);window.__refinedCaptureLoops=null;});}
}
