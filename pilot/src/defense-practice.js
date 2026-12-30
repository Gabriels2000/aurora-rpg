import {validDefenseContinuation,DEFENSE_CONTINUATION_IDS} from "./defense-continuation.js";
// Original supervised, noncombat classroom exercise. All manifestations and
// gestures are fictional and may only be applied to the dedicated room props.
import {DEFENSE_LESSON_ID} from "./defense-lesson.js";
import {evaluateLessonGesture} from "./lesson-gesture.js";
export {DEFENSE_LESSON_ID};
export const DEFENSE_SECTOR="academic-floor-3",DEFENSE_ROOM="sala_de_defesa",DEFENSE_TOTAL=6;
export const DEFENSE_ACTORS=Object.freeze({demo:"defense-demo",cue:"defense-cue",ward:"defense-ward",nextCue:"defense-next-cue",counter:"defense-counter",neutral:"defense-neutral"});
const sequence=Object.freeze([DEFENSE_ACTORS.demo,DEFENSE_ACTORS.cue,DEFENSE_ACTORS.ward,DEFENSE_ACTORS.nextCue,DEFENSE_ACTORS.counter,DEFENSE_ACTORS.demo]);
const objectives=Object.freeze([
 "Veja a demonstração de Voss no aparelho central.",
 "Observe o marcador pulsante da bancada oeste e identifique a manifestação.",
 "Reproduza a guarda didática na bancada leste diante do alvo indicado.",
 "Investigue a nova manifestação na bancada oeste inferior; deixe intacto o marcador neutro.",
 "Reproduza a dissipação de treino na bancada leste inferior.",
 "Retorne ao aparelho central e confira o resultado com Voss."
]);
const remarks=Object.freeze([
 "Theron Voss · Observe o aparelho: a projeção pulsa dentro do aro, enquanto o emissor neutro não oscila. Examine agora o marcador da bancada oeste.",
 "A manifestação didática foi identificada pelo pulso âmbar. A bancada leste possui o alvo autorizado para a guarda.",
 "A guarda didática conteve o pulso. O aro luminoso permaneceu junto ao alvo; observe a nova manifestação na bancada oeste inferior.",
 "O segundo sinal é pulsante e está isolado. O marcador neutro está estável e não deve ser tocado. Faça o contragesto apenas no suporte leste inferior.",
 "O pulso diminuiu e o alvo retornou ao repouso. Volte ao aparelho central para a conferência.",
 "Theron Voss · A guarda e a dissipação de treino foram verificadas. Registre o que aprendeu no caderno; nenhum feitiço fora da sala foi desbloqueado."
]);
const pattern=(id,action,labels,points,guide)=>Object.freeze({id,action,labels:Object.freeze(labels),waypoints:Object.freeze(points.map(Object.freeze)),points:Object.freeze(points.map(Object.freeze)),guide});
export const DEFENSE_PATTERNS=Object.freeze({
 ward:pattern("defense-ward","ward",["A","B","C","D","E"],[[.18,.77],[.29,.29],[.50,.17],[.71,.29],[.82,.77]],true),
 counter:pattern("defense-counter","counter",["A","B","C","D"],[[.16,.27],[.40,.68],[.65,.31],[.84,.59]],false)
});
const stageOf=records=>records?.[DEFENSE_LESSON_ID]?.stage;
export const defenseRequiredStep=stage=>stage===3?3:stage===4?5:stage===7?6:0;
export function validDefensePractice(record,records={}){
 const stage=stageOf(records),min=stage===undefined?0:stage>=8?6:stage>=5?5:stage>=4?3:0;
 if(record===undefined)return min===0;
 return !!record&&typeof record==="object"&&!Array.isArray(record)&&Object.keys(record).length===3&&record.version===1&&Number.isInteger(record.step)&&record.step>=Math.max(1,min)&&record.step<=DEFENSE_TOTAL&&Number.isInteger(record.mistakes)&&record.mistakes>=0&&record.mistakes<=9999&&Number.isInteger(stage)&&stage>=3;
}
export const defensePracticeAuthorized=(progress,events)=>validDefensePractice(progress?.defensePractice,progress?.records)&&validDefenseContinuation(progress?.defenseContinuation,progress?.records)&&((progress?.defensePractice===undefined&&progress?.defenseContinuation===undefined)||events?.includes("defense-orientation")===true);
// Local recovery preserves valid theoretical progress if a malformed record
// or an impossible circulation grant is found, without keeping mastery.
export function recoverDefenseTheory(progress){
 const {defensePractice,defenseContinuation,...preserved}=progress,record=preserved.records?.[DEFENSE_LESSON_ID];
 if(Number.isInteger(record?.stage)&&record.stage>=4)preserved.records={...preserved.records,[DEFENSE_LESSON_ID]:{stage:3,step:0,mistakes:record.mistakes}};
 if(preserved.records){preserved.records={...preserved.records};for(const id of DEFENSE_CONTINUATION_IDS)delete preserved.records[id];}
 return preserved;
}
export function defensePracticeView(progress){
 const ready=Number.isInteger(stageOf(progress?.records))&&stageOf(progress.records)>=3;
 const record=validDefensePractice(progress?.defensePractice,progress?.records)?progress?.defensePractice:undefined,step=record?.step??0;
 return {ready,step,total:DEFENSE_TOTAL,done:step===DEFENSE_TOTAL,mistakes:record?.mistakes??0,next:step<DEFENSE_TOTAL?sequence[step]:null,
  objective:!ready?"Estude as três primeiras etapas de Fundamentos de proteção e leitura de manifestações.":step===DEFENSE_TOTAL?"Prática física verificada; conclua o caderno acadêmico.":objectives[step]};
}
const contain=(r,x,z,margin=0)=>x>=r.minX+margin&&x<=r.maxX-margin&&z>=r.minZ+margin&&z<=r.maxZ-margin;
export function defensePracticeLayout(plan){
 if(plan?.id!==DEFENSE_SECTOR)return null;
 const room=plan.rooms.find(r=>r.id===DEFENSE_ROOM&&!r.locked);if(!room)return null;
 const desks=plan.props.filter(f=>f.kind==="desk"&&contain(room,f.x,f.z)).sort((a,b)=>a.x-b.x||a.z-b.z);
 const demo=plan.props.find(f=>f.kind==="demo"&&contain(room,f.x,f.z));
 if(desks.length!==4||!demo)return null;
 const [cue,nextCue,ward,counter]=desks;
 const actor=(id,label,f,side=1)=>Object.freeze({id,label,x:f.x,z:f.z+side*(f.d*.5+.66),radius:1,kind:"defense-practice",roomId:DEFENSE_ROOM});
 const actors=Object.freeze([
  actor(DEFENSE_ACTORS.demo,"Voss · aparelho de demonstração",demo),
  actor(DEFENSE_ACTORS.cue,"Manifestação I · observar",cue),
  actor(DEFENSE_ACTORS.ward,"Guarda didática · alvo autorizado",ward),
  actor(DEFENSE_ACTORS.nextCue,"Manifestação II · observar",nextCue,-1),
  actor(DEFENSE_ACTORS.counter,"Dissipação de treino · alvo autorizado",counter,-1),
  actor(DEFENSE_ACTORS.neutral,"Marcador neutro · não intervir",nextCue,1)
 ]);
 return {room,demo,cue,nextCue,ward,counter,actors};
}
export function applyDefensePracticeAction(progress,{registered=false,events=[],actorId,room,position,layout,isBlocked,type="interact",points}={}){
 const actor=layout?.actors.find(a=>a.id===actorId);if(!actor)return {handled:false,changed:false,progress};
 const view=defensePracticeView(progress),fail=(message,extra={})=>({handled:true,ok:false,changed:false,progress,message,...extra});
 if(!registered||!events.includes("defense-orientation")||room!==DEFENSE_SECTOR||!view.ready||!defensePracticeAuthorized(progress,events))return fail("Defesa indisponível. Obtenha a autorização de circulação e estude a introdução da aula de Voss.");
 if(!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.035||!contain(layout.room,position.x,position.z,.1)||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return fail("Aproxime-se fisicamente da bancada autorizada da Sala de Defesa.");
 const span=Math.hypot(position.x-actor.x,position.z-actor.z);
 for(let n=1;n<Math.ceil(span/.12);n++){const t=n/Math.ceil(span/.12);if(isBlocked(position.x+(actor.x-position.x)*t,position.z+(actor.z-position.z)*t))return fail("O caminho até o aparelho está bloqueado.");}
 if(view.done)return {handled:true,changed:false,ok:true,completed:true,progress,message:"A prática supervisionada de Defesa já foi verificada. Nenhuma recompensa duplicada."};
 if(actorId===DEFENSE_ACTORS.neutral)return fail("O marcador neutro está estável. Observe-o sem conjurar; a manifestação autorizada possui pulsação.");
 if(actorId!==view.next)return fail("Siga a sequência supervisionada: "+view.objective);
 const gesture=actorId===DEFENSE_ACTORS.ward?DEFENSE_PATTERNS.ward:actorId===DEFENSE_ACTORS.counter?DEFENSE_PATTERNS.counter:null;
 if(gesture&&type==="interact")return fail("Trace o gesto didático no modelo desta bancada.",{gestureRequired:true,pattern:gesture});
 if((gesture&&type!=="gesture")||(!gesture&&type!=="interact"))return fail("A ação não corresponde ao aparelho.");
 let score;
 if(gesture){
  const judged=evaluateLessonGesture(gesture,points);score=judged.score;
  if(!judged.ok){const record={version:1,step:view.step,mistakes:Math.min(9999,view.mistakes+1)};return {handled:true,changed:true,ok:false,progress:{...progress,defensePractice:record},record,message:judged.reason+" Precisão: "+score+"%.",score};}
 }
 const step=view.step+1,record={version:1,step,mistakes:view.mistakes};
 return {handled:true,changed:true,ok:true,completed:step===DEFENSE_TOTAL,progress:{...progress,defensePractice:record},record,action:actorId,step,score,message:(score===undefined?"":"Precisão: "+score+"%. ")+remarks[view.step]};
}
