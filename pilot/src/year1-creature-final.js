// Independent semester examination: inert existing models, separate graded
// receipts, no mutations to lesson records, encounter, abilities or rewards.
import {CREATURE_S2_IDS,CREATURE_EXERCISES,CREATURE_ROOM,CREATURE_SECTOR,creatureStudyExpectedAnswer} from "./creature-study.js";
import {creatureS2Ready} from "./year1-creature-exam.js";
export const CREATURE_S2_EXAM="y1_criaturas_intro_s2_exam";
const q=(id,lesson,prompt,options,correct)=>Object.freeze({id,lesson,prompt,options:Object.freeze(options.map(([id,label])=>Object.freeze({id,label}))),correct});
const questions=Object.freeze([
 q("ethic","y1_criaturas_intro_21","A ficha informa que a aproximação não foi autorizada, mas a réplica está visível. Qual decisão respeita a prática?",[["touch","Tocar a figura para verificar a textura."],["respect","Registrar a vista e conservar a distância."],["feed","Oferecer material ao abrigo sem ficha."]],"respect"),
 q("review","y1_criaturas_intro_24","O primeiro registro afirma uma origem que não pôde ser observada. Como corrigir?",[["hide","Apagar o campo de dúvida sem explicar."],["replace","Alterar a maquete para coincidir com a hipótese."],["correct","Distinguir hipótese de evidência e indicar o limite."]],"correct"),
 q("habitat","y1_criaturas_intro_25","O caminho de margem está interditado, mas a passagem externa está sinalizada. O que é válido?",[["safe","Usar a passagem externa e registrar a margem não observada."],["shortcut","Atravessar a margem quando parece vazia."],["follow","Seguir a réplica para uma região coberta."]],"safe"),
 q("file","y1_criaturas_intro_27","A apresentação contém identificação do modelo e uma informação ainda não observada. Como concluir?",[["finish","Completar por semelhança com outra figura."],["limits","Apresentar a identificação e declarar a incerteza."],["claim","Registrar a figura como espécime adquirido."]],"limits")
]);
export const CREATURE_S2_CASES=Object.freeze([
 {id:"feedback",index:23,title:"Revisão responsável do registro",brief:"Observe a hipótese sem confirmação, identifique o problema, percorra as posições e apresente a versão corrigida sem modificar o cenário."},
 {id:"habitat",index:24,title:"Percurso e limites em habitat simulado",brief:"Observe a margem, percorra a trilha autorizada, registre o limite, recue e compare a vista alternativa."},
 {id:"review",index:27,title:"Síntese e apresentação final",brief:"Conferir a referência, registrar evidência, comparar a segunda vista, recuar e apresentar a conclusão com limites explícitos."}
].map(c=>Object.freeze({...c,route:CREATURE_EXERCISES[c.index].route})));
export const CREATURE_S2_SPEC=Object.freeze({id:CREATURE_S2_EXAM,scope:CREATURE_S2_IDS,questions,teacher:"Morgana Whitethorn",teacherRoom:CREATURE_ROOM,room:CREATURE_SECTOR});
const exact=(v,keys)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===keys.length&&keys.every(k=>Object.hasOwn(v,k));
const ready=f=>f?.registered===true&&f.accessEvents?.includes("orientation-first-year")&&CREATURE_S2_SPEC.scope.every(id=>f.completedLessonIds?.includes(id))&&Number.isInteger(f.actionDay)&&Math.floor((f.actionDay-2)/7)+1>=31&&creatureS2Ready(f.creatureS1,f);
const allowed=(q,a)=>q.options.some(o=>o.id===a),no=(record,message,extra={})=>({changed:false,ok:false,record,message,...extra});
export function validCreatureFinalShape(r){
 if(r===undefined)return true;
 const fields=["version","id","attempt","answers","steps","errors","submitted"];
 if(!exact(r,Object.hasOwn(r??{},"previousBest")?[...fields,"previousBest"]:fields))return false;
 if(r.previousBest!==undefined&&(!r.previousBest?.submitted||Object.hasOwn(r.previousBest,"previousBest")||!validCreatureFinalShape(r.previousBest)||r.previousBest.attempt>=r.attempt))return false;
 if(r.version!==1||r.id!==CREATURE_S2_EXAM||!Number.isInteger(r.attempt)||r.attempt<1||r.attempt>999||!Array.isArray(r.answers)||r.answers.length>questions.length||!r.answers.every((a,i)=>allowed(questions[i],a))||!Array.isArray(r.steps)||r.steps.length!==3||!Array.isArray(r.errors)||r.errors.length!==3||typeof r.submitted!=="boolean")return false;
 return CREATURE_S2_CASES.every((c,i)=>Number.isInteger(r.steps[i])&&r.steps[i]>=0&&r.steps[i]<=c.route.length&&Number.isInteger(r.errors[i])&&r.errors[i]>=0&&r.errors[i]<=10&&(!(r.steps[i]||r.errors[i])||r.answers.length===questions.length&&(i===0||r.steps[i-1]===CREATURE_S2_CASES[i-1].route.length))&&(!r.submitted||r.steps[i]===c.route.length));
}
export const validCreatureFinal=(r,f)=>validCreatureFinalShape(r)&&(r===undefined||ready(f));
const grade=r=>{const theory=10*r.answers.filter((a,i)=>a===questions[i].correct).length,practice=r.steps.reduce((n,s,i)=>n+(s===CREATURE_S2_CASES[i].route.length?Math.max(0,20-2*r.errors[i]):0),0);return {theory,practice,total:theory+practice,attempt:r.attempt};};
function best(r){if(!r)return null;const old=r.previousBest??null;if(!r.submitted)return old;if(old&&grade(old).total>=grade(r).total)return old;const {previousBest,...current}=r;return current;}
export function cloneCreatureFinal(r,f){return r&&validCreatureFinal(r,f)?JSON.parse(JSON.stringify(r)):undefined;}
export function creatureFinalGrade(r,f){const b=validCreatureFinal(r,f)?best(r):null;return b?grade(b):null;}
export function creatureFinalView(r,f){
 if(!ready(f)||!validCreatureFinal(r,f))return {available:false,missing:CREATURE_S2_SPEC.scope.filter(id=>!f?.completedLessonIds?.includes(id)),awaitingWeek:Math.floor(((f?.actionDay??2)-2)/7)+1<31};
 if(!r)return {available:true,state:"ready"};
 if(r.submitted)return {available:true,state:"graded",grade:creatureFinalGrade(r,f)};
 const q=questions[r.answers.length];if(q)return {available:true,state:"theory",question:{id:q.id,prompt:q.prompt,options:q.options},number:r.answers.length+1,total:questions.length};
 const caseIndex=CREATURE_S2_CASES.findIndex((c,i)=>r.steps[i]<c.route.length);if(caseIndex<0)return {available:true,state:"return"};
 const c=CREATURE_S2_CASES[caseIndex],step=r.steps[caseIndex],index=c.index,e=CREATURE_EXERCISES[index],model=Number(step>=e.modelSwitchAt);
 return {available:true,state:"practice",caseIndex,number:caseIndex+1,title:c.title,brief:c.brief,step,stepsTotal:c.route.length,next:c.route[step],visual:{index,step,model,total:c.route.length,ready:true,exam:true}};
}
export function creatureFinalTeacherAction(r,f,a){
 if(!ready(f)||!validCreatureFinal(r,f)||a?.confirmed!==true||a.room!==CREATURE_SECTOR||a.actor?.kind!=="teacher"||a.actor.label!==CREATURE_S2_SPEC.teacher||a.actor.roomId!==CREATURE_ROOM||a.actor.personId!=="faculty-morgana-whitethorn"||a.actor.id!=="school-citizen-"+a.actor.personId||a.actor.teaching!==true||a.actor.subject!=="Introdução às Criaturas")return no(r,"A avaliação exige presença com Morgana Whitethorn na Sala de Estudo Silencioso, durante a aula.");
 const v=creatureFinalView(r,f);
 if(a.type==="start"&&v.state==="ready"||a.type==="recover"&&v.state==="graded"&&r.attempt<999)return {changed:true,ok:true,record:{version:1,id:CREATURE_S2_EXAM,attempt:(r?.attempt??0)+1,answers:[],steps:[0,0,0],errors:[0,0,0],submitted:false,...(r?.submitted?{previousBest:best(r)}:{})}};
 if(a.type==="answer"&&v.state==="theory"&&a.question===v.question.id&&allowed(v.question,a.answer))return {changed:true,ok:true,record:{...r,answers:[...r.answers,a.answer]}};
 if(a.type==="submit"&&v.state==="return"){const record={...r,submitted:true};return {changed:true,ok:true,record,grade:creatureFinalGrade(record,f)};}
 return no(r,"Esta etapa da avaliação não está disponível.");
}
export function creatureFinalPracticeAction(r,f,{actorId,room,position,layout,isBlocked,type="interact",answer,supervised=false}={}){
 const v=creatureFinalView(r,f),actor=layout?.actors.find(a=>a.id===actorId),bounds=layout?.room;
 if(!supervised||v.state!=="practice"||!actor||bounds?.id!==CREATURE_ROOM)return no(r,"Prática semestral indisponível.");
 if(room!==CREATURE_SECTOR||!position||!Number.isFinite(position.x)||!Number.isFinite(position.z)||Math.abs(position.y??0)>.25||position.x<bounds.minX+.12||position.x>bounds.maxX-.12||position.z<bounds.minZ+.12||position.z>bounds.maxZ-.12||Math.hypot(position.x-actor.x,position.z-actor.z)>actor.radius+.025||typeof isBlocked!=="function"||isBlocked(position.x,position.z))return no(r,"Caminhe até a marca física correspondente.");
 const d=Math.hypot(position.x-actor.x,position.z-actor.z);for(let n=1;n<Math.ceil(d/.12);n++){const t=n/Math.ceil(d/.12);if(isBlocked(position.x+t*(actor.x-position.x),position.z+t*(actor.z-position.z)))return no(r,"Um obstáculo impede alcançar a marca.");}
 const error=(message,extra={})=>{const errors=[...r.errors];errors[v.caseIndex]=Math.min(10,errors[v.caseIndex]+1);return {changed:errors[v.caseIndex]!==r.errors[v.caseIndex],ok:false,record:{...r,errors},message,...extra};};
 if(actor.key!==v.next)return type==="interact"?error("Marca fora da sequência; confira a ficha de avaliação. "+v.brief):no(r,"Resposta fora da estação.");
 const e=CREATURE_EXERCISES[v.visual.index],description=e.description[v.visual.model],reportIndex=e.route.slice(0,v.step).filter(k=>k==="record").length;
 if(actor.key==="record"){
  const [id,label]=creatureStudyExpectedAnswer(v.visual.index,v.step),wrong=e.wrong[reportIndex];
  const choices=[{id:"infer",label:wrong[0]},{id,label},{id:"interfere",label:wrong[1]}],shift=(v.caseIndex+v.step)%3;choices.push(...choices.splice(0,shift));
  if(type==="interact")return {changed:false,ok:true,record:r,message:"Registre somente o que foi observado.",choices};
  if(type!=="submit"||!choices.some(c=>c.id===answer))return no(r,"Escolha uma interpretação disponível.");
  if(answer!==id)return error("Interpretação fora da evidência ou do limite. Reavalie; erro registrado.",{choices});
 }else if(type!=="interact")return no(r,"Interaja presencialmente na marca.");
 const steps=[...r.steps];steps[v.caseIndex]++;const record={...r,steps},after=creatureFinalView(record,f),done=steps[v.caseIndex]===e.route.length;
 return {changed:true,ok:true,record,message:done?(after.state==="return"?"Três casos registrados. Retorne a Whitethorn para entregar a avaliação.":"Caso registrado. Próximo caso: "+after.title+". "+after.brief):(actor.key==="observe"||actor.key==="path"?description:actor.key==="retreat"?"Distância preservada.":"Registro guardado.")+" "+v.brief};
}
