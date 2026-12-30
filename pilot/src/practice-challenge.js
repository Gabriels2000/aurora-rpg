// Original supervised wand-control exercises. No saved state, prizes, external
// assets or timers outside the interaction. The receipt is intentionally
// ephemeral: only the same completed controller can attest a new practice.
const freeze=Object.freeze;
const band=(min,max)=>freeze({min,max});
const profiles=freeze({
 ventus:freeze({name:"Ventus",color:"#9de0c6",aim:band(31,47),charge:band(49,70),rate:.055,pulses:2,mode:"pulse",
  object:"Cata-vento",aimTask:"Alinhe o fluxo ao eixo do cata-vento.",chargeTask:"Crie duas correntes precisas: sustente e solte na faixa em cada pulso para girar as pás.",success:"Corrente controlada."}),
 motus:freeze({name:"Motus",color:"#c1a9ec",aim:band(57,71),travel:band(72,84),mode:"translation",
  object:"Ficha sobre o trilho",aimTask:"Alinhe a varinha ao trilho de deslocamento.",chargeTask:"Guie a ficha do início até a marca do trilho, sem saltar o percurso; confirme a chegada.",success:"Impulso preciso."}),
 aqua:freeze({name:"Aqua Minor",color:"#78c8e7",aim:band(43,57),charge:band(73,91),rate:.058,pulses:1,mode:"charge",
  object:"Recipiente didático",aimTask:"Direcione a varinha para a abertura do recipiente.",chargeTask:"Controle a dosagem de água; solte quando o indicador atingir a faixa desejada.",success:"Fluxo medido."}),
 flamma_minor:freeze({name:"Flamma Minor",color:"#f0a05b",aim:band(35,49),charge:band(26,44),rate:.047,pulses:1,mode:"charge",
  object:"Placa arcana de limite",aimTask:"Alinhe a varinha à marca da placa didática.",chargeTask:"Libere o pulso fictício na faixa âmbar marcada; não ultrapasse o limite visual.",success:"Indicador arcano estabilizado."})
});
export const practiceChallengeProfile=id=>Object.hasOwn(profiles,id)?profiles[id]:null;
const receipts=new WeakMap();
const inBand=(value,b)=>value>=b.min&&value<=b.max;
const clamp=value=>Math.min(100,Math.max(0,value));
export function verifiedPracticeChallenge(receipt,spell){
 return !!receipt&&typeof receipt==="object"&&receipts.get(receipt)===spell;
}
export function createPracticeChallenge(spell){
 const config=practiceChallengeProfile(spell);
 if(!config)return null;
 let phase="aim",aim=18,charge=0,holding=false,pulses=0,motion=0,samples=0,result=null;
 function snapshot(){return freeze({spell,phase,aim,charge,holding,pulses,motion,samples});}
 function aimAt(value){
  if(phase!=="aim"||!Number.isFinite(value))return false;
  aim=clamp(Math.round(value));return true;
 }
 function confirmAim(){
  if(phase!=="aim")return {ok:false,message:"A etapa de mira já foi concluída."};
  if(!inBand(aim,config.aim))return {ok:false,message:"O eixo está desalinhado. Ajuste a mira para a faixa marcada."};
  phase=config.mode==="translation"?"motion":"charge";return {ok:true,message:phase==="motion"?"Mira alinhada. Conduza o movimento no trilho.":"Mira alinhada. Agora controle a força da conjuração."};
 }
 function beginCharge(){
  if(phase!=="charge"||holding)return false;
  charge=0;holding=true;return true;
 }
 function advance(deltaMs){
  // A frame stall or aba em segundo plano must not leap through the band.
  if(phase!=="charge"||!holding||!Number.isFinite(deltaMs)||deltaMs<=0)return;
  charge=clamp(charge+Math.min(deltaMs,110)*config.rate);
 }
 function abortCharge(){if(phase==="charge"){holding=false;charge=0;}}
 function releaseCharge(){
  if(phase!=="charge"||!holding)return {ok:false,message:"Segure o comando para carregar a magia."};
  holding=false;
  if(!inBand(charge,config.charge)){
   const overflow=charge>config.charge.max;charge=0;
   return {ok:false,message:overflow?"Força excessiva. Tente soltar mais cedo.":"Força insuficiente. Sustente um pouco mais."};
  }
  pulses++;
  if(pulses<config.pulses){charge=0;return {ok:true,message:"Primeiro pulso preciso. Repita para sustentar o fluxo."};}
  return finish();
 }
 function finish(){
  phase="complete";result=freeze({spell});receipts.set(result,spell);
  return {ok:true,message:config.success,receipt:result};
 }
 function moveAlong(value){
  if(phase!=="motion"||!Number.isFinite(value))return {ok:false,message:"Alinhe primeiro a varinha."};
  const next=clamp(Math.round(value)),delta=next-motion;
  if(Math.abs(delta)>28){motion=0;samples=0;return {ok:false,message:"A ficha saltou a trajetória. Arraste desde o ponto inicial, sem pular o trilho."};}
  if(delta>0)samples++;motion=next;return {ok:true};
 }
 function confirmMotion(){
  if(phase!=="motion")return {ok:false,message:"A etapa de deslocamento ainda não está disponível."};
  if(samples<4||!inBand(motion,config.travel))return {ok:false,message:"A ficha ainda não chegou à marca pelo percurso contínuo."};
  return finish();
 }
 return freeze({config,snapshot,aimAt,confirmAim,beginCharge,advance,abortCharge,releaseCharge,moveAlong,confirmMotion});
}
