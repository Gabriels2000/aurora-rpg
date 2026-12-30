// Year-one physical practicum from the existing fictional lesson y1_pocoes_01.
// These are invented symbols, not a chemical recipe or real substances.
export const POTION_LESSON_ID="y1_pocoes_01";
export const POTION_ROOM="laboratorio_de_pocoes";
export const POTION_SECTOR="academic-floor-5";
export const POTION_TOTAL=6;
export const POTION_ACTORS=Object.freeze({
 card:"potion-lab-card",a:"potion-lab-orvalina",b:"potion-lab-bruma",decoy:"potion-lab-unknown",pot:"potion-lab-cauldron",gauge:"potion-lab-gauge"
});
const actions=Object.freeze([POTION_ACTORS.card,POTION_ACTORS.a,POTION_ACTORS.pot,POTION_ACTORS.b,POTION_ACTORS.pot,POTION_ACTORS.gauge]);
const descriptions=Object.freeze([
 "Leia a ficha de segurança na bancada de registro.",
 "Leve o frasco didático A até o caldeirão.",
 "Deposite o símbolo de Orvalina no caldeirão de treinamento.",
 "Localize o frasco correspondente a Fio de Bruma.",
 "Deposite o símbolo de Bruma no mesmo caldeirão.",
 "Confira o anel azul no instrumento de estabilidade."
]);
const success=Object.freeze([
 "Ficha de treinamento conferida: a mistura-luz exige A, depois B e o anel azul. Use os materiais identificados nas bancadas; não escolha o frasco desconhecido. É magia fictícia, não uma receita real.",
 "Orvalina A identificada e recolhida para este exercício. Leve o frasco ao caldeirão de treinamento.",
 "Orvalina depositada. Observe a mudança suave da superfície. Procure o segundo símbolo na outra bancada.",
 "Fio de Bruma identificado e recolhido. Leve-o de volta ao mesmo caldeirão.",
 "Mistura-luz reagiu. Observe o anel azul do instrumento antes de registrar a prática.",
 "Mistura-luz estável: a verificação prática foi registrada no grimório. Nenhuma receita real, feitiço ou aula completa foi concedida."
]);
export function validPotionPractice(record,records={}){
 if(record===undefined)return true;
 return !!record&&typeof record==="object"&&!Array.isArray(record)&&Object.keys(record).length===2&&record.version===1&&Number.isInteger(record.step)&&record.step>=1&&record.step<=POTION_TOTAL&&Number.isInteger(records[POTION_LESSON_ID]?.stage)&&records[POTION_LESSON_ID].stage>=3;
}
export const potionPracticeAuthorized=(progress,events)=>validPotionPractice(progress?.potionPractice,progress?.records)&&(progress?.potionPractice===undefined||events?.includes("botany-orientation")===true);
export function potionPracticeView(progress){
 const ready=Number.isInteger(progress?.records?.[POTION_LESSON_ID]?.stage)&&progress.records[POTION_LESSON_ID].stage>=3;
 const record=validPotionPractice(progress?.potionPractice,progress?.records)?progress?.potionPractice:undefined;
 const step=record?.step??0;
 return {ready,step,total:POTION_TOTAL,done:step===POTION_TOTAL,carried:step===2?"a":step===4?"b":null,next:step<POTION_TOTAL?actions[step]:null,objective:!ready?"Conclua as três primeiras etapas teóricas de Segurança no Laboratório.":step===POTION_TOTAL?"Prática física verificada e registrada.":descriptions[step]};
}
const contain=(r,x,z,margin=0)=>x>=r.minX+margin&&x<=r.maxX-margin&&z>=r.minZ+margin&&z<=r.maxZ-margin;
export function potionLabLayout(plan){
 if(plan?.id!==POTION_SECTOR)return null;
 const room=plan.rooms.find(r=>r.id===POTION_ROOM&&!r.locked);if(!room)return null;
 const benches=plan.props.filter(f=>f.kind==="lab"&&contain(room,f.x,f.z)).sort((a,b)=>a.x-b.x||a.z-b.z);
 if(benches.length!==4)return null;
 const [pot,a,b,card]=benches;
 const actor=(id,label,bench,side=1,offset=0)=>Object.freeze({id,label,x:bench.x+offset,z:bench.z+side*(bench.d*.5+.58),radius:id===POTION_ACTORS.pot?.55:.86,kind:"potion-lab",roomId:POTION_ROOM});
 const actors=[
   actor(POTION_ACTORS.card,"Ficha da mistura-luz",card,-1),
   actor(POTION_ACTORS.a,"Frasco didático · Orvalina A",a,-1),
   actor(POTION_ACTORS.b,"Frasco didático · Fio de Bruma B",b,1),
   actor(POTION_ACTORS.decoy,"Frasco sem identificação",card,1),
   actor(POTION_ACTORS.pot,"Caldeirão de treinamento",pot,1),
   Object.freeze({id:POTION_ACTORS.gauge,label:"Instrumento de estabilidade",x:pot.x+pot.w*.5+.58,z:pot.z,radius:.82,kind:"potion-lab",roomId:POTION_ROOM})
 ];
 return {room,pot,a,b,card,actors:Object.freeze(actors),impact:{x:pot.x-pot.w*.13,y:pot.h+.61,z:pot.z+pot.d*.19}};
}
export function applyPotionLabAction(progress,{registered=false,events=[],actorId,room,position,layout,isBlocked}={}){
 const actor=layout?.actors.find(a=>a.id===actorId);if(!actor)return {handled:false,changed:false,progress};
 const view=potionPracticeView(progress);
 const fail=message=>({handled:true,changed:false,ok:false,progress,message});
 if(!registered||!events.includes("botany-orientation")||room!==POTION_SECTOR||!view.ready||!potionPracticeAuthorized(progress,events))return fail("Prática de Poções indisponível. Obtenha a autorização botânica e estude a introdução de Segurança no Laboratório.");
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||!contain(layout.room,position.x,position.z,.10)||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Aproxime-se fisicamente do instrumento na bancada autorizada.");
 // Check the short corridor from player to interaction anchor. Actual
 // furniture lies past that anchor; it cannot be used through a wall.
 const span=Math.hypot(position.x-actor.x,position.z-actor.z);
 for(let n=1;n<Math.ceil(span/.12);n++){const t=n/Math.ceil(span/.12);if(isBlocked(position.x+(actor.x-position.x)*t,position.z+(actor.z-position.z)*t))return fail("O caminho até o instrumento está bloqueado.");}
 if(view.done)return {handled:true,changed:false,ok:true,completed:true,progress,message:"Esta prática física já está registrada. Nenhuma conquista duplicada."};
 if(actorId===POTION_ACTORS.decoy)return fail("O frasco sem identificação não consta da ficha. Deixe-o na bancada.");
 if(actorId!==view.next){
  // The card can be re-read without advancing, supporting interrupted play.
  if(actorId===POTION_ACTORS.card&&view.step>0)return {handled:true,changed:false,ok:true,progress,message:success[0]+" "+view.objective};
  return fail("Ainda não é o momento desse instrumento. Observe o registro atual: "+view.objective);
 }
 const step=view.step+1,record={version:1,step};
 return {handled:true,changed:true,ok:true,completed:step===POTION_TOTAL,progress:{...progress,potionPractice:record},record,action:actorId,step,message:success[view.step]};
}
