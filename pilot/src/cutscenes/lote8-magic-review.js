// Reversible, optional presentation-only cutscene for review. No world
// progression or storage dependencies. The integration supplies a camera
// adapter and an input freeze/restore pair from the actual runtime.
import {createLote8MagicReview} from "../lote8-magic-review.js";
const clamp=v=>Math.max(0,Math.min(1,v));
const ease=v=>{v=clamp(v);return v*v*(3-2*v);};
const RESPONSES=Object.freeze({
 lumen:"Observe o cristal da lanterna ganhar luminosidade.",
 clarus:"Observe a inscrição abstrata ficar nítida.",
 ventus:"Observe a rotação do cata-vento.",
 motus:"Observe a ficha percorrer o trilho.",
 aqua:"Observe o nível de água se elevar.",
 flamma_minor:"Observe o indicador âmbar avançar até a marca.",
 aeris_levitas:"Observe a ficha elevar-se dentro do aro.",
 sphaera:"Observe o modelo assumir forma esférica.",
 custodia_minor:"Observe a película reagir à perturbação didática.",
 refectio_minor:"Observe os fragmentos se aproximarem até a recomposição."
});
export function reviewNarration(spell,beat){
 if(beat==="gesture")return "Acompanhe o gesto e a direção da varinha.";
 if(beat==="reaction")return RESPONSES[spell]??"Observe a reação do objeto.";
 if(beat==="return")return "Revisão visual encerrando; a prática continua no castelo.";
 return "Observe o estudante e o instrumento de demonstração.";
}
export function lote8ReviewFrame(elapsed,reducedMotion=false,duration=2.5){
 if(!Number.isFinite(elapsed)||elapsed<0)return {phase:"idle",beat:"establish",blend:0};
 const p=elapsed/duration,focus=ease((elapsed-.48)/.46)*(1-ease((p-.72)/.24)),beat=elapsed<.24?"establish":elapsed<.86?"gesture":p<.86?"reaction":"return";
 if(p>=1)return {phase:"finished",beat:"return",blend:0};
 if(reducedMotion)return {phase:"static",beat,blend:0};
 if(p<.22)return {phase:"approach",beat,focus,blend:ease(p/.22)};
 if(p<.82)return {phase:"observe",beat,focus,blend:1};
 return {phase:"return",beat,focus,blend:1-ease((p-.82)/.18)};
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
   cameraAdapter?.frame?.({...frame,spell:spellId,anchor:stage.anchor,original:cameraState});
   return true;
  }catch(error){restore("error");throw error;}
 }
 function skip(){if(!active)return false;restore("skipped");return true;}
 function dispose(){if(disposed)return;try{restore("dispose");}finally{disposed=true;stage.dispose();}}
 return {start,update,skip,dispose,status:()=>({active,stage:stage.status()})};
}
