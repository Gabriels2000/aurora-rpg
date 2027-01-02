// Reversible, optional presentation-only cutscene for review. No world
// progression or storage dependencies. The integration supplies a camera
// adapter and an input freeze/restore pair from the actual runtime.
import {createLote8MagicReview} from "../lote8-magic-review.js";
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
export function lote8ReviewFrame(elapsed,reducedMotion=false,duration=2.5){
 if(!Number.isFinite(elapsed)||elapsed<0)return {phase:"idle",blend:0};
 const p=elapsed/duration;
 if(p>=1)return {phase:"finished",blend:0};
 if(reducedMotion)return {phase:"static",blend:0};
 if(p<.22)return {phase:"approach",blend:ease(p/.22)};
 if(p<.82)return {phase:"observe",blend:1};
 return {phase:"return",blend:1-ease((p-.82)/.18)};
}
export function createLote8MagicReviewCutscene(scene,{anchor,reducedMotion=false,cameraAdapter=null,inputAdapter=null,presentation=null,onState=()=>{}}={}){
 let cameraState=null,inputState=null,active=false,startedAt=0,disposed=false,spellId=null;
 const stage=createLote8MagicReview(scene,{anchor,reducedMotion,presentation});
 function restore(reason){
  if(!active)return;active=false;
  try{stage.stop();}finally{
   try{cameraAdapter?.restore?.(cameraState);}finally{
    inputAdapter?.restore?.(inputState);cameraState=null;inputState=null;onState({active:false,reason});
   }
  }
 }
 function start(spell,state,now=performance.now()){
  if(active||disposed)return false;
  const result=stage.start(spell,state,now);if(!result?.ok)return result;
  try{
   cameraState=cameraAdapter?.capture?.()??null;inputState=inputAdapter?.capture?.()??null;
   active=true;startedAt=now;spellId=spell;inputAdapter?.freeze?.();
   onState({active:true,spell});return result;
  }catch(error){if(active)restore("unavailable");else stage.stop();throw error;}
 }
 function update(now){
  if(!active)return false;
  try{
   if(!stage.update(now)){restore("complete");return false;}
   const frame=lote8ReviewFrame(Math.max(0,(now-startedAt)/1000),reducedMotion,spellId==="lumen"?5.2:2.5);
   cameraAdapter?.frame?.({...frame,anchor:stage.anchor,original:cameraState});
   return true;
  }catch(error){restore("error");throw error;}
 }
 function skip(){if(!active)return false;restore("skipped");return true;}
 function dispose(){if(disposed)return;try{restore("dispose");}finally{disposed=true;stage.dispose();}}
 return {start,update,skip,dispose,status:()=>({active,stage:stage.status()})};
}
