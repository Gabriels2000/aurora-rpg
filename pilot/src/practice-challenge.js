// Original supervised wand-control exercises. No saved state, prizes, external
// assets or timers outside the interaction. The receipt is intentionally
// ephemeral: only the same completed controller can attest a new practice.
const freeze=Object.freeze;
const band=(min,max)=>freeze({min,max});
const piece=(id,shape)=>freeze({id,shape});
const repairPieces=freeze([piece("p0","curvo"),piece("p1","dentado"),piece("p2","triangular")]);
const repairSlots=freeze([piece("s0","triangular"),piece("s1","curvo"),piece("s2","dentado")]);
const profiles=freeze({
 defense_intensity_low:freeze({name:"Defesa · pulso baixo",color:"#91d5cd",aim:band(36,52),charge:band(25,42),rate:.047,pulses:1,mode:"charge",object:"Painel A da Sala de Defesa",aimTask:"Alinhe o pulso ao centro do painel A.",chargeTask:"Sustente e solte na faixa de baixa intensidade.",success:"Pulso baixo estabilizado."}),
 defense_intensity_mid:freeze({name:"Defesa · pulso médio",color:"#d9bb80",aim:band(54,70),charge:band(56,73),rate:.049,pulses:1,mode:"charge",object:"Painel C da Sala de Defesa",aimTask:"Alinhe o pulso ao centro do painel C.",chargeTask:"Sustente e solte na faixa média, sem ultrapassar.",success:"Pulso médio estabilizado."}),

 ventus:freeze({name:"Ventus",color:"#9de0c6",aim:band(31,47),charge:band(49,70),rate:.055,pulses:2,mode:"pulse",
  object:"Cata-vento",aimTask:"Alinhe o fluxo ao eixo do cata-vento.",chargeTask:"Crie duas correntes precisas: sustente e solte na faixa em cada pulso para girar as pás.",success:"Corrente controlada."}),
 motus:freeze({name:"Motus",color:"#c1a9ec",aim:band(57,71),travel:band(72,84),mode:"translation",
  object:"Ficha sobre o trilho",aimTask:"Alinhe a varinha ao trilho de deslocamento.",chargeTask:"Guie a ficha do início até a marca do trilho, sem saltar o percurso; confirme a chegada.",success:"Impulso preciso."}),
 aqua:freeze({name:"Aqua Minor",color:"#78c8e7",aim:band(43,57),charge:band(73,91),rate:.058,pulses:1,mode:"charge",
  object:"Recipiente didático",aimTask:"Direcione a varinha para a abertura do recipiente.",chargeTask:"Controle a dosagem de água; solte quando o indicador atingir a faixa desejada.",success:"Fluxo medido."}),
 flamma_minor:freeze({name:"Flamma Minor",color:"#f0a05b",aim:band(35,49),charge:band(26,44),rate:.047,pulses:1,mode:"charge",
  object:"Placa arcana de limite",aimTask:"Alinhe a varinha à marca da placa didática.",chargeTask:"Libere o pulso fictício na faixa âmbar marcada; não ultrapasse o limite visual.",success:"Indicador arcano estabilizado."}),
 aeris_levitas:freeze({name:"Aeris Levitas",color:"#b1efd6",aim:band(36,52),travel:band(55,69),mode:"levitation",
  object:"Ficha inanimada e aro de altura",aimTask:"Alinhe a varinha ao aro de altura da ficha.",chargeTask:"Eleve o marcador gradualmente até o aro, confirme o limite e depois faça a ficha retornar à base.",success:"Elevação limitada e retorno estável."}),
 sphaera:freeze({name:"Sphaera",color:"#eea9ca",aim:band(40,56),travel:band(47,54),mode:"shape",
  object:"Modelo de contorno e aro esférico",aimTask:"Centralize a varinha no aro de referência.",chargeTask:"Ajuste a largura e a altura, uma por vez, para que o modelo coincida com o contorno esférico.",success:"Largura, altura e estabilidade conferidas."}),
 custodia_minor:freeze({name:"Custodia Minor",color:"#68b8f3",aim:band(53,65),charge:band(36,70),rate:.044,pulses:1,mode:"shield",
  object:"Placa e película de proteção didática",aimTask:"Alinhe a película fictícia ao contorno da placa.",chargeTask:"A perturbação desloca-se sozinha. Ative a película antes de entrar na faixa azul, mantenha até passar e solte antes do fim.",success:"Perturbação fictícia detida; película encerrada."}),
 refectio_minor:freeze({name:"Refectio Minor",color:"#f1dca0",aim:band(38,55),mode:"reconstruction",pieces:repairPieces,slots:repairSlots,
  object:"Disco fragmentado e modelo de encaixes",aimTask:"Centre a varinha no disco didático.",chargeTask:"Compare as bordas: arraste cada fragmento até seu encaixe correspondente (ou selecione e toque no encaixe).",success:"Três encaixes corretos; reconstrução autorizada."})
});
export const practiceChallengeProfile=id=>{
 if(Object.hasOwn(profiles,id))return profiles[id];
 const match=/^course_(large|small|diagnose|pose|integrated|daily|safe|sequence|review|independent|feedback|retry|final)_(ventus|motus|aqua|flamma_minor|aeris_levitas|sphaera|custodia_minor|refectio_minor)$/.exec(id);
 if(!match)return null;const [_,kind,spell]=match,base=profiles[spell],center=(base.aim.min+base.aim.max)/2,wide=kind==="large"?10:kind==="small"?3:kind==="pose"?5:kind==="feedback"?10:kind==="retry"||kind==="independent"?3:kind==="final"?4:kind==="safe"?5:(base.aim.max-base.aim.min)/2;
 const labels={safe:"Solução segura",sequence:"Sequência",review:"Revisão orientada",independent:"Individual",feedback:"Primeira tentativa",retry:"Nova tentativa",final:"Demonstração final"};
 return freeze({...base,name:(labels[kind]??"Revisão")+" · "+base.name,aim:band(Math.round(center-wide),Math.round(center+wide)),aimTask:(kind==="large"?"Mire dentro da janela do alvo amplo. ":kind==="small"?"A janela de mira é estreita; centre o alvo pequeno. ":kind==="diagnose"?"O painel começa desalinhado. Corrija a referência antes de aplicar. ":kind==="pose"?"Mantenha o corpo voltado ao suporte e firme a mira. ":"Confirme o alvo indicado. ")+base.aimTask});
};
const receipts=new WeakMap();
const inBand=(value,b)=>value>=b.min&&value<=b.max;
const clamp=value=>Math.min(100,Math.max(0,value));
export function verifiedPracticeChallenge(receipt,spell){
 return !!receipt&&typeof receipt==="object"&&receipts.get(receipt)===spell;
}
export function createPracticeChallenge(spell){
 const config=practiceChallengeProfile(spell);
 if(!config)return null;
 let phase="aim",aim=18,charge=0,holding=false,pulses=0,motion=0,samples=0,result=null,returning=false,shapeWidth=0,coverage=0,selectedPiece=null,fitted=[];
 function snapshot(){return freeze({spell,phase,aim,charge,holding,pulses,motion,samples,returning,shapeWidth,coverage,selectedPiece,fitted:freeze([...fitted]),pieces:config.pieces??null,slots:config.slots??null});}
 function aimAt(value){
  if(phase!=="aim"||!Number.isFinite(value))return false;
  aim=clamp(Math.round(value));return true;
 }
 function confirmAim(){
  if(phase!=="aim")return {ok:false,message:"A etapa de mira já foi concluída."};
  if(!inBand(aim,config.aim))return {ok:false,message:"O eixo está desalinhado. Ajuste a mira para a faixa marcada."};
  phase=config.mode==="reconstruction"?"nodes":["translation","levitation","shape"].includes(config.mode)?"motion":"charge";return {ok:true,message:phase==="nodes"?"Mira alinhada. Compare as bordas de cada fragmento.":phase==="motion"?(config.mode==="shape"?"Mira alinhada. Ajuste o contorno da esfera.":config.mode==="levitation"?"Mira alinhada. Eleve a ficha gradualmente até o aro.":"Mira alinhada. Conduza o movimento no trilho."):"Mira alinhada. Agora controle a força da conjuração."};
 }
 function beginCharge(){
  if(phase!=="charge"||holding)return false;
  if(config.mode!=="shield")charge=0;
  coverage=0;holding=true;return true;
 }
 function advance(deltaMs){
  // A frame stall or aba em segundo plano must not leap through the band.
  if(phase!=="charge"||(!holding&&config.mode!=="shield")||!Number.isFinite(deltaMs)||deltaMs<=0)return;
  const prior=charge;charge=clamp(charge+Math.min(deltaMs,110)*config.rate);
  if(config.mode==="shield"){if(holding)coverage+=Math.max(0,Math.min(charge,config.charge.max)-Math.max(prior,config.charge.min));else if(charge===100){charge=0;coverage=0;}}
 }
 function abortCharge(){if(phase==="charge"){holding=false;charge=0;coverage=0;}}
 function releaseCharge(){
  if(phase!=="charge"||!holding)return {ok:false,message:"Segure o comando para carregar a magia."};
  holding=false;
  if(config.mode==="shield"){const needed=config.charge.max-config.charge.min;
   if(coverage>=needed*.96&&charge>=config.charge.max&&charge<=96)return finish();
   const missed=coverage<needed*.96,expired=charge>96;charge=0;coverage=0;return {ok:false,message:missed?"A perturbação cruzou a faixa sem proteção contínua. Repita.":expired?"Encerre a película logo após a passagem.":"Mantenha a película até a perturbação sair da faixa."};}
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
  if(Math.abs(delta)>28){motion=0;samples=0;returning=false;shapeWidth=0;return {ok:false,message:"A ficha saltou a trajetória. Arraste desde o ponto inicial, sem pular o trilho."};}
  if(config.mode==="levitation"&&!returning&&next>config.travel.max){motion=0;samples=0;return {ok:false,message:"A ficha ultrapassou o aro. Recomece da base."};}
  if(config.mode==="levitation"&&returning&&delta>0){return {ok:false,message:"Conduza a ficha de volta à base, sem subir novamente."};}
  if(config.mode==="shape"?delta>0:returning?delta<0:delta>0)samples++;motion=next;return {ok:true};
 }
 function confirmMotion(){
  if(phase!=="motion")return {ok:false,message:"A etapa de deslocamento ainda não está disponível."};
  if(config.mode==="shape"){
   if(samples<4||!inBand(motion,config.travel))return {ok:false,message:"Ajuste a proporção até que o modelo coincida com o aro."};
   if(returning)return finish();
   shapeWidth=motion;returning=true;motion=0;samples=0;return {ok:true,message:"Largura conferida. Ajuste agora o eixo vertical."};
  }
  if(config.mode==="levitation"){
   if(returning){if(samples<4||motion>5)return {ok:false,message:"A ficha ainda não retornou à base pelo percurso contínuo."};return finish();}
   if(samples<4||!inBand(motion,config.travel))return {ok:false,message:"Eleve a ficha gradualmente até o aro permitido."};
   returning=true;samples=0;return {ok:true,message:"Altura correta. Agora devolva a ficha suavemente à base."};
  }
  if(samples<4||!inBand(motion,config.travel))return {ok:false,message:"A ficha ainda não chegou à marca pelo percurso contínuo."};
  return finish();
 }
 function selectPiece(id){
  if(phase!=="nodes"||!config.pieces||!config.pieces.some(p=>p.id===id)||fitted.some(f=>f.piece===id))return {ok:false,message:"Selecione um fragmento livre."};
  selectedPiece=id;return {ok:true,message:"Fragmento selecionado. Compare sua borda com os encaixes."};
 }
 function fitPiece(pieceId,slotId){
  if(phase!=="nodes"||!config.pieces)return {ok:false,message:"Alinhe primeiro o disco."};
  const p=config.pieces.find(x=>x.id===pieceId),slot=config.slots.find(x=>x.id===slotId);
  if(!p||!slot||fitted.some(f=>f.piece===pieceId||f.slot===slotId))return {ok:false,message:"Fragmento ou encaixe já ocupado."};
  if(p.shape!==slot.shape){selectedPiece=pieceId;return {ok:false,message:"As bordas não correspondem. Preserve as peças já encaixadas e tente novamente."};}
  fitted.push(freeze({piece:pieceId,slot:slotId}));selectedPiece=null;
  if(fitted.length===config.pieces.length)return finish();
  return {ok:true,message:"Encaixe confirmado. Reúna os demais fragmentos."};
 }
 function fitSelected(slotId){return fitPiece(selectedPiece,slotId);}

 return freeze({config,snapshot,aimAt,confirmAim,beginCharge,advance,abortCharge,releaseCharge,moveAlong,confirmMotion,selectPiece,fitPiece,fitSelected});
}
